"""Shared operations for experiment setup, instrument readings and exports."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field
from decimal import Decimal
from math import isfinite
from pathlib import Path
from types import MappingProxyType
from uuid import UUID

from .acquisition import _check_snapshot_binding
from .catalog import discover
from .core import Session, _UNCHANGED, _duration_decimal
from .results import Calibration, MeasurementView, net_count_rate, roi_centroid, save_product, snapshot_product


def _form_number(value):
    if isinstance(value, bool):
        raise ValueError("Expected a numeric value")
    return float(value)


def _source_namespace(source):
    """A decoded package:item UUID retains its package's physical timeline.

    Arbitrary source labels are opaque; a colon alone does not identify a
    package/item pair. Explicit per-segment origins survive later containers.
    """
    if isinstance(source, str):
        parts = source.rsplit(':', 1)
        try:
            if len(parts) == 2:
                UUID(parts[1])
            return str(UUID(parts[0]))
        except ValueError:
            pass
    return source


@dataclass
class _SavedFile:
    path: Path
    measurements: dict
    calibrations: dict


@dataclass
class _Lab:
    session: Session
    view: MeasurementView
    device: str
    selected: int | None = None
    background: int | None = None
    source: str | None = None
    calibrations: dict = field(default_factory=dict)
    files: list = field(default_factory=list)

    @property
    def saved(self):
        saved = {}
        for file in self.files:
            for (experiment, index, device), end in file.measurements.items():
                if experiment == self.session.experiment.id:
                    saved[index, device] = max(end, saved.get((index, device), end))
        return saved

    @property
    def saved_calibrations(self):
        experiment = self.session.experiment.id
        return {device: calibration for device, calibration in self.calibrations.items()
                if any(file.calibrations.get((experiment, device)) == calibration
                       for file in self.files)}


@dataclass(frozen=True)
class Observation:
    """One instrument observation and the settings that contributed to it."""

    counts: tuple[int, ...]
    exposure_s: float
    time_s: float
    settings: tuple[Mapping[str, int | float], ...]
    acquisition: int | None
    _conditions: tuple[tuple[str, int | float], ...] | None = field(repr=False)
    _intervals: tuple[tuple[str | None, float, float], ...] = field(repr=False)

    @property
    def conditions(self) -> dict[str, int | float] | None:
        """Return the common calibration settings, or None for mixed settings."""
        return None if self._conditions is None else dict(self._conditions)


class Workbench:
    """Operate the simulated devices without tying time to a display.

    Each experiment keeps its own readings. Only advance() moves laboratory
    time; querying, drawing, selecting and exporting never sample a model.
    """

    def __init__(self, paths=(), *, definitions=None, seed=0):
        self.definitions = discover(paths) if definitions is None else definitions
        if not self.definitions:
            raise ValueError("No experiments are available.")
        self.seed = seed
        self.labs = {}
        self.saved_files = []
        self.current = None
        self.paused = False
        self.speed = 1.0
        initial = "alpha" if definitions is None and "alpha" in self.definitions else next(iter(self.definitions))
        self.switch(initial)

    @property
    def lab(self):
        return self.labs[self.current]

    @property
    def session(self):
        return self.lab.session

    @property
    def device(self):
        return next(d for d in self.session.experiment.devices if d.id == self.lab.device)

    def switch(self, experiment):
        if experiment not in self.definitions:
            raise ValueError(f"Unknown experiment: {experiment}")
        if self.current is not None:
            self.stop()
        if experiment not in self.labs:
            session = Session(self.definitions[experiment], self.seed)
            self.labs[experiment] = _Lab(
                session, MeasurementView(session), session.experiment.devices[0].id,
                files=self.saved_files,
            )
        self.current = experiment

    def bind_device(self, device):
        if device not in {d.id for d in self.session.experiment.devices}:
            raise ValueError(f"Unknown instrument: {device}")
        self.lab.device = device
        segments = self.product()["segments"]
        if self.lab.selected is not None and device not in segments[self.lab.selected]["readings"]:
            self.lab.selected = None
        if self.lab.background is not None and device not in segments[self.lab.background]["readings"]:
            self.lab.background = None

    def configure(self, values):
        # Validate the entire form before changing any physical condition.
        self.session.configure({key: _form_number(value) for key, value in values.items()})

    def set_speed(self, speed):
        speed = _form_number(speed)
        if not isfinite(speed) or speed <= 0:
            raise ValueError("Simulation speed must be finite and positive.")
        self.speed = speed

    def start(self, duration=None, *, device=None, count_limit=None, window_s=None):
        self.session.start(None if duration is None else _form_number(duration), device=device,
                           count_limit=count_limit, window_s=window_s)

    def stop(self, *, device=None):
        self.session.stop(device=device)

    def set_output(self, output, enabled):
        self.session.set_output(output, enabled)

    def snapshot(self, *, device=None, cache=True, writer=None):
        return self.session.snapshot(self.lab.device if device is None else device,
                                     cache=cache, writer=writer)

    def begin_clear(self, *, device=None):
        return self.session.begin_clear(self.lab.device if device is None else device)

    def finish_clear(self, token, choice, *, device=None, writer=None):
        return self.session.finish_clear(self.lab.device if device is None else device,
                                         token, choice, writer=writer)

    def clear(self, *, device=None):
        self.session.clear(device=device)

    def configure_acquisition(self, *, device=None, **targets):
        self.session.configure_acquisition(self.lab.device if device is None else device, **targets)

    def advance(self, wall_seconds, *, max_samples=None):
        if not self.paused:
            elapsed = _duration_decimal(wall_seconds)
            self.session.advance(elapsed * Decimal(str(self.speed)), max_samples=max_samples)

    def product(self):
        return self.lab.view.product()

    def select(self, index):
        if index is not None:
            self._selected_segment(index)
        self.lab.selected = index

    def set_background(self, index):
        segments = self.product()["segments"]
        if index is not None and not 0 <= index < len(segments):
            raise ValueError("Select a completed background segment.")
        if index is not None and self.device.id not in segments[index]["readings"]:
            raise ValueError("Background segment belongs to another instrument.")
        self.lab.background = index

    def observation(self, snapshot=None) -> Observation:
        """Read an explicit snapshot, a selected segment or this device's current round."""
        device = self.device
        if snapshot is None:
            if self.lab.selected is not None:
                return self._segment_observation(self.lab.selected)
            current = self.session.instrument(device.id)
            if current.readable_exposure_s == 0:
                return self._observation(current.counts, 0.0, self.session.time_s,
                                         (self.session.settings,), current.acquisition, ())
            snapshot = self.snapshot(cache=False)
        _check_snapshot_binding(snapshot, device)
        return self._observation(snapshot.counts, snapshot.exposure_s, snapshot.time_s,
                                 (row.settings for row in snapshot.segments), snapshot.acquisition,
                                 ((row.origin if row.origin is not None else snapshot.source, row.start_s, row.end_s)
                                  for row in snapshot.segments))

    def _selected_segment(self, index):
        segments = self.product()["segments"]
        if type(index) is not int or not 0 <= index < len(segments):
            raise ValueError("Select a completed measurement segment")
        segment = segments[index]
        if self.device.id not in segment["readings"]:
            raise ValueError("Measurement segment belongs to another instrument")
        return segment

    def _segment_observation(self, index):
        segment = self._selected_segment(index)
        start, end = segment["start_s"], segment["end_s"]
        return self._observation(segment["readings"][self.device.id], end - start, end,
                                 (segment["settings"],), segment["acquisition"],
                                 ((segment.get("origin"), start, end),))

    def _observation(self, counts, exposure_s, time_s, settings, acquisition, intervals):
        settings = tuple(MappingProxyType(dict(row)) for row in settings)
        keys = self.device.calibration_parameters
        conditions = tuple((key, settings[0][key]) for key in keys if key in settings[0])
        if len(conditions) != len(keys) or any(
                not all(row.get(key) == value for key, value in conditions) for row in settings[1:]):
            conditions = None
        return Observation(tuple(counts), exposure_s, time_s, settings, acquisition,
                           conditions, tuple(intervals))

    def active_calibration(self, observation=None):
        calibration = self.lab.calibrations.get(self.device.id)
        if calibration is None:
            return None
        if observation is None:
            observation = self.observation()
        return self._applicable_calibration(observation, calibration)

    @staticmethod
    def _applicable_calibration(observation, calibration):
        if calibration is not None:
            conditions = observation.conditions
            if conditions is not None and calibration.applies_to(conditions):
                return calibration
        return None

    def readout(self, first=0, last=None):
        return self._readout(self.observation(), first, last, measurement_index=self.lab.selected)

    def readout_for(self, index, first=0, last=None):
        """Analyze one nonoverlapping historical segment without changing selection."""
        return self._readout(self._segment_observation(index), first, last, measurement_index=index)

    def _measurement_origin(self, index):
        origin = getattr(self.lab.view, "measurement_origin", None)
        if origin is not None:
            return origin(index)
        return self.lab.source if self.lab.source is not None else self.session

    def bind_source(self, source):
        """Associate this lab's native timeline with its captured package ID."""
        if not isinstance(source, str) or not source:
            raise ValueError("Measurement source must be a nonempty identity")
        if self.lab.source is not None and self.lab.source != source:
            raise ValueError("The native measurement source is already bound")
        self.lab.source = source

    def readout_snapshot(self, snapshot, first=0, last=None, *, calibration=None):
        """Read a whole saved measurement with the current background or supplied calibration."""
        if calibration is not None:
            self._check_calibration(calibration)
        observation = self.observation(snapshot)
        # Without saved provenance, only this session's own cache can identify the snapshot.
        origin = None
        if (self.lab.background is not None and any(source is None for source, _, _ in observation._intervals)
                and any(snapshot is cached for cached in self.session.snapshots)):
            origin = self._measurement_origin(None)
        return self._readout(observation, first, last, calibration=calibration, fallback_origin=origin)

    def _readout(self, observation, first, last, *, measurement_index=None,
                 calibration=_UNCHANGED, fallback_origin=_UNCHANGED):
        counts, exposure = observation.counts, observation.exposure_s
        if exposure == 0:
            return None
        result = dict(counts=sum(counts), exposure_s=exposure, rate=sum(counts) / exposure)
        axis = self.device.axis
        if axis is not None:
            last = len(counts) - 1 if last is None else last
            center = roi_centroid(counts, first, last)
            result["roi_counts"] = sum(counts[first:last + 1])
            result["centroid"] = center
            if calibration is _UNCHANGED:
                calibration = self.active_calibration(observation)
            else:
                calibration = self._applicable_calibration(observation, calibration)
            result.update(quantity=axis.quantity, unit=axis.unit,
                          coordinate=calibration.coordinate(center) if calibration and center is not None else None)
        elif self.lab.background is not None:
            background = self.product()["segments"][self.lab.background]
            if fallback_origin is _UNCHANGED:
                fallback_origin = self._measurement_origin(measurement_index)
            intervals = [(origin if origin is not None else fallback_origin, start, end)
                         for origin, start, end in observation._intervals]
            reference_source = background.get("origin")
            if reference_source is None:
                reference_source = self._measurement_origin(self.lab.background)
            background_interval = background["start_s"], background["end_s"]
            same_observation = (measurement_index == self.lab.background or
                                (reference_source is not None and
                                 [(_source_namespace(source), start, end) for source, start, end in intervals]
                                 == [(_source_namespace(reference_source), *background_interval)]
                                 and observation.acquisition == background["acquisition"]
                                 and counts == tuple(background["readings"][self.device.id])))
            if same_observation:
                result["background_reference"] = True
            else:
                if reference_source is None or any(source is None for source, _, _ in intervals):
                    raise ValueError("Measurement source is unknown; independent background subtraction is unavailable")
                # A plain in-memory view has no binding from its Session to
                # a package UUID. Different labels here do not prove independence.
                if any((source is self.session) != (reference_source is self.session)
                       for source, _, _ in intervals):
                    raise ValueError("Measurement source is unlinked; independent background subtraction is unavailable")
                reference_source = _source_namespace(reference_source)
                if any(_source_namespace(source) == reference_source
                       and max(start, background_interval[0]) < min(end, background_interval[1])
                       for source, start, end in intervals):
                    raise ValueError("Measurement includes the background exposure; select a nonoverlapping sample segment")
                result["net_rate"], result["uncertainty"] = net_count_rate(
                    result["counts"], exposure, sum(background["readings"][self.device.id]),
                    background["end_s"] - background["start_s"],
                )
        return result

    def calibrate(self, channel1, value1, channel2, value2):
        return self._calibrate((channel1, value1, channel2, value2), self.observation())

    def calibrate_snapshot(self, snapshot, channel1, value1, channel2, value2):
        return self._calibrate((channel1, value1, channel2, value2), self.observation(snapshot))

    def _calibrate(self, points, observation):
        calibration = self.prepare_calibration(points, observation)
        self.lab.calibrations[self.device.id] = calibration
        return calibration

    def prepare_calibration(self, points, observation):
        """Build a calibration for an observation without applying it."""
        device = self.device
        if device.axis is None:
            raise ValueError("Calibration requires a spectrum instrument.")
        conditions = observation.conditions
        if conditions is None:
            raise ValueError("Select a spectrum with matching instrument settings before calibrating")
        return Calibration(self.session.experiment.id, device.id, device.channels,
                           *map(_form_number, points), quantity=device.axis.quantity,
                           unit=device.axis.unit, conditions=conditions.items())

    def load_calibration(self, path):
        calibration = Calibration.load(path)
        self.apply_calibration(calibration)
        self._remember_file(path, {}, {(self.current, self.device.id): calibration})

    def apply_calibration(self, calibration):
        self._apply_calibration(calibration, self.observation())

    def apply_snapshot_calibration(self, snapshot, calibration):
        self._apply_calibration(calibration, self.observation(snapshot))

    def _check_calibration(self, calibration):
        device = self.device
        if device.axis is None:
            raise ValueError("Calibration requires a spectrum instrument.")
        calibration.check(self.session.experiment.id, device.id, device.channels,
                          device.calibration_parameters, device.axis)

    def _apply_calibration(self, calibration, observation):
        self.validate_calibration(calibration, observation)
        self.lab.calibrations[self.device.id] = calibration

    def validate_calibration(self, calibration, observation):
        """Check the instrument binding and observation without applying the calibration."""
        self._check_calibration(calibration)
        if self._applicable_calibration(observation, calibration) is None:
            raise ValueError("Calibration does not match the selected spectrum's settings.")

    def save_calibration(self, path):
        calibration = self.active_calibration()
        if calibration is None:
            raise ValueError("请先为当前工况应用两点刻度。")
        calibration.save(path)
        self._remember_file(path, {}, {(self.current, self.device.id): calibration})

    def _remember_file(self, path, measurements, calibrations):
        # Record this application's explicit file operations, not external edits.
        # Atomic replacement changes one directory entry; other hard links keep their data.
        path = Path(path).resolve()
        self.saved_files[:] = [file for file in self.saved_files if file.path != path]
        self.saved_files.append(_SavedFile(path, measurements, calibrations))

    def export(self, path, *, all_segments=False):
        product = self.product()
        available = [i for i, s in enumerate(product["segments"]) if self.device.id in s["readings"]]
        if not all_segments and self.lab.selected is None:
            current = self.snapshot(cache=False)
            selected = snapshot_product(self.session.experiment, current, self.session.seed)
            indices = [i for i in available if product["segments"][i]["acquisition"] == current.acquisition]
        elif all_segments:
            indices = available
            selected = dict(product, segments=[product["segments"][i] for i in indices])
        else:
            indices = [self.lab.selected] if self.lab.selected in available else []
            selected = dict(product, segments=[product["segments"][i] for i in indices])
        save_product(path, selected, self.device.id, self.lab.calibrations.get(self.device.id))
        calibrations = {}
        if Path(path).suffix.lower() == ".json" and self.device.id in self.lab.calibrations:
            calibrations[self.current, self.device.id] = self.lab.calibrations[self.device.id]
        self._remember_file(path, {
            (self.current, i, self.device.id): product["segments"][i]["end_s"] for i in indices
        }, calibrations)

    def unsaved(self):
        saved = self.lab.saved
        return any(saved.get((i, d.id)) != s["end_s"]
                   for i, s in enumerate(self.product()["segments"])
                   for d in self.session.experiment.devices if d.id in s["readings"])
