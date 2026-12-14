"""Capture on the save key, then publish that observation after naming."""

from uuid import uuid4

from .exchange import validate_record_name
from .web_instrument_records import action_members, stage_writer, validate_acquisitions


def validate_action(lab, data):
    """Reject stale pages and names before settling the shared clock."""
    if data['action'] == 'begin_snapshot_group':
        devices = action_members(lab, data)
        validate_acquisitions(lab, data.get('acquisitions'), devices)
        return devices
    pending = lab._pending_snapshot
    if not pending or pending['token'] != data.get('token'):
        raise ValueError('保存命名已过期，请重新按保存。')
    if data['action'] == 'commit_snapshot_group':
        validate_record_name(data.get('title'))
    return pending


def pending_state(lab):
    pending = lab._pending_snapshot
    return (dict(token=pending['token'], component=pending['component'], devices=list(pending['devices']),
                 acquisitions=dict(pending['acquisitions']), exposures=dict(pending['exposures']))
            if pending else None)


def act(lab, data, target):
    action = data['action']
    if action == 'begin_snapshot_group':
        devices = target
        snapshots = lab.work.session.snapshot_group(devices, cache=False)
        # Capture the applicable calibration as well as counts and exposure.
        # Unsaved calibrations still do not create records implicitly.
        calibrations = {device: lab.live_calibration(device) for device in devices}
        by_device = {s.device: s for s in snapshots}
        lab._pending_snapshot = dict(token=uuid4().hex, component=data['component'], devices=devices,
            acquisitions={d: lab.work.session.instrument(d).acquisition for d in devices},
            exposures={d: by_device[d].exposure_s if d in by_device else 0 for d in devices},
            snapshots=snapshots, calibrations=calibrations,
            calibration_items=dict(lab._loaded_calibration_items))
        return
    pending = target
    if action == 'cancel_snapshot_group':
        lab._pending_snapshot = None
        return
    staged = []
    lab.work.session.cache_snapshots(pending['devices'], pending['snapshots'],
        writer=stage_writer(lab, pending['devices'], data['title'], staged,
                            calibrations=pending['calibrations'], calibration_items=pending['calibration_items']))
    lab.publish_exchange(staged[0])
    lab._pending_snapshot = None
    lab.edits += 1
