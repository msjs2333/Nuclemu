"""Independent interval readouts of shared detector outputs."""

from collections.abc import Mapping
from dataclasses import dataclass, field, replace
from decimal import Decimal
from math import isfinite
from types import MappingProxyType

from .axes import Axis
from .bindings import switch_output_groups
from .core import Measurement, SignalBinding, _UNCHANGED, _duration_decimal
from .responses import is_response_id, response_id


@dataclass(frozen=True)
class InstrumentState:
    device: str
    running: bool
    acquisition: int | None
    exposure_s: float
    remaining_s: float | None
    cycle: int | None
    counts: tuple[int, ...]
    readable_exposure_s: float
    count_limit: int | None
    duration_s: float | None
    window_s: float
    stop_reason: str | None
    clearing: bool
    next_window_s: float | None = None
    window_prefix_exposure_s: float = 0
    window_prefix_counts: tuple[int, ...] = ()


@dataclass(frozen=True)
class InstrumentWindow:
    device: str
    number: int
    acquisition: int
    start_exposure_s: float
    end_exposure_s: float
    counts: tuple[int, ...]
    parts: tuple[Measurement, ...]
    complete: bool
    window_s: float


@dataclass(frozen=True)
class Snapshot:
    id: int
    device: str
    acquisition: int
    time_s: float
    exposure_s: float
    counts: tuple[int, ...]
    segments: tuple[Measurement, ...]
    windows: tuple[InstrumentWindow, ...] = ()
    source: str | None = None
    window_prefix_exposure_s: float = 0
    window_prefix_counts: tuple[int, ...] = ()
    axis: Axis | None = field(kw_only=True)
    response: str = field(kw_only=True)


def _check_snapshot_binding(snapshot, device, *, response=None):
    if (not isinstance(snapshot, Snapshot) or snapshot.device != device.id
            or len(snapshot.counts) != device.channels or not snapshot.segments):
        raise ValueError("Saved measurement belongs to another instrument or has no exposure")
    if snapshot.axis != device.axis:
        raise ValueError("Saved measurement axis does not match the instrument")
    if not is_response_id(snapshot.response) or (response is not None and snapshot.response != response):
        raise ValueError("Saved measurement response does not match the instrument contract")


def _window_deadline(start: Decimal, end, length, complete) -> Decimal:
    """Carry the same cumulative decimal deadline as the acquisition clock."""
    if type(length) not in (int, float) or not isfinite(length) or length <= 0 or type(complete) is not bool:
        raise ValueError("Invalid instrument window length or exposure")
    deadline = start + Decimal(str(length))
    # A complete window reports its rounded deadline. A partial one can
    # still have time remaining even when both round to the same float.
    valid = end == float(deadline) if complete else start < Decimal(str(end)) < deadline
    if not valid:
        raise ValueError("Instrument window exposure does not match its length and completion state")
    return deadline


@dataclass(frozen=True)
class ClearRequest:
    token: int
    device: str
    acquisition: int | None
    snapshot: Snapshot | None
    was_running: bool


@dataclass(frozen=True)
class SettingChange:
    time_s: float
    exposure_s: float
    values: object


@dataclass(frozen=True)
class ConfigurationChange:
    sequence: int
    time_s: float
    kind: str
    values: object


@dataclass(frozen=True)
class TargetChange:
    time_s: float
    exposure_s: float
    duration_s: float | None
    count_limit: int | None


@dataclass(frozen=True)
class WindowChange:
    time_s: float
    exposure_s: float
    window_s: float
    effective_exposure_s: float


@dataclass(frozen=True)
class RoundInfo:
    device: str
    acquisition: int
    start_s: float
    end_s: float | None
    exposure_s: float
    status: str
    initial_settings: object
    changes: tuple[SettingChange, ...]
    duration_s: float | None
    count_limit: int | None
    window_s: float
    initial_outputs: object
    output_changes: tuple[SettingChange, ...]
    initial_duration_s: float | None = None
    initial_count_limit: int | None = None
    target_changes: tuple[TargetChange, ...] = ()
    random_stream: object = None
    loaded_exposure_s: float = 0
    loaded_source: str | None = None
    initial_window_s: float = 1
    window_changes: tuple[WindowChange, ...] = ()


@dataclass
class _Clear:
    request: ClearRequest
    reason: str | None


