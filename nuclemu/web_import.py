"""In-memory inspection and explicit import of portable saved items for Web."""

from uuid import uuid4

from .exchange import (_check_calibration_device, _check_measurement_target, import_item,
                       list_records)
from .results import Calibration
from .web_exchange import WebExchange, load_uploaded_records
from .web_portable import SavedOverlay


def inspect_import(lab, raw):
    """List source records and retain the parsed document without reading live instruments."""
    source = load_uploaded_records(raw)
    if source['definition']['id'] != lab.info['id']:
        raise ValueError('Reference belongs to a different experiment')
    by_id = {item['id']: item for item in source['items']}
    devices = {device['id']: device for device in lab.info['devices']}
    items = []
    problem = None
    for choice in list_records(source):
        item = by_id[choice['id']]
        try:
            if choice['kind'] == 'calibration':
                calibration = Calibration.from_document(item['document'])
                _check_calibration_device(calibration, lab.info['id'], devices.get(calibration.device))
                choice['axis'] = dict(quantity=calibration.quantity, unit=calibration.unit)
            else:
                group = item.get('group', {})
                if not set(group.get('members', ())) <= devices.keys():
                    raise ValueError('Saved group does not match the target instruments')
                for identity in group.get('items', (item['id'],)):
                    product = by_id[identity]['document']
                    _check_measurement_target(product, lab.info, product['snapshot']['device'])
        except ValueError as error:
            problem = error
        else:
            items.append(choice)
    if not items:
        if problem is not None:
            raise problem
        raise ValueError('文件中没有可以导入的记录。')
    token = uuid4().hex
    lab._pending_import = (token, source, {item['id'] for item in items})
    return dict(token=token, items=items)


def apply_import(lab, token, item_id, *, settle_clock=False):
    """Copy one item with a new UUID and insert its segments before live history."""
    pending = getattr(lab, "_pending_import", None)
    if pending is None or not isinstance(token, str) or token != pending[0]:
        raise ValueError("导入选择已过期，请重新选择文件。")
    if not isinstance(item_id, str) or item_id not in pending[2]:
        raise ValueError('请选择所列的导入记录。')
    work, source = lab.work, pending[1]
    view = work.lab.view
    # Stage and validate the cache before changing the current view.
    doc = lab.refresh_exchange(WebExchange(lab.exchange.document))
    previous_items = len(doc['items'])
    new_id = import_item(doc, source, item_id)
    imported = next(i for i in doc["items"] if i["id"] == new_id)
    if settle_clock:
        lab.sync()
    if not isinstance(view, SavedOverlay):
        view = SavedOverlay(work.session, [], live=view, package_id=doc['id'])
    old_prefix = len(view.prefix)
    added = view.append_items(doc['items'][previous_items:])
    if added:
        for selection in lab.analysis.values():
            for key in ("selected", "reference", "background"):
                if selection.get(key) is not None and selection[key] >= old_prefix:
                    selection[key] += added
        defaults = getattr(lab, "portable_default_selection", {})
        for device, index in defaults.items():
            if index >= old_prefix:
                defaults[device] += added
        lab._counter_analysis_key = None
    work.lab.view = view
    indices = view.item_indices.get(new_id, ())
    lab.bind(work.device.id, restore_calibration=False)
    lab.publish_exchange(doc)
    lab.product_generation += 1
    del lab._pending_import
    return dict(id=new_id, kind=imported["kind"], reference=None,
                segments=len(indices), multi_segment=len(indices) > 1)
