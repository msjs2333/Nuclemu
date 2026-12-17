"""Server-owned clock, measurements, analysis selections and explicit saves."""

from copy import deepcopy
from base64 import b64decode
from dataclasses import asdict
from decimal import Decimal
from io import StringIO
import json
from time import monotonic
from uuid import uuid4

from .acquisition import SamplingLimitError, WindowResolutionError
from .catalog import describe
from .workbench import Workbench
from .results import Calibration, write_product
from .web_download import make_download
from .web_store import WorkbenchStore
from .web_exchange import WebExchange
from .web_spectrum_analysis import calculate_roi, roi_context, spectrum_readout
from .web_snapshot import pending_state as pending_snapshot_state
from .exchange import (ITEM_FORMAT, bind_calibration, cache_calibration, decode_measurement,
                       list_records, load_item, validate_document, validate_record_name)

_SAMPLES_PER_SYNC = 10_000


def analysis_error(error):
    message = str(error)
    if 'includes the background exposure' in message:
        return '两份记录包含同一段曝光，请选择独立测量的本底。'
    if 'Measurement source is unknown' in message:
        return '记录来源不明确，暂不能按独立测量扣除本底。'
    return message


def window_state(row):
    """Serialize immutable settings without copying their mapping proxies."""
    return dict(device=row.device, number=row.number, acquisition=row.acquisition,
                start_exposure_s=row.start_exposure_s, end_exposure_s=row.end_exposure_s,
                counts=list(row.counts), complete=row.complete,
                parts=[dict(start_s=part.start_s, end_s=part.end_s,
                            settings=dict(part.settings), readings={k: list(v) for k, v in part.readings.items()})
                       for part in row.parts])


