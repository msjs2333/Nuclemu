"""In-memory inspection and explicit import of portable saved items for Web."""

from uuid import uuid4

from .exchange import import_item, list_records
from .web_exchange import WebExchange, load_uploaded_records
from .web_portable import SavedOverlay


def inspect_import(lab, raw):
    """List source records and retain the parsed document without reading live instruments."""
    source = load_uploaded_records(raw)
    items = list_records(source)
    calibrations = {item["id"]: item["document"] for item in source["items"] if item["kind"] == "calibration"}
    for choice in items:
        if choice["kind"] == "calibration":
            calibration = calibrations[choice["id"]]
            choice["axis"] = dict(quantity=calibration["quantity"], unit=calibration["unit"])
    token = uuid4().hex
    lab._pending_import = (token, source)
    return dict(token=token, items=items)


def apply_import(lab, token, item_id):
    """Copy one item with a new UUID and insert its segments before live history."""
    pending = getattr(lab, "_pending_import", None)
    if pending is None or not isinstance(token, str) or token != pending[0]:
        raise ValueError("导入选择已过期，请重新选择文件。")
    work, source = lab.work, pending[1]
    view = work.lab.view
    # Stage and validate the cache before changing the current view.
    doc = lab.refresh_exchange(WebExchange(lab.exchange.document))
    previous_items = len(doc['items'])
    new_id = import_item(doc, source, item_id)
    imported = next(i for i in doc["items"] if i["id"] == new_id)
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
