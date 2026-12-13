"""Open portable saved measurements as an idle, continuable Web laboratory."""

from copy import deepcopy

from .catalog import describe
from .exchange import load_package, reopen_session
from .results import Calibration, MeasurementView


class SavedOverlay:
    """Immutable saved-item segments followed by this session's live view."""

    def __init__(self, session, items, *, live=None, package_id=None):
        self.session = session
        self.package_id = package_id
        self.live = MeasurementView(session) if live is None else live
        self.prefix = []
        self.item_indices = {}
        self._origins = []
        for item in items:
            if item["kind"] != "measurement":
                continue
            start = len(self.prefix)
            self.prefix.extend(deepcopy(item["document"]["segments"]))
            self._origins.extend([item['source']['package']] * len(item['document']['segments']))
            self.item_indices[item["id"]] = tuple(range(start, len(self.prefix)))
        self._product = None
        self._record_count = 0
        self.saved_end_s = max((s['end_s'] for s in self.prefix), default=0)

    def append_items(self, items):
        """Insert saved segments ahead of live history, retaining existing indices."""
        self.product()
        start = len(self.prefix)
        added, origins, indices = [], [], {}
        for item in items:
            if item["kind"] != "measurement":
                continue
            if item["id"] in self.item_indices or item["id"] in indices:
                raise ValueError("Saved item already appears in this view")
            first = start + len(added)
            segments = deepcopy(item["document"]["segments"])
            added.extend(segments)
            origins.extend([item["source"]["package"]] * len(segments))
            indices[item["id"]] = tuple(range(first, first + len(segments)))
        self.prefix.extend(added)
        self._origins.extend(origins)
        self.item_indices.update(indices)
        self._product["segments"][start:start] = added
        self.saved_end_s = max(self.saved_end_s, max((s["end_s"] for s in added), default=0))
        return len(added)

    def product(self):
        live = self.live.product()
        # Preserve prefix segment identities for Workbench background comparisons.
        if self._product is None:
            self._product = dict(live, segments=list(self.prefix))
        count = len(self.session.records)
        if count != self._record_count:
            start = self.live.changed_start_since(self._record_count)
            self._product["segments"][len(self.prefix) + start:] = live["segments"][start:]
            self._record_count = count
        return self._product

    def changed_start_since(self, record_count):
        return len(self.prefix) + self.live.changed_start_since(record_count)

    def measurement_origin(self, index=None):
        return self._origins[index] if index is not None and index < len(self.prefix) else self.package_id


def saved_live_calibration_ids(lab):
    """Reference only cached calibrations that match each instrument's live state."""
    doc = lab.exchange.document
    saved = [item for item in doc['items'] if item['kind'] == 'calibration']
    previous = doc.get('live_calibrations', {})
    result = {}
    for device in lab.work.session.experiment.devices:
        if device.kind != 'spectrum':
            continue
        calibration = lab.live_calibration(device.id)
        candidates = [item for item in saved if calibration is not None and item['document'] == calibration.document()]
        by_id = {item['id']: item for item in candidates}
        preferred = (lab._loaded_calibration_items.get(device.id), previous.get(device.id))
        result[device.id] = next((identity for identity in preferred if identity in by_id),
                                candidates[-1]['id'] if candidates else None)
    return result


def open_portable(data, definitions, store, clock):
    """Decode a .nuclemu file and reopen its cached items without sampling."""
    from .web_session import WebLab  # Avoid a WebLab <-> adapter import cycle.

    doc = load_package(data)
    definition = definitions.get(doc["definition"]["id"])
    if definition is None:
        raise ValueError("找不到该可携文件对应的课程。")
    session = reopen_session(doc, definition)
    lab = WebLab(definition, describe(definition), session.seed, store, clock)
    lab.work.lab.session = session
    overlay = SavedOverlay(session, doc["items"], package_id=doc['id'])
    lab.work.lab.view = overlay
    # load_package produced a private document. Only the editable view needs a copy.
    lab.exchange.document = doc
    lab.portable_loaded = True
    lab.portable_default_selection = {}

    # UUID references map to an index only when a whole item is one segment.
    for device, saved in doc.get("analysis", {}).items():
        target = lab.analysis[device]
        for key in ("roi", "physical_axis", "rate_axis"):
            if key in saved:
                target[key] = deepcopy(saved[key])
        unresolved = deepcopy(saved.get("unresolved", {}))
        for key in ("selected", "reference", "background"):
            identity = saved.get(key)
            if identity is None or key in unresolved:
                continue
            if key in ('selected', 'reference'):
                lab.saved_measurement(identity, device)
                lab.saved_selection.setdefault(device, {})[key] = identity
                lab.saved_analysis.setdefault(device, {})[key] = identity
            indices = overlay.item_indices.get(identity, ())
            if len(indices) == 1:
                target[key] = indices[0]
            elif key == 'background':
                unresolved[key] = identity
        if unresolved:
            lab.portable_unresolved[device] = unresolved

    # Bind the live calibration independently of the historical selection.
    calibrations = {item["id"]: item["document"] for item in doc["items"]
                    if item["kind"] == "calibration"}
    for device, identity in doc.get("live_calibrations", {}).items():
        if identity is not None:
            lab.work.lab.calibrations[device] = Calibration.from_document(calibrations[identity])
            lab._loaded_calibration_items[device] = identity
    latest = next((item for item in reversed(doc["items"])
                   if item["kind"] == "measurement" and doc["device"] in item["document"]["devices"]), None)
    saved_selected = doc.get('analysis', {}).get(doc['device'], {}).get('selected')
    if latest and saved_selected is None and 'selected' not in lab.portable_unresolved.get(doc['device'], {}):
        lab.saved_selection.setdefault(doc['device'], {})['selected'] = latest['id']
        indices = overlay.item_indices[latest["id"]]
        if len(indices) == 1:
            lab.analysis[doc["device"]]["selected"] = indices[0]
            lab.portable_default_selection[doc['device']] = indices[0]
        else:
            lab.analysis[doc["device"]]["selected"] = None
    lab.bind(doc["device"])
    lab.mark_saved()
    return lab
