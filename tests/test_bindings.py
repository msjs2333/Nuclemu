"""Public apparatus bindings for built-in and external experiments."""

from dataclasses import replace
import json
import unittest

from examples.courses.split_signal import EXPERIMENT as SPLIT_SIGNAL
from nuclemu.bindings import derive_bindings, switch_output_groups
from nuclemu.catalog import describe
from nuclemu.core import Axis, Component, Connection, Device, Experiment, Session, SignalOutput
from nuclemu.exchange import capture_session, load_package, package_bytes, reopen_session


def external(*, components=(), connections=()):
    outputs = (SignalOutput("pulses", "Pulse output", response="private pulse model"),
               SignalOutput("repeat", "Independent pulses"),
               SignalOutput("bins", "Binned output", 8),
               SignalOutput("spare", "Spare output"))
    axis = Axis("energy", "keV")
    devices = (Device("a", "counter", "Counter A", input="pulses"),
               Device("b", "counter", "Counter B", input="repeat"),
               Device("c", "counter", "Counter C", input="pulses"),
               Device("left", "spectrum", "Left spectrum", 8, input="bins", axis=axis),
               Device("right", "spectrum", "Right spectrum", 8, input="bins", axis=axis),
               Device("display", "monitor", "Monitor", 8, input="bins", axis=axis))

    def model(settings, start, end, rng):
        return {output.id: tuple(range(1, output.channels + 1)) for output in outputs}

    return Experiment("external", "External lab", "", (), devices, model,
                      components=components, connections=connections, outputs=outputs)


class BindingTests(unittest.TestCase):
    def test_teacher_flow_is_private_until_a_field_is_explicitly_shared(self):
        from tempfile import TemporaryDirectory
        from nuclemu.web_session import Application

        course = replace(SPLIT_SIGNAL, particle_flow=lambda _: {"thickness_um": 40, "mode": "pulse"})
        with TemporaryDirectory() as directory:
            def open_course(definition):
                app = Application({course.id: definition}, directory, lambda: 0)
                return app.open({"experiment": course.id})

            self.assertIsNone(open_course(course)["particle_flow"])
            shared = open_course(replace(course, public_flow_fields=("mode",)))
            self.assertEqual(shared["particle_flow"], {"mode": "pulse"})
            self.assertNotIn("thickness_um", json.dumps(shared))

    def test_no_diagram_keeps_public_action_ids_and_shared_signal(self):
        entry = describe(SPLIT_SIGNAL)
        self.assertEqual(entry["bindings"], dict(
            instruments=[dict(id="device-a", label="计数器 A", devices=["a"], component="device-a"),
                         dict(id="device-b", label="计数器 B", devices=["b"], component="device-b")],
            switches=[dict(id="detector", label="探测器输出", outputs=["detector"], component="output-detector")]))
        self.assertEqual(derive_bindings(entry), entry["bindings"])
        session = Session(SPLIT_SIGNAL, seed=7)
        session.set_output("detector", True)
        session.start(1)
        session.advance(1)
        self.assertEqual(session.snapshot("a").counts, session.snapshot("b").counts)

    def test_partial_diagram_splits_mixed_and_spectrum_chassis(self):
        definition = external(components=(
            Component("device-left", "marker", "Marker"),
            Component("mixed", "custom", "Mixed rack", devices=("left", "a")),
            Component("multi-spectrum", "sampler", "Another rack", devices=("right", "display")),
            Component("manual", "control-panel", "Pulse control", device="b"),
        ), connections=(Connection("device-left", "manual", "control", "Control link"),))
        entry = describe(definition)
        instruments = entry["bindings"]["instruments"]
        self.assertEqual([(i["id"], i["devices"], i["component"]) for i in instruments], [
            ("device-left-2", ["left"], "mixed"), ("device-a", ["a"], "mixed"),
            ("device-right", ["right"], "multi-spectrum"), ("device-display", ["display"], "multi-spectrum"),
            ("manual", ["b"], "manual"), ("device-c", ["c"], None)])
        self.assertEqual(entry["connections"][0]["kind"], "control")
        self.assertEqual(derive_bindings(json.loads(json.dumps(entry))), entry["bindings"])
        self.assertNotIn("private pulse model", json.dumps(entry))

        two_spectra = replace(definition, components=(
            Component("spectra", "instrument", "Spectra", devices=("right", "left")),), connections=())
        spectra = derive_bindings(two_spectra)["instruments"][:2]
        self.assertEqual([(i["id"], i["devices"]) for i in spectra],
                         [("device-right", ["right"]), ("device-left", ["left"])])

    def test_first_complete_counter_group_beats_alternate_views(self):
        definition = external(components=(
            Component("view-a", "monitor", "Alternate A", device="a"),
            Component("first", "chassis", "First chassis", device="a", devices=("b", "a")),
            Component("second", "chassis", "Second chassis", devices=("b", "c")),
        ))
        instruments = derive_bindings(definition)["instruments"]
        self.assertEqual(instruments[:2], [
            dict(id="first", label="First chassis", devices=["b", "a"], component="first"),
            dict(id="device-c", label="Counter C", devices=["c"], component="second")])
        self.assertEqual(len({i["id"] for i in instruments}), len(instruments))
        self.assertCountEqual([device for i in instruments for device in i["devices"]],
                              [device.id for device in definition.devices])

    def test_switch_primary_group_alias_and_unbound_outputs(self):
        definition = external(components=(
            Component("alternate", "label", "Alternate view", output="repeat"),
            Component("enable", "switch", "Enable pulses", outputs=("pulses", "repeat")),
        ))
        entry = describe(definition)
        expected = dict(id="pulses", label="Enable pulses", outputs=["pulses", "repeat"], component="enable")
        self.assertEqual(entry["bindings"]["switches"], [expected,
            dict(id="bins", label="Binned output", outputs=["bins"], component=None),
            dict(id="spare", label="Spare output", outputs=["spare"], component=None)])
        self.assertEqual(switch_output_groups(definition), {
            "pulses": ("pulses", "repeat"), "repeat": ("pulses", "repeat"),
            "bins": ("bins",), "spare": ("spare",)})
        explicit_primary = replace(definition, components=(replace(definition.components[1], output="repeat"),))
        self.assertEqual(derive_bindings(explicit_primary)["switches"][0], dict(expected, id="repeat"))
        session = Session(definition)
        session.set_output("repeat", True)
        self.assertEqual(dict(session.output_enabled), {"pulses": True, "repeat": True, "bins": False, "spare": False})
        session.set_output("pulses", False)
        self.assertFalse(any(session.output_enabled.values()))
        with self.assertRaisesRegex(ValueError, "must not overlap"):
            replace(definition, components=(*definition.components,
                Component("overlap", "switch", "Overlap", outputs=("repeat", "bins"))))

    def test_generic_instrument_with_native_axis_survives_package_round_trip(self):
        definition = external()
        session = Session(definition, seed=13)
        session.set_output("bins", True)
        session.start(1, device="display")
        session.advance(1)
        observation = session.snapshot("display")
        saved = load_package(package_bytes(capture_session(session)))
        state = reopen_session(saved, definition)
        restored = state.snapshots[0]
        self.assertEqual(restored.device, "display")
        self.assertEqual(restored.axis, Axis("energy", "keV"))
        self.assertEqual(restored.counts, observation.counts)


if __name__ == "__main__":
    unittest.main()
