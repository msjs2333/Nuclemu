"""Inspect portable records before checking and loading the live instrument."""

from uuid import uuid4

from .exchange import _decode_measurement, _decode_measurements, import_item, list_records
from .web_exchange import WebExchange, load_uploaded_records


def inspect_measurement(lab, device, raw=None, *, component=None):
    if component is not None:
        from .web_instrument_records import members
        devices = members(lab, component)
    elif not isinstance(device, str) or device not in lab.analysis:
        raise ValueError('请选择有效的仪器或窗。')
    else:
        devices = (device,)
    source = lab.exchange.document if raw is None else load_uploaded_records(raw)
    if source is None:
        raise ValueError('本场还没有可载入的测量记录。')
    if component is not None:
        choices = []
        for row in list_records(source):
            if row['kind'] != 'measurement':
                continue
            scope = row.get('group', {}).get('members', [row['device']])
            if ('group' in row and set(scope) != set(devices)) or ('group' not in row and row['device'] not in devices):
                continue
            choices.append(dict(row, devices=list(scope), historical_single='group' not in row and len(devices) > 1,
                exposures={m['device']: m['exposure_s'] for m in row.get('measurements', [row])}))
    else:
        choices = [dict(id=item['id'], title=item['title'], device=device, exposure_s=item['document']['snapshot']['exposure_s'])
                   for item in source['items'] if item['kind'] == 'measurement'
                   and item['document']['snapshot']['device'] == device]
    if not choices:
        raise ValueError('文件中没有适用于所选仪器或窗的测量记录。')
    session = lab.work.session
    items_by_id = {item['id']: item for item in source['items']}
    compatible, decoded = [], {}
    problem = None
    for row in choices:
        identity = row['id']
        scope = tuple(row.get('devices', (device,)))
        try:
            if component is None:
                measurement = _decode_measurement(source, lab.info, device, items_by_id[identity], 'continuation')
                measurements = (measurement,)
            else:
                measurements = _decode_measurements(source, lab.info, scope, identity, 'continuation')
            if any(session.instrument(d).clearing for d in scope):
                raise ValueError('请先完成目标仪器的清空确认。')
            for measurement in measurements:
                session._instruments._prepare_measurement(measurement.snapshot.device, measurement.snapshot)
        except ValueError as error:
            problem = error
        else:
            compatible.append(row)
            decoded[identity] = scope, measurements
    if not compatible:
        raise problem
    lab.sync()
    targets = {d: session.instrument(d) for d in devices}
    token = uuid4().hex
    for row in compatible:
        row['overwrite_required'] = any(targets[d].exposure_s > 0 or any(targets[d].counts)
                                        for d in row.get('devices', (device,)))
        row['notice'] = ''
    lab._pending_measurement = dict(token=token, devices=devices, source=source, component=component,
        acquisitions={d: target.acquisition for d, target in targets.items()},
        choices=decoded)
    return dict(token=token, device=device, component=component, items=compatible,
                notice='',
                overwrite_required=any(row['overwrite_required'] for row in compatible))


def load_measurement(lab, token, identity, overwrite=False):
    pending = getattr(lab, '_pending_measurement', None)
    if pending is None or not isinstance(token, str) or token != pending['token']:
        raise ValueError('载入选择已过期，请重新选择测量记录。')
    if not isinstance(identity, str) or identity not in pending['choices']:
        raise ValueError('请选择所列的测量记录。')
    if type(overwrite) is not bool:
        raise ValueError('Measurement overwrite confirmation must be boolean')
    session, source = lab.work.session, pending['source']
    devices, decoded = pending['choices'][identity]
    if pending['component'] is not None:
        from .web_instrument_records import members
        if members(lab, pending['component']) != pending['devices']:
            raise ValueError('目标仪器已改变，请重新选择测量记录。')
    targets = [session.instrument(d) for d in devices]
    if any(target.acquisition != pending['acquisitions'][target.device] for target in targets):
        raise ValueError('目标仪器的测量轮次已改变，请重新选择测量记录并确认载入。')
    if any(target.clearing for target in targets):
        raise ValueError('请先完成目标仪器的清空确认。')
    now = lab.clock()
    elapsed = lab.wall_elapsed(now)
    if not overwrite and any(t.exposure_s > 0 or (t.running and elapsed > 0) for t in targets):
        raise ValueError('Loading will overwrite current measurement data; confirmation required')
    snapshots = tuple(measurement.snapshot for measurement in decoded)
    # Prepare calibration imports before changing any gate or live selection.
    doc = lab.refresh_exchange(WebExchange(lab.exchange.document))
    retained = {}
    for measurement in decoded:
        item = next(i for i in source['items'] if i['id'] == measurement.item_id)
        calibration_id = item.get('calibration_id')
        if calibration_id is None:
            continue
        calibration = next(i for i in source['items'] if i['id'] == calibration_id)
        existing = next((i['id'] for i in doc['items'] if i['kind'] == 'calibration'
                         and i['source'] == calibration['source'] and i['document'] == calibration['document']), None)
        retained[measurement.snapshot.device] = existing or import_item(doc, source, calibration_id)
    lab.sync(now)
    session.load_measurements(devices, snapshots, overwrite=overwrite)
    lab.publish_exchange(doc)
    by_device = {d.snapshot.device: d for d in decoded}
    for device in devices:
        calibration = by_device[device].calibration if device in by_device else None
        if calibration is None:
            lab.work.lab.calibrations.pop(device, None)
        else:
            lab.work.lab.calibrations[device] = calibration
        lab._live_calibrations[device] = calibration
        lab._saved_calibration_devices.discard(device)
        lab._loaded_calibration_items.pop(device, None)
        if device in retained:
            lab._loaded_calibration_items[device] = retained[device]
        lab.clear_portable_reference(device, 'selected')
        lab.analysis[device]['selected'] = None
    if lab.work.device.id in devices:
        lab.work.select(None)
    del lab._pending_measurement
    lab.edits += 1