@dataclass
class _Gate:
    acquisition: int = 0
    opened: Decimal | None = None
    stop_at: Decimal | None = None
    exposure: Decimal = Decimal(0)
    current: bool = False
    cycle: int = 0
    duration: Decimal | None = None
    count_limit: int | None = None
    window: Decimal = Decimal(1)
    next_check: Decimal = Decimal(1)
    readable_exposure: Decimal = Decimal(0)
    counts: tuple[int, ...] = ()
    segments: list = field(default_factory=list)
    reason: str | None = None
    pending: _Clear | None = None
    started: float = 0
    ended: float | None = None
    initial_settings: object = None
    changes: list = field(default_factory=list)
    initial_outputs: object = None
    output_changes: list = field(default_factory=list)
    initial_duration: float | None = None
    initial_count_limit: int | None = None
    target_changes: list = field(default_factory=list)
    windows: list = field(default_factory=list)
    window_parts: list = field(default_factory=list)
    window_counts: tuple[int, ...] = ()
    window_start: Decimal = Decimal(0)
    pending_window: Decimal | None = None
    loaded_exposure: float = 0
    loaded_source: str | None = None
    window_prefix_exposure: float = 0
    window_prefix_counts: tuple[int, ...] = ()
    initial_window: float = 1
    window_changes: list = field(default_factory=list)


class WindowResolutionError(ValueError):
    """A statistical window cannot be represented on the physical clock."""


class SamplingLimitError(ValueError):
    """An advance reached its sampling budget before the target time."""


def _require_window_resolution(start: Decimal, end: Decimal) -> None:
    resolved = float(end)
    if not isfinite(resolved) or resolved <= float(start):
        raise WindowResolutionError("Statistical window is below the physical clock resolution or outside its range")


