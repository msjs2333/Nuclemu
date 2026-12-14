"""Derive the workbench's action targets from the public apparatus definition."""

from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, TypedDict

if TYPE_CHECKING:
    from .core import Experiment


class InstrumentBinding(TypedDict):
    id: str
    label: str
    devices: list[str]
    component: str | None


class SwitchBinding(TypedDict):
    id: str
    label: str
    outputs: list[str]
    component: str | None


class Bindings(TypedDict):
    instruments: list[InstrumentBinding]
    switches: list[SwitchBinding]


def _field(record, name, default=None):
    return record.get(name, default) if isinstance(record, Mapping) else getattr(record, name, default)


def _rows(record, name):
    value = _field(record, name)
    return value if isinstance(value, (tuple, list)) else ()


def _by_id(records):
    return {identity: record for record in records
            if isinstance(identity := _field(record, "id"), str) and identity}


def _members(part, singular, plural, declared):
    primary = _field(part, singular)
    members = _rows(part, plural) or ((primary,) if primary is not None else ())
    if (any(not isinstance(member, str) or member not in declared for member in members)
            or len(set(members)) != len(members) or (primary is not None and primary not in members)):
        return ()
    return members


def _instruments(devices, components):
    members_by_part = {key: _members(part, "device", "devices", devices)
                       for key, part in components.items()}
    group_owners = {}
    # Give a complete counter chassis priority over alternate views of its devices.
    for component, members in members_by_part.items():
        if (len(members) > 1 and all(_field(devices[d], "kind") == "counter" and d not in group_owners
                                     for d in members)):
            group_owners.update(dict.fromkeys(members, component))

    instruments = []
    used_devices = set()
    reserved_ids = set(components)
    standalone_ids = {f"device-{device}" for device in devices}

    def append_standalone(device, component):
        base = f"device-{device}"
        identity = base
        suffix = 2
        while identity in reserved_ids or (identity != base and identity in standalone_ids):
            identity = f"{base}-{suffix}"
            suffix += 1
        reserved_ids.add(identity)
        instruments.append(InstrumentBinding(id=identity, label=_field(devices[device], "label") or device,
                                             devices=[device], component=component))

    for component, members in members_by_part.items():
        available = [device for device in members if device not in used_devices
                     and group_owners.get(device, component) == component]
        if not available:
            continue
        if len(members) == 1 or group_owners.get(members[0]) == component:
            label = _field(components[component], "label") or component
            instruments.append(InstrumentBinding(id=component, label=label, devices=available, component=component))
        else:
            for device in available:
                append_standalone(device, component)
        used_devices.update(available)

    for device in devices:
        if device not in used_devices:
            append_standalone(device, None)
    return instruments


def _switches(outputs, components):
    members_by_part = {key: _members(part, "output", "outputs", outputs)
                       for key, part in components.items()}
    group_owners = {output: key for key, members in members_by_part.items()
                    if len(members) > 1 for output in members}
    switches = []
    used_outputs = set()
    for component, members in members_by_part.items():
        if not members or any(output in used_outputs or group_owners.get(output, component) != component
                              for output in members):
            continue
        part = components[component]
        primary = _field(part, "output") or members[0]
        switches.append(SwitchBinding(id=primary, label=_field(part, "label") or primary,
                                      outputs=list(members), component=component))
        used_outputs.update(members)
    for identity, output in outputs.items():
        if identity not in used_outputs:
            switches.append(SwitchBinding(id=identity, label=_field(output, "label") or identity,
                                          outputs=[identity], component=None))
    return switches


def derive_bindings(definition: Experiment | Mapping) -> Bindings:
    """Return ordered actions from a live experiment or a public definition.

    Old public definitions may omit optional apparatus metadata. Stored binding
    lists are derived presentation data, so the input's lists are ignored.
    """
    devices = _by_id(_rows(definition, "devices"))
    outputs = _by_id(_rows(definition, "outputs"))
    components = _by_id(_rows(definition, "components"))
    return Bindings(instruments=_instruments(devices, components), switches=_switches(outputs, components))


def switch_output_groups(definition: Experiment | Mapping) -> dict[str, tuple[str, ...]]:
    """Map each declared output ID, including aliases, to its entire switch group."""
    groups = {}
    for switch in derive_bindings(definition)["switches"]:
        outputs = tuple(switch["outputs"])
        groups.update(dict.fromkeys(outputs, outputs))
    return groups
