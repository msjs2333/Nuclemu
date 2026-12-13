"""Explicit spectrum analysis with a fixed observation and calibration."""

from uuid import uuid4

from .results import roi_centroid


def roi_context(lab, observation):
    """Identify the selected spectrum without tying a request to each new count."""
    work = lab.work
    if work.device.kind != 'spectrum':
        return None
    identity = lab.saved_selection.get(work.device.id, {}).get('selected')
    return dict(device=work.device.id, record_id=identity,
                segment_index=work.lab.selected if identity is None else None,
                acquisition=observation.acquisition)


def spectrum_readout(device, observation):
    """Live totals only: polling never calculates a new ROI result."""
    if observation.exposure_s == 0:
        return None
    total = sum(observation.counts)
    return dict(counts=total, exposure_s=observation.exposure_s, rate=total / observation.exposure_s,
                quantity=device.axis.quantity, unit=device.axis.unit, coordinate=None)


def calculate_roi(lab, data):
    """Capture one count-weighted ROI result only after an explicit command."""
    lab._check_device_target(data)
    observation = lab.observation()
    context = roi_context(lab, observation)
    if context is None:
        raise ValueError('只有谱仪可以计算 ROI 重心。')
    if data.get('roi_context') != context:
        raise ValueError('所选谱或采集轮次已改变，请重新查看谱后计算 ROI 重心。')
    bounds = data.get('roi')
    if (not isinstance(bounds, list) or len(bounds) != 2
            or any(type(channel) is not int for channel in bounds)
            or not 0 <= bounds[0] <= bounds[1] < lab.work.device.channels):
        raise ValueError('ROI 必须位于当前仪器的有效道址内。')
    counts, exposure = observation.counts, observation.exposure_s
    first, last = bounds
    center = roi_centroid(counts, first, last)
    calibration = lab.selected_calibration(observation)
    axis = lab.work.device.axis
    total = sum(counts)
    readout = dict(counts=total, exposure_s=exposure, rate=total / exposure if exposure else None,
                   roi_counts=sum(counts[first:last + 1]), centroid=center,
                   quantity=axis.quantity, unit=axis.unit,
                   coordinate=calibration.coordinate(center) if calibration and center is not None else None)
    result = dict(id=uuid4().hex, **context, roi=tuple(bounds), counts=counts,
                  exposure_s=exposure, time_s=observation.time_s,
                  calibration=calibration.document() if calibration else None, readout=readout)
    lab.analysis[lab.work.device.id]['roi'] = list(bounds)
    lab._roi_results[lab.work.device.id] = result
    lab.edits += 1