class WebLab:
    def __init__(self, definition, info, seed, store, clock):
        self.info = info
        self._instrument_groups = {item['id']: tuple(item['devices']) for item in info['bindings']['instruments']}
        self.work = Workbench(definitions={definition.id: definition}, seed=seed)
        self.id = uuid4().hex
        self.store = store
        self.clock = clock
        self.last_tick = clock()
        self.clock_error = None
        self.frozen = False
        self.confirmation_id = None
        self._confirmation_serial = 0
        self.analysis = {
            d.id: dict(roi=[0, d.channels - 1], reference=None, background=None,
                       selected=None, physical_axis=False, rate_axis=False)
            for d in definition.devices}
        self.edits = 0
        self.cache_writer = None
        self._clear_requests = {}
        self._snapshot_summaries = []
        self._counter_analysis_key = None
        self._counter_analysis = []
        self._counter_window_cache = {}
        self.exchange = WebExchange()
        self.portable_loaded = False
        self.portable_unresolved = {}
        self.product_generation = 0
        self._imported_count = 0
        self._imported_items = []
        self._live_calibrations = {}
        self._loaded_calibration_items = {}
        self._saved_calibration_devices = set()
        self.saved_selection = {}
        self.saved_analysis = {}
        self._decoded_items = {}
        self._roi_results = {}
        self._pending_snapshot = None
        self.mark_saved()

    def stage_exchange(self, *, analysis=None, additional_snapshots=()):
        return self.exchange._stage(self.work.session, device=self.work.device.id, definition=self.info,
            additional_snapshots=additional_snapshots,
            product=self.work.product(), analysis=self.analysis if analysis is None else analysis,
            item_indices=getattr(self.work.lab.view, 'item_indices', None),
            preserved_analysis=self.portable_unresolved, identity_analysis=self.saved_analysis)

    def publish_exchange(self, document):
        self.work.bind_source(document['id'])
        self.exchange.document = document
        self._decoded_items.clear()

    def portable_download(self, selections=None):
        analysis = deepcopy(self.analysis)
        for device, index in getattr(self, 'portable_default_selection', {}).items():
            if analysis[device]['selected'] == index:
                analysis[device]['selected'] = None
        exchange = WebExchange()
        exchange.document = self.stage_exchange(analysis=analysis)
        from .web_portable import saved_live_calibration_ids
        if self.exchange.document is not None:
            exchange.document['live_calibrations'] = saved_live_calibration_ids(self)
        return exchange.download_package() if selections is None else exchange.download_selected(selections)

    def cache_calibration(self, title=None, *, observation=None, now=None):
        if title is not None:
            title = validate_record_name(title)
        calibration = self.selected_calibration(observation)
        if calibration is None:
            raise ValueError("请先应用适用的刻度。")
        self.work._check_calibration(calibration)
        doc = self.stage_exchange()
        identity = cache_calibration(doc, calibration, title=title)
        for item in doc['items']:
            if (item['kind'] == 'measurement' and not item.get('calibration_id')
                    and calibration.device in item['document']['devices']
                    and all(calibration.applies_to(s['settings']) for s in item['document']['segments'])):
                bind_calibration(doc, item['id'], identity)
        validate_document(doc)
        if now is not None:
            self.sync(now)
        self.publish_exchange(doc)

    def live_calibration(self, device):
        if device in self._saved_calibration_devices:
            return self._live_calibrations.get(device)
        return self.work.lab.calibrations.get(device)

    def bind_saved_calibration(self, snapshot):
        """Publish calibration bindings for a snapshot already cached in the session."""
        from .web_instrument_records import bind_snapshot_calibration
        doc = self.stage_exchange()
        bind_snapshot_calibration(doc, snapshot, self.live_calibration(snapshot.device),
                                  self._loaded_calibration_items)
        self.publish_exchange(validate_document(doc))

    def wall_elapsed(self, now):
        if self.frozen or self.work.paused:
            return Decimal(0)
        return Decimal(str(now)) - Decimal(str(self.last_tick))

    def sync(self, now=None):
        if now is None:
            now = self.clock()
        elapsed = self.wall_elapsed(now)
        self.last_tick = now
        if not self.frozen:
            try:
                self.work.advance(elapsed, max_samples=_SAMPLES_PER_SYNC)
            except WindowResolutionError:
                self.work.paused = True
                self.clock_error = '统计窗太短，当前物理时钟无法分辨。请延长统计窗或关闭采集门，再恢复时钟。'
            except SamplingLimitError:
                self.work.paused = True
                self.clock_error = '本次推进包含过多采样区间。请延长统计窗、降低仿真倍率或关闭采集门，再恢复时钟。'

    def mark_saved(self):
        self._saved_settings = self.settings()
        self._saved_physical_progress = self.work.session.physical_progress
        self._saved_analysis = deepcopy(self.analysis)
        self._saved_references = deepcopy(self.saved_analysis)
        self._saved_unresolved = deepcopy(self.portable_unresolved)
        self._saved_device = self.work.device.id

    def unsaved(self):
        w = self.work
        snapshots = w.session.snapshots
        measurements, active = [], []
        for d in w.session.experiment.devices:
            instrument = w.session.instrument(d.id)
            if instrument.running:
                active.append(dict(device=d.id, remaining_s=instrument.remaining_s))
            if instrument.readable_exposure_s and not any(s.device == d.id and s.acquisition == instrument.acquisition
                    and s.exposure_s == instrument.readable_exposure_s for s in snapshots):
                measurements.append(dict(index=instrument.acquisition - 1, acquisition=instrument.acquisition,
                                         device=d.id, end_s=instrument.readable_exposure_s))
        saved_calibrations = [i['document'] for i in (self.exchange.document or {}).get('items', ())
                              if i['kind'] == 'calibration']
        return dict(measurements=measurements,
                    calibrations=[key for key, cal in w.lab.calibrations.items()
                                  if cal.document() not in saved_calibrations],
                    analysis=(self.analysis != self._saved_analysis or w.device.id != self._saved_device
                              or self.saved_analysis != self._saved_references
                              or self.portable_unresolved != self._saved_unresolved),
                    settings=self.settings() != self._saved_settings,
                    physical_progress=w.session.physical_progress != self._saved_physical_progress,
                    active_exposure=dict(devices=active) if active else None,
                    cached_items=len(snapshots) + len(saved_calibrations))

    def settings(self):
        return dict(self.work.session.settings)

    def time_s(self):
        return self.work.session.time_s

    def measurement_end_s(self):
        records = self.work.session.records
        return max(records[-1].end_s if records else 0, getattr(self.work.lab.view, 'saved_end_s', 0))

    def selected_snapshot(self, *, cache=True):
        identity = self.saved_selection.get(self.work.device.id, {}).get('selected')
        return self.saved_measurement(identity, cache=cache).snapshot if identity is not None else None

    def observation(self):
        return self.work.observation(self.selected_snapshot())

    def calibration_context(self, observation=None):
        w = self.work
        identity = self.saved_selection.get(w.device.id, {}).get('selected')
        if observation is None:
            observation = self.observation()
        return dict(device=w.device.id, selected=w.lab.selected if identity is None else None,
                    record_id=identity, settings=observation.conditions, acquisition=observation.acquisition)

    def check_confirmation(self, data):
        """Reject obsolete exit decisions before advancing the live clock."""
        action = data["action"]
        if action in ("continue", "discard"):
            token = data.get("confirmation_id")
            if (not self.frozen or type(token) is not int or token != self.confirmation_id):
                raise ValueError("退出确认已过期，请重新确认。")

    def counter_window_payload(self, cursor, instruments):
        """Send each client's new windows and its replaceable unfinished tail."""
        try:
            supplied = json.loads(cursor) if cursor else None
        except (TypeError, ValueError):
            supplied = None
        incremental = (isinstance(supplied, dict) and supplied.get('session') == self.id
                       and isinstance(supplied.get('devices'), dict))
        windows, updates, positions = {}, {}, {}
        for device in self.work.session.experiment.devices:
            if device.kind != 'counter' or device.id not in instruments:
                continue
            state = instruments[device.id]
            epoch = state['acquisition']
            signature = (epoch, state['readable_exposure_s'], state['window_s'], state['next_window_s'])
            cached = self._counter_window_cache.get(device.id)
            if cached is None or cached['epoch'] != epoch:
                cached = dict(epoch=epoch, signature=None, complete=0, revision=0, rows=[])
                self._counter_window_cache[device.id] = cached
            if cached['signature'] != signature:
                rows = self.work.session.instrument_windows(device.id)
                start = cached['complete']
                cached['rows'] = cached['rows'][:start] + [window_state(row) for row in rows[start:]]
                cached['complete'] = len(rows) - (1 if rows and not rows[-1].complete else 0)
                cached['signature'] = signature
                cached['revision'] += 1
            position = [epoch, cached['complete'], cached['revision']]
            positions[device.id] = position
            windows[device.id] = cached['rows']
            if not incremental:
                continue
            old = supplied['devices'].get(device.id)
            valid = (isinstance(old, list) and len(old) == 3 and old[0] == epoch and type(old[0]) is type(epoch)
                     and type(old[1]) is int and 0 <= old[1] <= cached['complete']
                     and type(old[2]) is int and 0 <= old[2] <= cached['revision'])
            if valid and old == position:
                continue
            start = old[1] if valid else 0
            updates[device.id] = dict(start=start, windows=cached['rows'][start:])
        next_cursor = json.dumps(dict(session=self.id, devices=positions), separators=(',', ':'))
        if incremental:
            return dict(window_cursor=next_cursor, counter_windows_delta=updates)
        return dict(window_cursor=next_cursor, counter_windows=windows)

    def state(self, product_cursor=None, window_cursor=None):
        w = self.work
        analysis = self.analysis[w.device.id]
        snapshot = self.selected_snapshot()
        observation = w.observation(snapshot)
        calibration = self.selected_calibration(observation)
        reference_calibration = self.reference_calibration()
        pending = self.unsaved()
        instrument = w.session.instrument(w.device.id)
        instruments = {d.id: asdict(instrument if d.id == w.device.id else w.session.instrument(d.id))
                       for d in w.session.experiment.devices}
        pending_clear = next(((d.id, w.session.pending_clear(d.id)) for d in w.session.experiment.devices
                              if w.session.pending_clear(d.id) is not None), None)
        snapshots = w.session.snapshots
        for item in snapshots[len(self._snapshot_summaries):]:
            device = next(d for d in w.session.experiment.devices if d.id == item.device)
            conditions = dict(device.background_conditions)
            self._snapshot_summaries.append(dict(id=item.id, device=item.device, acquisition=item.acquisition,
                time_s=item.time_s, exposure_s=item.exposure_s, counts=sum(item.counts),
                settings=[dict(s.settings) for i, s in enumerate(item.segments) if i == 0 or s.settings != item.segments[i-1].settings],
                background_eligible=all(all(s.settings.get(k) == v for k, v in conditions.items()) for s in item.segments)))
        package = self.exchange.document
        native_items = {item['document']['snapshot']['id']: item for item in (package or {}).get('items', ())
                        if item['kind'] == 'measurement' and item['source']['package'] == package['id']
                        and item['source']['item'] == item['id']}
        for row in self._snapshot_summaries:
            item = native_items.get(row['id'])
            if item is not None:
                row['item_id'] = item['id']
                row['calibration_id'] = item.get('calibration_id')
        if package:
            for item in package['items'][self._imported_count:]:
                if item['kind'] == 'measurement' and (item['source']['package'] != package['id'] or item['source']['item'] != item['id']):
                    metadata = item['document']['snapshot']
                    self._imported_items.append(dict(id=item['id'], device=metadata['device'], title=item['title'],
                        acquisition=metadata['acquisition'], exposure_s=metadata['exposure_s'], source=item['source'],
                        settings=[s['settings'] for s in item['document']['segments']], calibration_id=item.get('calibration_id')))
            self._imported_count = len(package['items'])
        readout_error = None
        try:
            if w.device.kind == 'spectrum':
                readout = spectrum_readout(w.device, observation)
            elif snapshot is not None:
                readout = w.readout_snapshot(snapshot, *analysis['roi'])
            else:
                readout = w._readout(observation, *analysis['roi'], measurement_index=w.lab.selected)
        except ValueError as error:
            readout, readout_error = None, analysis_error(error)
        if w.device.kind == "counter":
            key = len(w.session.records), w.device.id, analysis["background"]
            if key != self._counter_analysis_key:
                rows = []
                for i, segment in enumerate(w.product()["segments"]):
                    if w.device.id in segment["readings"]:
                        try:
                            rows.append(dict(index=i, **w.readout_for(i)))
                        except ValueError as error:
                            rows.append(dict(index=i, error=analysis_error(error)))
                self._counter_analysis, self._counter_analysis_key = rows, key
        flow_fields = w.session.experiment.public_flow_fields
        flow = w.session.particle_flow if flow_fields else None
        result = dict(id=self.id, experiment=w.current, definition=self.info,
                    seed=w.seed, settings=self.settings(), time_s=self.time_s(),
                    running=instrument.running,
                    any_running=w.session.running, clock_running=w.session.clock_running,
                    output_enabled=dict(w.session.output_enabled),
                    instrument=instruments[w.device.id],
                    instruments=instruments,
                    instrument_groups={identity: (w.session.group_state(devices)
                        if not self.frozen else dict(can_start=False, can_stop=False))
                        for identity, devices in self._instrument_groups.items()},
                    particle_flow=({key: flow[key] for key in flow_fields if key in flow}
                                   if flow is not None else None),
                    **self.counter_window_payload(window_cursor, instruments),
                    snapshots=self._snapshot_summaries,
                    records=list_records(package) if package else [],
                    imported_items=self._imported_items,
                    cached_calibrations=[dict(id=item['id'], device=item['document']['device'], title=item['title'])
                                         for item in (self.exchange.document or {}).get('items', ()) if item['kind'] == 'calibration'],
                    gates={device: state['running'] for device, state in instruments.items()},
                    pending_snapshot=pending_snapshot_state(self),
                    clear_confirmation=({k: v for k, v in self._group_clear.items() if k != 'requests'}
                        if getattr(self, '_group_clear', None) else dict(device=pending_clear[0], token=pending_clear[1].token,
                        exposure_s=pending_clear[1].snapshot.exposure_s if pending_clear[1].snapshot else 0)
                        if pending_clear else None),
                    exposure_s=instrument.exposure_s,
                    paused=w.paused, frozen=self.frozen, clock_error=self.clock_error,
                    active_acquisition=instrument.acquisition if instrument.running else None,
                    confirmation_id=self.confirmation_id,
                    speed=w.speed, remaining_s=instrument.remaining_s, device=w.device.id,
                    selected=w.lab.selected, analysis=analysis,
                    selected_item_id=self.saved_selection.get(w.device.id, {}).get('selected'),
                    reference_item_id=self.saved_selection.get(w.device.id, {}).get('reference'),
                    selected_observation=self.saved_observation('selected', observation),
                    reference_observation=self.saved_observation('reference'),
                    saved_measurements=[dict(id=item['id'], device=item['document']['snapshot']['device'], title=item['title'],
                        exposure_s=item['document']['snapshot']['exposure_s'], settings=[s['settings'] for s in item['document']['segments']],
                        calibration_id=item.get('calibration_id')) for item in (package or {}).get('items', ()) if item['kind'] == 'measurement'],
                    spectrum_settings=observation.conditions,
                    calibration=calibration.document() if calibration else None,
                    reference_calibration=reference_calibration.document() if reference_calibration else None,
                    calibration_context=self.calibration_context(observation),
                    roi_context=roi_context(self, observation), roi_result=self._roi_results.get(w.device.id),
                    calibrated_devices=list(w.lab.calibrations),
                    readout=readout, readout_error=readout_error,
                    counter_analysis=self._counter_analysis if w.device.kind == "counter" else [],
                    portable_loaded=self.portable_loaded,
                    portable_unresolved=self.portable_unresolved,
                    dirty=any(pending.values()), unsaved=pending,
                    export_notice="已生成下载；浏览器未确认文件保存成功，未保存状态仍保留。")
        product = w.product()
        result["measurement_end_s"] = self.measurement_end_s()
        count, length = len(w.session.records), len(product["segments"])
        product_identity = self.id if not self.product_generation else f'{self.id}.{self.product_generation}'
        result["product_cursor"] = f"{product_identity}:{count}:{length}"
        try:
            identity, old_count, old_length = product_cursor.split(":")
            old_count, old_length = int(old_count), int(old_length)
            valid = identity == product_identity and 0 <= old_count <= count and 0 <= old_length <= length
        except (AttributeError, TypeError, ValueError):
            valid = False
        if valid:
            start = w.lab.view.changed_start_since(old_count)
            result["product_delta"] = dict(start=start, segments=product["segments"][start:])
        else:
            result["product"] = product
        return result

    def bind(self, device, *, restore_calibration=True):
        self.work.bind_device(device)
        analysis = self.analysis[device]
        self.work.select(analysis["selected"])
        self.work.set_background(analysis["background"])
        if restore_calibration:
            self.select_saved_calibration()

    def saved_item_calibration(self, index):
        indices = getattr(self.work.lab.view, 'item_indices', {})
        identity = next((identity for identity, rows in indices.items() if index in rows), None)
        items = (self.exchange.document or {}).get('items', ())
        item = next((item for item in items if item['id'] == identity), None)
        saved = next((entry for entry in items if item and entry['id'] == item.get('calibration_id')), None)
        return item, Calibration.from_document(saved['document']) if saved else None

    def saved_measurement(self, identity, device=None, *, cache=True):
        if not isinstance(identity, str) or not identity or self.exchange.document is None:
            raise ValueError('请选择已保存的测量记录。')
        device = device or self.work.device.id
        decoded = self._decoded_items.get(identity)
        if decoded is None:
            decoded = decode_measurement(self.exchange.document, self.work.session.experiment,
                                         device, identity, purpose="record")
        if decoded.snapshot.device != device:
            raise ValueError('所选记录不属于当前仪器。')
        if cache:
            self._decoded_items[identity] = decoded
        return decoded

    def selected_calibration(self, observation=None):
        calibration = self.work.lab.calibrations.get(self.work.device.id)
        if calibration is None:
            return None
        if observation is None:
            observation = self.observation()
        conditions = observation.conditions
        return calibration if conditions is not None and calibration.applies_to(conditions) else None

    def saved_observation(self, key, observation=None):
        identity = self.saved_selection.get(self.work.device.id, {}).get(key)
        if identity is None:
            return None
        decoded = self.saved_measurement(identity)
        item = next(item for item in self.exchange.document['items'] if item['id'] == identity)
        if observation is None:
            observation = self.work.observation(decoded.snapshot)
        return dict(id=identity, device=decoded.snapshot.device, title=decoded.title,
                    counts=observation.counts, exposure_s=observation.exposure_s,
                    segments=item['document']['segments'], calibration_id=item.get('calibration_id'))

    def select_saved_item(self, key, identity):
        if identity is not None:
            self.saved_measurement(identity)
        self._set_saved_item(key, identity)

    def _set_saved_item(self, key, identity):
        self.clear_portable_reference(self.work.device.id, key)
        if identity is not None:
            self.saved_selection.setdefault(self.work.device.id, {})[key] = identity
            self.saved_analysis.setdefault(self.work.device.id, {})[key] = identity
        self.edits += 1

    def reference_calibration(self):
        identity = self.saved_selection.get(self.work.device.id, {}).get('reference')
        if identity:
            return self.saved_measurement(identity).calibration
        index = self.analysis[self.work.device.id]['reference']
        if index is None:
            return None
        item, calibration = self.saved_item_calibration(index)
        if item is None:
            calibration = self.work.lab.calibrations.get(self.work.device.id)
        settings = self.work.product()['segments'][index]['settings']
        return calibration if calibration and calibration.applies_to(settings) else None

    def select_saved_calibration(self):
        device = self.work.device.id
        identity = self.saved_selection.get(device, {}).get('selected')
        if identity:
            item, calibration = True, self.saved_measurement(identity).calibration
        else:
            item, calibration = self.saved_item_calibration(self.work.lab.selected)
        if item is not None:
            if device not in self._saved_calibration_devices:
                self._live_calibrations[device] = self.work.lab.calibrations.get(device)
            self._saved_calibration_devices.add(device)
        elif device in self._saved_calibration_devices:
            calibration = self._live_calibrations.get(device)
            self._saved_calibration_devices.remove(device)
        else:
            return
        if calibration is None:
            self.work.lab.calibrations.pop(device, None)
        else:
            self.work.lab.calibrations[device] = calibration

    def index(self, index, device=None):
        segments = self.work.product()["segments"]
        if index is not None and (type(index) is not int or not 0 <= index < len(segments)):
            raise ValueError("请先选择已采集的测量段。")
        if index is not None and (device or self.work.device.id) not in segments[index]["readings"]:
            raise ValueError("所选测量段不属于当前仪器。")
        return index

    def _check_device_target(self, data):
        """Check commands that use the currently selected device's context."""
        if self._device_target(data) != self.work.device.id:
            raise ValueError("所用设备已改变，请重新查看仪器后操作。")

    def _device_target(self, data):
        if 'device' not in data and len(self.analysis) > 1:
            raise ValueError("请明确所用设备后重新操作。")
        device = data.get('device', self.work.device.id)
        if not isinstance(device, str) or device not in self.analysis:
            raise ValueError("请选择有效的设备。")
        return device

    def instrument_group(self, component):
        if not isinstance(component, str) or component not in self._instrument_groups:
            raise ValueError('请选择有效的仪器。')
        return self._instrument_groups[component]

    def _reset_live_selection(self, devices):
        for device in devices:
            self.clear_portable_reference(device, 'selected')
            self.analysis[device]['selected'] = None
            getattr(self, 'portable_default_selection', {}).pop(device, None)
        if self.work.device.id in devices:
            self.work.select(None)
            self.select_saved_calibration()

    def change_analysis(self, data):
        w = self.work
        current = self.analysis[w.device.id]
        updates = {}
        for key in ("roi", "reference", "background", "physical_axis", "rate_axis"):
            if key not in data:
                continue
            value = data[key]
            if key == "roi":
                if (not isinstance(value, list) or len(value) != 2 or
                        any(type(i) is not int for i in value) or
                        not 0 <= value[0] <= value[1] < w.device.channels):
                    raise ValueError("ROI 必须位于当前仪器的有效道址内。")
            elif key in ("reference", "background"):
                if value is not None and (type(value) is not int or value < 0):
                    raise ValueError("请先选择已采集的测量段。")
                if key == "background" and value is not None and w.device.kind != "counter":
                    raise ValueError("只有计数器可选计数参考。")
            elif type(value) is not bool:
                raise ValueError("坐标轴选择无效。")
            updates[key] = value

        if 'reference_item_id' in data:
            identity = data['reference_item_id']
            if identity is not None:
                if updates.get('reference') is not None:
                    raise ValueError('请选择一份参考谱。')
                self.saved_measurement(identity)
            updates.setdefault('reference', None)

        # A pending segment can close when the clock advances.
        self.sync()
        for key in ('reference', 'background'):
            if updates.get(key) is not None:
                self.index(updates[key])
        if (background := updates.get('background')) is not None:
            settings = w.product()['segments'][background]['settings']
            if any(settings.get(k) != v for k, v in w.device.background_conditions):
                raise ValueError("所选记录不符合该计数器声明的本底工况。")
        if 'background' in updates and current['background'] != updates['background']:
            w.set_background(updates['background'])
        for key in updates:
            if key == 'reference' and 'reference_item_id' in data:
                self._set_saved_item(key, identity)
            else:
                self.clear_portable_reference(w.device.id, key)
        if any(current[k] != v for k, v in updates.items()):
            current.update(updates)
            if 'reference_item_id' not in data:
                self.edits += 1

    def clear_portable_reference(self, device, key):
        """An explicit choice replaces a saved or unresolved reference."""
        for references in (self.portable_unresolved, self.saved_selection, self.saved_analysis):
            if device in references:
                references[device].pop(key, None)
                if not references[device]:
                    del references[device]

    def _calibration_conditions_will_change(self, context, now):
        w = self.work
        conditions = context['settings']
        if (context['record_id'] is not None or context['selected'] is not None or conditions is None
                or not w.session.instrument(w.device.id).running
                or all(w.session.settings.get(k) == v for k, v in conditions.items())):
            return False
        # Any sampling boundary adds a segment under the current settings to
        # this running round, even when the boundary belongs to another gate.
        elapsed = self.wall_elapsed(now) * Decimal(str(w.speed))
        return elapsed > 0 and w.session.will_sample(elapsed)

    def change_calibration(self, action, data):
        w = self.work
        observation = w.observation(self.selected_snapshot(cache=False))
        context = self.calibration_context(observation)
        message = '刻度所用设备、测量记录或适用工况已改变，请重新查看谱后操作。'
        submitted = data.get('calibration_context')
        if (submitted != context or ('device' in data and data['device'] != w.device.id)
                or any(submitted[k] is not None and type(submitted[k]) is not int for k in ('selected', 'acquisition'))
                or any(type(v) is bool for v in (submitted['settings'] or {}).values())):
            raise ValueError(message)
        now = self.clock()
        if self._calibration_conditions_will_change(context, now):
            raise ValueError(message)
        if action == 'cache_calibration':
            self._check_device_target(data)
            self.cache_calibration(data.get('title'), observation=observation, now=now)
        else:
            if action == 'calibrate':
                points = data.get('points')
                if not isinstance(points, (list, tuple)) or len(points) != 4:
                    raise ValueError('Calibration requires two channel and coordinate pairs.')
                try:
                    calibration = w.prepare_calibration(points, observation)
                except (TypeError, OverflowError) as error:
                    raise ValueError('Calibration points must be finite numbers.') from error
            else:
                document = data.get('calibration')
                if isinstance(document, dict) and document.get('format') == ITEM_FORMAT:
                    bundle = load_item(json.dumps(document).encode('utf-8'))
                    if len(bundle['items']) != 1 or bundle['items'][0]['kind'] != 'calibration':
                        raise ValueError('请选择一份已保存的刻度记录。')
                    document = bundle['items'][0]['document']
                calibration = Calibration.from_document(document)
                w.validate_calibration(calibration, observation)
            self.sync(now)
            w.lab.calibrations[w.device.id] = calibration
        self.edits += 1

    def act(self, data):
        """Apply an action after checking its target and input."""
        self.check_confirmation(data)
        action = data['action']
        if self.frozen and action not in ('freeze', 'continue', 'suspend', 'discard'):
            raise ValueError('先返回实验，再执行此操作。')
        if action == 'save':
            raise ValueError('请下载 .nuclemu 实验文件。')
        w = self.work
        if action == 'configure' and 'expected' in data:
            values, expected = data.get('values'), data['expected']
            settings = w.session.settings
            if (not isinstance(values, dict) or not isinstance(expected, dict) or expected.keys() != values.keys()
                    or any(type(value) not in (int, float) or key not in settings or settings[key] != value
                           for key, value in expected.items())):
                raise ValueError('实验设置已改变，请核对后重新应用。')
        if action == 'pause' and type(data.get('paused')) is not bool:
            raise ValueError("暂停操作无效。")
        if action in ('start', 'stop', 'instrument_config', 'window_config', 'snapshot', 'begin_clear', 'finish_clear'):
            device = self._device_target(data)
        if action in ('start_group', 'stop_group', 'instrument_group_config', 'window_config'):
            devices = self.instrument_group(data.get('component'))
        if action in ('instrument_config', 'instrument_group_config', 'start', 'start_group') and 'expected' in data:
            individual = action in ('instrument_config', 'start')
            if individual:
                devices = (device,)
            expected = data['expected']
            # A chassis can have distinct presets after independent device edits.
            presets = expected if isinstance(expected, list) else [expected] * len(devices)
            if len(presets) != len(devices):
                raise ValueError('采集设置已改变，请核对后重新应用。')
            for member, preset in zip(devices, presets):
                state = w.session.instrument(member)
                applied = dict(duration_s=state.duration_s, count_limit=state.count_limit)
                if individual:
                    applied['window_s'] = state.next_window_s if state.next_window_s is not None else state.window_s
                # Editing a window and editing the acquisition target are independent.
                # Starting still checks the full preset returned by the preceding edit.
                if action == 'instrument_config' and isinstance(preset, dict):
                    applied = {key: value for key, value in applied.items() if key in preset or key in data}
                if applied != preset or any(type(value) is bool for value in preset.values()):
                    raise ValueError('采集设置已改变，请核对后重新应用。')
        if action == 'window_config':
            if device not in devices:
                raise ValueError('所选窗不属于该仪器。')
            if 'expected' in data:
                state = w.session.instrument(device)
                expected = data['expected']
                applied = state.next_window_s if state.next_window_s is not None else state.window_s
                if type(expected) not in (int, float) or applied != expected:
                    raise ValueError('统计窗设置已改变，请核对后重新应用。')
        if 'operation_device' in data:
            raise ValueError('请选择所用仪器，保存与清空作用于整台仪器。')
        if action in ('begin_snapshot_group', 'commit_snapshot_group', 'cancel_snapshot_group'):
            from .web_snapshot import validate_action
            snapshot_target = validate_action(self, data)
        if action in ('snapshot_group', 'begin_clear_group', 'finish_clear_group'):
            from .web_instrument_records import validate_action
            devices = validate_action(self, data)
        if action == 'stop_group':
            cycles = data.get('gate_cycles')
            if (not isinstance(cycles, dict) or set(cycles) != set(devices)
                    or any((cycles[member] is not None and type(cycles[member]) is not int)
                           or cycles[member] != w.session.instrument(member).cycle for member in devices)):
                raise ValueError('采集门已改变或已关闭，请重新查看计数器后操作。')
        if action in ('begin_clear', 'finish_clear'):
            group_clear = getattr(self, '_group_clear', None)
            if group_clear and device in group_clear['devices']:
                raise ValueError('请先完成当前整台仪器的清空确认。')
            if action == 'finish_clear':
                request = w.session.pending_clear(device)
                if request is None or type(data.get('token')) is not int or data['token'] != request.token:
                    raise ValueError('清空确认已过期，请重新操作。')
                if data.get('choice') not in ('save', 'discard', 'cancel'):
                    raise ValueError('请选择有效的清空操作。')
        if action in ('select', 'analysis'):
            self._check_device_target(data)
            if any(data.get(key) is not None for key in ('index', 'reference', 'background')):
                cursor = data.get('product_cursor')
                identity = self.id if not self.product_generation else f'{self.id}.{self.product_generation}'
                if cursor is not None and (not isinstance(cursor, str) or cursor.split(':', 1)[0] != identity):
                    raise ValueError('记录列表已改变，请重新选择所需记录。')
        if action == 'analysis':
            self.change_analysis(data)
            return False
        if action in ('calibrate', 'load_calibration', 'cache_calibration'):
            self.change_calibration(action, data)
            return False
        if action == 'import_item':
            from .web_import import apply_import
            apply_import(self, data.get('token'), data.get('item_id'), settle_clock=True)
            self.edits += 1
            return False
        if action == 'load_measurement':
            from .web_measurement import load_measurement
            load_measurement(self, data.get('token'), data.get('item_id'), data.get('overwrite', False))
            return False
        if action == 'stop':
            target = w.session.instrument(device)
            active_acquisition = target.acquisition if target.running else None
            if type(data.get("cycle")) is not int or data["cycle"] != target.cycle:
                raise ValueError("采集门已改变或已关闭，请重新查看仪器后操作。")
            acquisition = data.get("acquisition")
            if type(acquisition) is not int or acquisition != active_acquisition:
                raise ValueError("采集轮次已改变或已结束，请重新查看采集门后操作。")
        self.sync()
        if action == "freeze":
            if not self.frozen:
                self._confirmation_serial += 1
                self.confirmation_id = self._confirmation_serial
            self.frozen = True
        elif action == "suspend":
            pass
        elif action == "continue":
            self.frozen = False
            self.confirmation_id = None
            self.last_tick = self.clock()
        elif action == "configure":
            old = dict(w.session.settings)
            w.configure(data["values"])
            if old != w.session.settings:
                self.edits += 1
        elif action == "start":
            w.start(data.get("duration"), device=device,
                    count_limit=data.get("count_limit"), window_s=data.get("window_s"))
            self._reset_live_selection((device,))
        elif action in ('start_group', 'stop_group', 'instrument_group_config'):
            if action == 'start_group':
                w.session.start_group(devices)
                self._reset_live_selection(devices)
            elif action == 'stop_group':
                w.session.stop_group(devices)
            else:
                w.session.configure_group(devices, **{key: data[key] for key in ('duration_s', 'count_limit') if key in data})
        elif action == 'window_config':
            w.session.configure_acquisition(device, window_s=data['window_s'])
        elif action == "stop":
            w.stop(device=device)
        elif action == "output":
            w.set_output(data["output"], data["enabled"])
            self.edits += 1
        elif action in ('begin_snapshot_group', 'commit_snapshot_group', 'cancel_snapshot_group'):
            from .web_snapshot import act
            act(self, data, snapshot_target)
        elif action in ('snapshot_group', 'begin_clear_group', 'finish_clear_group'):
            from .web_instrument_records import act
            act(self, data, devices)
        elif action == 'rename_record':
            from .web_instrument_records import rename
            rename(self, data['item_id'], data['title'])
        elif action == "snapshot":
            from .web_instrument_records import stage_writer
            staged = []
            write = stage_writer(self, (device,), None, staged)
            w.snapshot(device=device, writer=lambda snapshot: write((snapshot,)))
            self.publish_exchange(staged[0])
            self.edits += 1
        elif action == "instrument_config":
            w.configure_acquisition(device=device,
                                    **{key: data[key] for key in ('duration_s', 'count_limit', 'window_s') if key in data})
            self.edits += 1
        elif action == "begin_clear":
            request = w.begin_clear(device=device)
            if request.snapshot is None:
                w.finish_clear(request.token, "discard", device=device)
            else:
                self._clear_requests[device] = request
            self.edits += 1
        elif action == "finish_clear":
            from .web_instrument_records import stage_writer
            staged = []
            write = stage_writer(self, (device,), None, staged)
            try:
                w.finish_clear(data["token"], data["choice"], device=device,
                               writer=lambda snapshot: write((snapshot,)))
                if staged:
                    self.publish_exchange(staged[0])
            finally:
                # A failed cache write restores this instrument, just like cancel.
                if not w.session.instrument(device).clearing:
                    self._clear_requests.pop(device, None)
            self.edits += 1
        elif action == "speed":
            w.set_speed(data["speed"])
        elif action == "pause":
            w.paused = data["paused"]
            if not w.paused:
                self.clock_error = None
        elif action == "device":
            if data["device"] != w.device.id:
                self.bind(data["device"])
                self.edits += 1
        elif action == "select":
            if 'item_id' in data and data['item_id'] is not None:
                self.select_saved_item('selected', data['item_id'])
                w.select(None)
                self.analysis[w.device.id]['selected'] = None
                self.select_saved_calibration()
                return False
            index = self.index(data["index"])
            getattr(self, 'portable_default_selection', {}).pop(w.device.id, None)
            self.clear_portable_reference(w.device.id, 'selected')
            if index != w.lab.selected:
                w.select(index)
                self.analysis[w.device.id]["selected"] = index
                self.edits += 1
            self.select_saved_calibration()
        elif action == 'calculate_roi':
            calculate_roi(self, data)
        elif action == "discard":
            self.confirmation_id = None
            return True
        else:
            raise ValueError("未知的工作台操作。")
        return False

    def export(self, data):
        w, fmt = self.work, data["format"]
        device = data["device"]
        if device not in self.analysis or fmt not in ("json", "csv"):
            raise ValueError("请选择有效的设备和格式。")
        kind = data.get("kind", "measurement")
        calibration = w.lab.calibrations.get(device)
        if kind == "calibration":
            if fmt != "json" or calibration is None:
                raise ValueError("请先建立刻度并选择 JSON。")
            return (json.dumps(calibration.document(), ensure_ascii=False, indent=2) + "\n").encode("utf-8")
        if kind != "measurement":
            raise ValueError("未知的测量产品。")
        product = w.product()
        indices = data["indices"]
        if (not isinstance(indices, list) or not indices
                or any(i is None for i in indices) or len(set(indices)) != len(indices)):
            raise ValueError("请选择不重复的测量段。")
        selected = [product["segments"][self.index(i, device)] for i in indices]
        stream = StringIO(newline="")
        write_product(stream, fmt, dict(product, segments=selected), device, calibration)
        return stream.getvalue().encode("utf-8")