class InstrumentAcquisition:
    """One physical interval is sampled once, then routed to all open gates.

    The fixed one-second physical windows survive display updates. Changes to
    output switches, settings or gates close the pending interval for every
    consumer before applying the operation. There is no per-refresh sampling.
    """

    def __init__(self, session):
        self.session = session
        self._axes = {d.id: d.axis for d in session.experiment.devices}
        self._responses = {o.id: response_id(o.response) for o in session.experiment.outputs}
        self.gates = {d.id: _Gate() for d in session.experiment.devices}
        self.enabled = {o.id: False for o in session.experiment.outputs}
        consumers = {output: [] for output in self.enabled}
        for device in session.experiment.devices:
            consumers[device.input].append(device.id)
        self._signals = {}
        for output, devices in consumers.items():
            if devices:
                signal = SignalBinding(output, tuple(devices))
                self._signals.update(dict.fromkeys(devices, signal))
        self._output_groups = switch_output_groups(session.experiment)
        self.begin = session._time
        self.next_window = None
        self.snapshots = []
        self._snapshot_id = 0
        self._clear_token = 0
        self._round_history = []
        self.configuration_history = []
        for device in session.experiment.devices:
            gate = self.gates[device.id]
            gate.counts = gate.window_counts = (0,) * device.channels
            gate.window = gate.next_check = _duration_decimal(device.default_window_s)

    @property
    def running(self):
        return any(g.opened is not None for g in self.gates.values())

    @property
    def clock_running(self):
        return self.running or any(self.enabled.values())

    @property
    def output_enabled(self):
        return MappingProxyType(self.enabled)

    @property
    def active_acquisition(self):
        ids = {g.acquisition for g in self.gates.values() if g.opened is not None}
        return next(iter(ids)) if len(ids) == 1 else None

    @property
    def remaining_s(self):
        open_gates = [g for g in self.gates.values() if g.opened is not None]
        if not open_gates or any(g.stop_at is None for g in open_gates):
            return None
        return float(min(g.stop_at for g in open_gates) - self.session._time)

    def _gate(self, device):
        if device not in self.gates:
            raise ValueError(f"Unknown instrument: {device}")
        return self.gates[device]

    def state(self, device):
        g = self._gate(device)
        elapsed = self._elapsed(g)
        remaining = None if g.duration is None else float(max(Decimal(0), g.duration - elapsed))
        return InstrumentState(device, g.opened is not None,
                               g.acquisition if g.current else None, float(elapsed), remaining,
                               g.cycle if g.opened is not None else None, g.counts,
                               float(g.readable_exposure), g.count_limit,
                               None if g.duration is None else float(g.duration), float(g.window),
                               g.reason, g.pending is not None,
                               None if g.pending_window is None else float(g.pending_window),
                               g.window_prefix_exposure, g.window_prefix_counts)

    def _elapsed(self, g):
        if g.opened is not None and self.session.time_s != float(self.begin):
            return g.exposure + (self.session._time - g.opened)
        return g.readable_exposure

    @property
    def rounds(self):
        return tuple(self._round_history) + tuple(
            self._round_info(device, g) for device, g in self.gates.items() if g.current)

    def _round_info(self, device, g, *, cleared=False):
        state = self.state(device)
        return RoundInfo(device, g.acquisition, g.started, g.ended, state.exposure_s,
                         "cleared" if cleared else ("running" if state.running else g.reason or "paused"),
                         g.initial_settings, tuple(g.changes), state.duration_s, g.count_limit, float(g.window),
                         g.initial_outputs, tuple(g.output_changes), g.initial_duration,
                         g.initial_count_limit, tuple(g.target_changes), MappingProxyType(self.session.random_stream),
                         g.loaded_exposure, g.loaded_source, g.initial_window, tuple(g.window_changes))

    def configure(self, device, duration=_UNCHANGED, count_limit=_UNCHANGED, window=_UNCHANGED, *, _prepare=False):
        g = self._gate(device)
        if g.pending is not None:
            raise ValueError("Pause the instrument before changing acquisition targets")
        if duration is not _UNCHANGED and duration is not None:
            if type(duration) not in (int, float) or not isfinite(duration) or duration <= 0:
                raise ValueError("Acquisition duration must be finite and positive or None")
        if count_limit is not _UNCHANGED and count_limit is not None:
            if type(count_limit) is not int or count_limit <= 0:
                raise ValueError("Count limit must be a positive integer or None")
        if window is not _UNCHANGED:
            if type(window) not in (int, float) or not isfinite(window) or window <= 0:
                raise ValueError("Statistical window must be finite and positive")
        target = g.duration if duration is _UNCHANGED else (None if duration is None else Decimal(str(duration)))
        limit = g.count_limit if count_limit is _UNCHANGED else count_limit
        if g.opened is not None and (target != g.duration or limit != g.count_limit):
            raise ValueError("Pause the instrument before changing acquisition targets")
        if _prepare:
            return device, g, target, limit, window
        self._apply_configuration(device, g, target, limit, window)

    def _apply_configuration(self, device, g, target, limit, window):
        if window is not _UNCHANGED:
            requested = Decimal(str(window))
            previous = g.pending_window or g.window
            if requested != previous:
                elapsed = self._elapsed(g)
                in_progress = elapsed > g.window_start
                effective = g.next_check if in_progress else g.readable_exposure
                # An unused instrument stores a preset. Its physical origin
                # and clock resolution only become known when the gate opens.
                next_check = self._checked_window_end(g, effective, requested) if g.current else requested
                if requested == g.window:
                    g.pending_window = None
                elif in_progress:
                    g.pending_window = requested
                else:
                    g.window, g.pending_window = requested, None
                    g.next_check = next_check
                if g.current:
                    g.window_changes.append(WindowChange(self.session.time_s, float(elapsed), float(requested), float(effective)))
        if target != g.duration or limit != g.count_limit:
            g.duration, g.count_limit = target, limit
            if g.current:
                self._note_targets(g)

    def _checked_window_end(self, g, effective, window):
        opened = g.opened if g.opened is not None else self.session._time
        end = effective + window
        _require_window_resolution(opened + (effective - g.exposure),
                                   opened + (end - g.exposure))
        return end

    def _note_targets(self, g):
        g.target_changes.append(TargetChange(self.session.time_s, float(g.exposure),
                                             None if g.duration is None else float(g.duration), g.count_limit))

    def note_settings(self, values):
        values = self._configuration_change("settings", values)
        for device, g in self.gates.items():
            if g.current:
                g.changes.append(SettingChange(self.session.time_s, self.state(device).exposure_s,
                                               values))

    def _configuration_change(self, kind, values):
        immutable = MappingProxyType(dict(values))
        self.configuration_history.append(ConfigurationChange(len(self.configuration_history) + 1,
                                                               self.session.time_s, kind, immutable))
        return immutable

    def _activate_clock(self):
        if self.next_window is None:
            self.next_window = self.session._future_time(1)
            self.begin = self.session._time

    def _idle(self):
        if not self.clock_running:
            self.next_window = None

    def set_output(self, output, enabled):
        if output not in self.enabled:
            raise ValueError(f"Unknown detector output: {output}")
        if type(enabled) is not bool:
            raise ValueError("Detector output switch must be boolean")
        changes = {key: enabled for key in self._output_groups[output]
                   if enabled != self.enabled[key]}
        if not changes:
            return
        # Check clock resolution before committing the new switch position.
        if enabled and not self.clock_running:
            self.session._future_time(1)
        self.flush()
        self.enabled.update(changes)
        change = self._configuration_change("output", changes)
        for device, g in self.gates.items():
            if g.current:
                g.output_changes.append(SettingChange(self.session.time_s, self.state(device).exposure_s,
                                                      change))
        if enabled:
            self._activate_clock()
        self._idle()

    def _group(self, devices):
        if isinstance(devices, str):
            raise ValueError("Instrument group must contain distinct device ids")
        ids = tuple(devices)
        if not ids or len(set(ids)) != len(ids):
            raise ValueError("Instrument group must contain distinct device ids")
        return [self._gate(device) for device in ids]

    def start_group(self, devices):
        self.start(None, None, _devices=self._group(devices))

    def configure_group(self, devices, duration, count_limit):
        ids = tuple(devices) if not isinstance(devices, str) else devices
        self._group(ids)
        prepared = [self.configure(device, duration, count_limit, _prepare=True) for device in ids]
        for values in prepared:
            self._apply_configuration(*values)

    def stop_group(self, devices):
        self.stop(None, _devices=self._group(devices))

    def group_state(self, devices):
        """Read executable group actions without sampling or changing gates."""
        gates = self._group(devices)
        try:
            can_start = bool(self._prepare_start(gates))
        except ValueError:
            can_start = False
        return dict(can_start=can_start,
                    can_stop=not any(g.pending is not None for g in gates)
                    and any(g.opened is not None for g in gates))

    def _prepare_start(self, gates, duration=None, count_limit=None, window=None):
        """Validate the complete operation before any clock or gate mutation."""
        if any(g.pending is not None for g in gates):
            raise ValueError("Finish the instrument clear request before starting")
        if duration is not None:
            if (isinstance(duration, bool) or not isinstance(duration, (int, float))
                    or not isfinite(duration) or duration <= 0):
                raise ValueError("Gate duration must be finite and positive")
            if any(g.opened is not None for g in gates):
                raise ValueError("Stop the current gate before starting a timed gate")
            self.session._future_time(duration)
        if count_limit is not None and (type(count_limit) is not int or count_limit <= 0):
            raise ValueError("Count limit must be a positive integer")
        if window is not None and (type(window) not in (int, float) or not isfinite(window) or window <= 0):
            raise ValueError("Statistical window must be finite and positive")
        if any(g.opened is not None for g in gates) and (count_limit is not None or window is not None):
            raise ValueError("Pause the instrument before changing acquisition limits")
        gates = [g for g in gates if g.opened is None]
        if not gates:
            return gates
        for g in gates:
            target = Decimal(str(duration)) if duration is not None else g.duration
            if g.current and ((target is not None and g.exposure >= target)
                              or (g.reason == "count_limit" and g.count_limit is not None
                                  and (count_limit if count_limit is not None else g.count_limit) <= sum(g.counts))):
                raise ValueError("Acquisition limit reached; change its target or clear before starting")
            if window is not None and g.current and Decimal(str(window)) != g.window:
                raise ValueError("Clear the instrument before changing its statistical window")
            check_after = (g.next_check - g.exposure if g.current else
                           Decimal(str(window)) if window is not None else g.window)
            self.session._future_time(check_after)
            if g.pending_window is not None:
                self._checked_window_end(g, g.next_check, g.pending_window)
            if target is not None:
                self.session._future_time(target - g.exposure)
        self.session._future_time(1)
        return gates

    def start(self, device, duration, count_limit=None, window=None, *, _devices=None):
        gates = _devices if _devices is not None else (list(self.gates.values()) if device is None else [self._gate(device)])
        gates = self._prepare_start(gates, duration, count_limit, window)
        if not gates:
            return
        self.flush()
        self._activate_clock()
        for g in gates:
            fresh = not g.current
            if not g.current:
                g.acquisition += 1
                g.current = True
                g.window = Decimal(str(window)) if window is not None else g.window
                g.next_check = g.window
                g.started = self.session.time_s
                g.initial_window = float(g.window)
                g.initial_settings = MappingProxyType(dict(self.session.settings))
                g.initial_outputs = MappingProxyType(dict(self.enabled))
            g.cycle += 1
            if duration is not None:
                g.duration = Decimal(str(duration))
            if count_limit is not None:
                g.count_limit = count_limit
            if fresh:
                g.initial_duration = None if g.duration is None else float(g.duration)
                g.initial_count_limit = g.count_limit
            elif duration is not None or count_limit is not None:
                self._note_targets(g)
            g.opened = self.session._time
            g.stop_at = None if g.duration is None else g.opened + (g.duration - g.exposure)
            g.reason = None
            g.ended = None

    def stop(self, device, *, _devices=None):
        gates = _devices if _devices is not None else (list(self.gates.values()) if device is None else [self._gate(device)])
        if any(g.pending is not None for g in gates):
            raise ValueError("Finish the instrument clear request before stopping")
        if not any(g.opened is not None for g in gates):
            return
        self.flush()
        for g in gates:
            self._close(g, "manual")
        self._idle()

    def _close(self, g, reason):
        if g.opened is not None:
            g.exposure = g.readable_exposure
            g.opened = g.stop_at = None
            g.reason = reason
            g.ended = self.session.time_s

    def flush(self):
        if self.clock_running:
            self._sample(self.session._time)

    def _sample_deadlines(self):
        open_gates = [(device, g, g.opened + (g.next_check - g.exposure))
                      for device, g in self.gates.items() if g.opened is not None]
        deadlines = [self.next_window]
        deadlines.extend(window_at for _, _, window_at in open_gates)
        deadlines.extend(g.stop_at for _, g, _ in open_gates if g.stop_at is not None)
        return open_gates, deadlines

    def will_sample(self, target):
        return self.clock_running and float(min(self._sample_deadlines()[1])) <= float(target)

    def advance(self, target, *, max_samples=None):
        target_time = float(target)
        while self.clock_running:
            open_gates, deadlines = self._sample_deadlines()
            instant = float(min(deadlines))
            if instant > target_time:
                self.session._time = target
                return
            if max_samples is not None:
                if max_samples == 0:
                    raise SamplingLimitError("Sampling limit reached before the requested time")
                max_samples -= 1
            due_windows = {device for device, _, window_at in open_gates if float(window_at) == instant}
            for device, g, window_at in open_gates:
                if device in due_windows:
                    # A resumed partial window starts its remaining exposure
                    # at the latest opening of this gate.
                    start = g.opened + (max(g.window_start, g.exposure) - g.exposure)
                    _require_window_resolution(start, window_at)
            # All deadlines in this binary64 instant share one model sample.
            # The clock finishes at the requested Decimal target if it is
            # still in use, so subsequent elapsed durations do not drift.
            boundary = max(deadline for deadline in deadlines if float(deadline) == instant)
            self._sample(boundary)
            self.session._time = boundary
            for device, g, _ in open_gates:
                timed_out = g.stop_at is not None and float(g.stop_at) == instant
                full_window = device in due_windows
                if full_window:
                    g.readable_exposure = g.next_check
                    g.windows.append(self._window(device, g, True))
                    g.window_parts = []
                    g.window_counts = (0,) * len(g.counts)
                    g.window_start = g.readable_exposure
                    if g.pending_window is not None:
                        g.window, g.pending_window = g.pending_window, None
                    g.next_check += g.window
                elif timed_out:
                    g.readable_exposure = g.duration
                if timed_out:
                    self._close(g, "time_limit")
                elif full_window and g.count_limit is not None and sum(g.counts) >= g.count_limit:
                    self._close(g, "count_limit")
            if float(self.next_window) == instant:
                self.next_window += 1
            self._idle()

    def _sample(self, boundary):
        s = self.session
        start, end = float(self.begin), float(boundary)
        if end == start:
            return
        if not isfinite(end) or end < start:
            raise ValueError("Exposure is below the physical clock resolution or outside its range")
        settings = MappingProxyType(s._settings.copy())
        rng_state = s._rng.getstate()
        try:
            definitions = s.experiment.outputs
            if any(self.enabled.values()):
                readings = s._measure(settings, start, end)
                if not isinstance(readings, Mapping):
                    raise ValueError("output must be a mapping of declared output ids")
                if readings.keys() != self.enabled.keys():
                    raise ValueError("output must match declared output ids")
                result = {}
                for output in definitions:
                    values = tuple(readings[output.id])
                    if len(values) != output.channels or any(type(v) is not int or v < 0 for v in values):
                        raise ValueError(f"{output.id}: expected {output.channels} nonnegative integer counts")
                    result[output.id] = values
            else:
                result = {}
            for output in definitions:
                if not self.enabled[output.id]:
                    result[output.id] = (0,) * output.channels
            rows = [Measurement(start, end, settings,
                                MappingProxyType({d.id: result[d.input]}),
                                self.gates[d.id].acquisition, signal=self._signals[d.id])
                    for d in s.experiment.devices if self.gates[d.id].opened is not None]
        except Exception as error:
            s._rng.setstate(rng_state)
            raise ValueError(f"{s.experiment.id}: sampling [{start}, {end}) failed: {error}") from error
        s.records.extend(rows)
        for row in rows:
            device, = row.readings
            g = self.gates[device]
            values = row.readings[device]
            g.counts = tuple(a + b for a, b in zip(g.counts, values))
            g.window_counts = tuple(a + b for a, b in zip(g.window_counts, values))
            g.window_parts.append(row)
            g.readable_exposure = g.exposure + (boundary - g.opened)
            if (g.segments and g.segments[-1].end_s == start
                    and g.segments[-1].origin == row.origin
                    and g.segments[-1].signal == row.signal
                    and g.segments[-1].settings == settings):
                old = g.segments[-1]
                merged = tuple(a + b for a, b in zip(old.readings[device], values))
                g.segments[-1] = Measurement(old.start_s, end, old.settings,
                                             MappingProxyType({device: merged}), g.acquisition, old.origin, old.signal)
            else:
                g.segments.append(row)
        self.begin = boundary

    def _window(self, device, g, complete):
        return InstrumentWindow(device, len(g.windows) + 1, g.acquisition,
                                float(g.window_start), float(g.readable_exposure),
                                g.window_counts, tuple(g.window_parts), complete, float(g.window))

    def instrument_windows(self, device):
        g = self._gate(device)
        return tuple(g.windows) + ((self._window(device, g, False),) if g.window_parts else ())

    def load_measurement(self, device, snapshot, *, overwrite=False):
        self.load_measurements((device,), (snapshot,), overwrite=overwrite)

    def load_measurements(self, devices, snapshots, *, overwrite=False):
        ids = tuple(devices) if not isinstance(devices, str) else devices
        gates = self._group(ids)
        snapshots = tuple(snapshots)
        if type(overwrite) is not bool:
            raise ValueError("Measurement overwrite confirmation must be boolean")
        if (any(not isinstance(s, Snapshot) for s in snapshots)
                or len({s.device for s in snapshots}) != len(snapshots)
                or any(s.device not in ids for s in snapshots)):
            raise ValueError("Saved measurements must belong to distinct instrument members")
        for device, g in zip(ids, gates):
            if g.pending is not None:
                raise ValueError("Finish the instrument clear request before loading")
            if g.current and self.state(device).exposure_s > 0 and not overwrite:
                raise ValueError("Loading will overwrite current measurement data; confirmation required")
        prepared = {s.device: self._prepare_measurement(s.device, s) for s in snapshots}
        prepared.update((device, self._empty_gate(g)) for device, g in zip(ids, gates) if device not in prepared)
        # Nothing destructive happens until every member, including empty sides,
        # is prepared. Other instruments settle once and keep their own gates.
        self.flush()
        for device, g in zip(ids, gates):
            if g.current:
                self._close(g, "replaced")
                self._round_history.append(self._round_info(device, g))
        self.gates.update(prepared)
        self._idle()

    def _prepare_measurement(self, device, snapshot):
        g = self._gate(device)
        if not isinstance(snapshot, Snapshot) or snapshot.device != device or not snapshot.segments:
            raise ValueError("Saved measurement belongs to another instrument or has no exposure")
        from .restoration import load_history
        source = replace(snapshot, id=max(1, snapshot.id))
        metadata = RoundInfo(device, source.acquisition, 0, None,
                             source.exposure_s, "loaded", source.segments[0].settings, (),
                             None, None, float(g.window), {}, (),
                             loaded_exposure_s=source.exposure_s, loaded_source=source.source or "load-validation")
        _, validated, _ = load_history(self.session.experiment, source.time_s, (metadata,), (source,), ())
        source = validated[0]
        receiver_window = g.pending_window or g.window
        acquisition = g.acquisition + 1
        from uuid import uuid4
        origin = source.source or str(uuid4())
        rows = [replace(row, acquisition=acquisition, origin=row.origin or origin) for row in source.segments]
        windows = [replace(w, acquisition=acquisition,
                           parts=tuple(replace(p, acquisition=acquisition, origin=p.origin or origin) for p in w.parts)) for w in source.windows]
        loaded = _Gate(acquisition=acquisition, cycle=g.cycle, current=True,
                       exposure=Decimal(str(source.exposure_s)), readable_exposure=Decimal(str(source.exposure_s)),
                       duration=g.duration, count_limit=g.count_limit, window=receiver_window,
                       counts=source.counts, segments=rows, started=self.session.time_s,
                       loaded_exposure=source.exposure_s, loaded_source=origin,
                       initial_settings=MappingProxyType(dict(self.session.settings)), initial_outputs=MappingProxyType(dict(self.enabled)),
                       reason="loaded", ended=self.session.time_s,
                       initial_duration=None if g.duration is None else float(g.duration),
                       initial_count_limit=g.count_limit, window_counts=(0,) * len(source.counts))
        loaded.initial_window = float(receiver_window)
        loaded.window_prefix_exposure = source.window_prefix_exposure_s if source.windows else source.exposure_s
        loaded.window_prefix_counts = source.window_prefix_counts if source.windows else source.counts
        partial = windows.pop() if windows and not windows[-1].complete else None
        # Only the prefix and nominal lengths are clock inputs. Individual
        # exposure endpoints have already been rounded for display and storage.
        loaded.window_start = sum((Decimal(str(w.window_s)) for w in windows),
                                  Decimal(str(loaded.window_prefix_exposure)))
        if partial:
            loaded.window_parts = list(partial.parts)
            loaded.window_counts = partial.counts
            loaded.window = Decimal(str(partial.window_s))
            loaded.pending_window = receiver_window if receiver_window != loaded.window else None
        else:
            loaded.exposure = loaded.readable_exposure = loaded.window_start
        loaded.next_check = loaded.window_start + loaded.window
        loaded.windows = windows
        return loaded

    @staticmethod
    def _empty_gate(g):
        return _Gate(acquisition=g.acquisition, cycle=g.cycle,
                     duration=g.duration, count_limit=g.count_limit,
                     window=g.pending_window or g.window, next_check=g.pending_window or g.window,
                     counts=(0,) * len(g.counts), window_counts=(0,) * len(g.counts))

    def snapshot(self, device, *, cache=True, writer=None):
        g = self._gate(device)
        if not g.current or g.readable_exposure == 0:
            raise ValueError("There is no readable exposure for this instrument")
        item = Snapshot(self._snapshot_id + 1 if cache else 0, device, g.acquisition,
                        self.session.time_s, float(g.readable_exposure), g.counts, tuple(g.segments),
                        self.instrument_windows(device), None,
                        g.window_prefix_exposure, g.window_prefix_counts,
                        axis=self._axes[device], response=self._responses[self._signals[device].input])
        if cache:
            if writer is not None:
                writer(item)
            self._snapshot_id += 1
            self.snapshots.append(item)
        return item

    def snapshot_group(self, devices, *, cache=True, writer=None):
        ids = tuple(devices) if not isinstance(devices, str) else devices
        gates = self._group(ids)
        items = tuple(self.snapshot(device, cache=False) for device, g in zip(ids, gates)
                      if g.current and g.readable_exposure)
        if not items:
            raise ValueError("There is no readable exposure for this instrument")
        if cache:
            items = self._cache_group(items, writer)
        return items

    def cache_snapshots(self, devices, snapshots, *, writer=None):
        ids = tuple(devices) if not isinstance(devices, str) else devices
        self._group(ids)
        items = tuple(snapshots)
        if (not items or any(not isinstance(item, Snapshot) for item in items)
                or len({item.device for item in items}) != len(items)
                or any(item.device not in ids for item in items)):
            raise ValueError("Captured observations must belong to distinct instrument members")
        # Validate the captured data at this publication boundary, including old
        # rounds. Reading and publication never flush or sample the live gates.
        from .restoration import load_history
        keys = {(item.device, item.acquisition) for item in items}
        rounds = tuple(r for r in self.rounds if (r.device, r.acquisition) in keys)
        _, checked, _ = load_history(self.session.experiment, self.session.time_s, rounds,
            tuple(replace(item, id=index) for index, item in enumerate(items, 1)), ())
        return self._cache_group(checked, writer)

    def _cache_group(self, items, writer):
        items = tuple(replace(item, id=self._snapshot_id + index) for index, item in enumerate(items, 1))
        if writer is not None:
            writer(items)
        self.snapshots.extend(items)
        self._snapshot_id += len(items)
        return items

    def begin_clear_group(self, devices):
        ids = tuple(devices) if not isinstance(devices, str) else devices
        gates = self._group(ids)
        if any(g.pending is not None for g in gates):
            raise ValueError("Finish the instrument clear request before clearing")
        prior = [(g.opened is not None, g.reason) for g in gates]
        self.stop_group(ids)
        requests = []
        for device, g, (was_running, reason) in zip(ids, gates, prior):
            self._clear_token += 1
            item = self.snapshot(device, cache=False) if g.readable_exposure else None
            request = ClearRequest(self._clear_token, device, g.acquisition if g.current else None, item, was_running)
            g.pending = _Clear(request, reason)
            g.reason = "clearing"
            requests.append(request)
        return tuple(requests)

    def finish_clear_group(self, devices, tokens, choice, *, writer=None):
        ids = tuple(devices) if not isinstance(devices, str) else devices
        gates = self._group(ids)
        if (not isinstance(tokens, Mapping) or set(tokens) != set(ids)
                or any(type(tokens[d]) is not int or g.pending is None
                       or g.pending.request.token != tokens[d] for d, g in zip(ids, gates))):
            raise ValueError("Instrument clear request has expired")
        if choice not in ("save", "discard", "cancel"):
            raise ValueError("Clear choice must be save, discard or cancel")
        def restore():
            self.flush()
            for g in gates:
                self._restore(g, g.pending, flush=False)
        if choice == "cancel":
            restore()
            return ()
        saved = ()
        try:
            items = tuple(g.pending.request.snapshot for g in gates if g.pending.request.snapshot is not None)
            if choice == "save" and items:
                saved = self._cache_group(items, writer)
        except Exception:
            restore()
            raise
        for device, g in zip(ids, gates):
            if g.current:
                self._round_history.append(self._round_info(device, g, cleared=True))
            self.gates[device] = self._empty_gate(g)
        self._idle()
        return saved

    def begin_clear(self, device):
        g = self._gate(device)
        if g.pending is not None:
            return g.pending.request
        was_running = g.opened is not None
        reason = g.reason
        if was_running:
            self.stop(device)
        self._clear_token += 1
        item = self.snapshot(device, cache=False) if g.readable_exposure else None
        request = ClearRequest(self._clear_token, device,
                               g.acquisition if g.current else None, item, was_running)
        g.pending = _Clear(request, reason)
        g.reason = "clearing"
        return request

    def finish_clear(self, device, token, choice, writer=None):
        g = self._gate(device)
        if type(token) is not int or g.pending is None or g.pending.request.token != token:
            raise ValueError("Instrument clear request has expired")
        if choice not in ("save", "discard", "cancel"):
            raise ValueError("Clear choice must be save, discard or cancel")
        pending = g.pending
        if choice == "cancel":
            self._restore(g, pending)
            return None
        saved = None
        try:
            if choice == "save" and pending.request.snapshot is not None:
                saved = replace(pending.request.snapshot, id=self._snapshot_id + 1)
                if writer is not None:
                    writer(saved)
                self.snapshots.append(saved)
                self._snapshot_id += 1
        except Exception:
            self._restore(g, pending)
            raise
        # Old records and explicitly cached snapshots remain available. Only
        # this instrument's current round is discarded.
        if g.current:
            self._round_history.append(self._round_info(device, g, cleared=True))
        self.gates[device] = _Gate(acquisition=g.acquisition, cycle=g.cycle,
                                  duration=g.duration, count_limit=g.count_limit,
                                  window=g.pending_window or g.window, next_check=g.pending_window or g.window,
                                  counts=(0,) * len(g.counts), window_counts=(0,) * len(g.counts))
        self._idle()
        return saved

    def _restore(self, g, pending, *, flush=True):
        # Finish input belonging only to the other active gates before this
        # gate reopens, including a partial physical window during confirmation.
        if flush:
            self.flush()
        g.pending = None
        g.reason = pending.reason
        if pending.request.was_running:
            self._activate_clock()
            # Resume the held round, preserving its unexpired exposure target.
            g.opened = self.session._time
            g.stop_at = None if g.duration is None else g.opened + (g.duration - g.exposure)
            g.reason = None
            g.ended = None

    def clear(self, device=None):
        ids = tuple(self.gates) if device is None else (device,)
        for key in ids:
            request = self.begin_clear(key)
            self.finish_clear(key, request.token, "discard")