class Application:
    def __init__(self, definitions, directory, clock=monotonic):
        self.definitions = definitions
        self.store = WorkbenchStore(directory)
        self.clock = clock
        self.lab = None

    def catalog(self):
        return dict(experiments=[describe(e) for e in self.definitions.values()])

    def open(self, data):
        if 'archive' in data or 'draft' in data:
            raise ValueError("请打开当前格式的 .nuclemu 实验文件。")
        if self.lab is not None:
            same_live = (data.get("experiment") == self.lab.work.current
                         and ("seed" not in data or (type(data["seed"]) is int
                              and data["seed"] == self.lab.work.seed)))
            if same_live:
                return self.state(session=self.lab.id)
            raise ValueError("请先从当前实验退出。")
        e = self.definitions[data["experiment"]]
        lab = WebLab(e, describe(e), data.get("seed", 0), self.store, self.clock)
        state = lab.state()
        self.lab = lab
        return state

    def state(self, session=None, product_cursor=None, window_cursor=None):
        if session is not None and (self.lab is None or session != self.lab.id):
            raise ValueError("会话已结束，请返回目录。")
        if self.lab is not None:
            self.lab.sync()
            return self.lab.state(product_cursor, window_cursor)
        return None

    def request(self, path, data):
        if path == "/api/open":
            return self.open(data)
        if path == "/api/open_package":
            if self.lab is not None:
                raise ValueError("请先退出当前实验，再打开实验文件。")
            from .web_portable import open_portable
            lab = open_portable(b64decode(data["file"], validate=True), self.definitions, self.store, self.clock)
            state = lab.state()
            self.lab = lab
            return state
        if self.lab is None or data.get("session") != self.lab.id:
            raise ValueError("会话已结束，请返回目录。")
        if path == '/api/replace_package':
            confirmation = dict(action='discard', confirmation_id=data.get('confirmation_id'))
            self.lab.check_confirmation(confirmation)
            save = data.get('save', False)
            if type(save) is not bool:
                raise ValueError('保存选项无效。')
            if save:
                raise ValueError('请先下载当前 .nuclemu 实验文件，再确认替换。')
            from .web_portable import open_portable
            replacement = open_portable(b64decode(data['file'], validate=True), self.definitions, self.store, self.clock)
            state = replacement.state()
            self.lab.act(confirmation)
            self.lab = replacement
            return state
        if path == "/api/action":
            if self.lab.act(data):
                self.lab = None
                return None
            return self.lab.state(data.get("product_cursor"), data.get('window_cursor'))
        if path == '/api/inspect_import':
            from .web_import import inspect_import
            return inspect_import(self.lab, b64decode(data['file'], validate=True))
        if path == '/api/inspect_measurement':
            from .web_measurement import inspect_measurement
            return inspect_measurement(self.lab, data.get('device'), b64decode(data['file'], validate=True) if 'file' in data else None,
                                       component=data.get('component'))
        if path == "/api/export":
            self.lab.sync()
            return self.lab.export(data)
        if path == "/api/download":
            if "confirmation_id" in data:
                self.lab.check_confirmation(dict(action='discard', confirmation_id=data["confirmation_id"]))
            self.lab.sync()
            if data.get("scope") == "experiment":
                return self.lab.portable_download()
            if "snapshots" in data:
                return self.lab.portable_download(data["snapshots"])
            return make_download(self.lab, data["products"])
        raise ValueError("未知请求。")
