"""Window files and fixed measured prefixes survive independent live sessions."""

from copy import deepcopy
import csv
from dataclasses import replace
from decimal import Decimal
from io import StringIO
import json
from math import nextafter
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

import pytest

from examples.beta_window_rows import acquire
from nuclemu.core import Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.exchange import (capture_session, decode_measurement, export_item, load_item,
    load_package, package_bytes, reopen_session, validate_document)
from nuclemu.experiments.beta import EXPERIMENT
from nuclemu.experiments.counting import EXPERIMENT as COUNTING
from nuclemu.workbench import Workbench


def course():
    return Experiment("window-test", "Window test", "Fixed input",
        (Parameter("foil", "Foil", "", 0, 0, 1, integer=True),),
        tuple(Device(d, "counter", d, 1, input="detector") for d in ("a", "b")),
        lambda settings, start, end, rng: {"detector": (round(10*(end-start)),)},
        outputs=(SignalOutput("detector", "Detector", 1),))


class WindowExchangeTests(unittest.TestCase):
    def test_true_cli_hot_change_matches_public_acquisition_and_files(self):
        reference = capture_session(acquire())
        for speed, tick in ((1, .25), (2, .125), (8, .05)):
            work = Workbench(seed=42)
            work.switch("beta")
            work.configure({"source_present": 1, "foil_count": 0, "foil_spec_um": 100})
            work.set_output("beta_detector", True)
            work.set_speed(speed)
            work.start(5, device="counter", window_s=1)
            work.start(5, device="counter_b", window_s=5)
            for half in range(2):
                for _ in range(round(2.5/tick)):
                    work.advance(tick/speed)
                    work.product()
                if not half:
                    work.configure({"foil_count": 4})
            work.snapshot(device="counter")
            work.snapshot(device="counter_b")
            self.assertEqual([i["document"] for i in capture_session(work.session)["items"]],
                             [i["document"] for i in reference["items"]])
        with TemporaryDirectory() as directory:
            path = Path(directory) / "cli.nuclemu"
            result = subprocess.run([sys.executable, "-m", "nuclemu", "run", "beta",
                "--seed", "42", "--set", "source_present=1", "--set", "foil_spec_um=100",
                "--enable-output", "beta_detector", "--window", "counter=1",
                "--window", "counter_b=5", "--duration", "5", "--change", "2.5,foil_count=4",
                "--package", str(path)], capture_output=True, text=True)
            self.assertEqual(result.returncode, 0, result.stderr)
            actual = load_package(path)
            inspection = subprocess.run([sys.executable, "-m", "nuclemu", "files", "inspect", str(path)],
                capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(inspection.returncode, 0, inspection.stderr)
            self.assertEqual([i["id"] for i in json.loads(inspection.stdout)["items"]],
                             [i["id"] for i in actual["items"]])
            for item, expected in zip(actual["items"], reference["items"]):
                self.assertEqual(item["document"], expected["document"])
                device = item["document"]["snapshot"]["device"]
                for fmt in ("json", "csv"):
                    exported = Path(directory) / f"{device}.{fmt}"
                    result = subprocess.run([sys.executable, "-m", "nuclemu", "files", "export", str(path),
                        "--item", item["id"], "--output", str(exported)], capture_output=True, text=True)
                    self.assertEqual(result.returncode, 0, result.stderr)
                    data = exported.read_bytes()
                    self.assertEqual(load_item(data)["items"], actual["items"])
                    decoded = decode_measurement(data, EXPERIMENT, device, item['id'])
                    self.assertEqual(len(decoded.snapshot.windows), 5 if device == "counter" else 1)
                    if fmt == "csv":
                        rows = list(csv.DictReader(StringIO(data.decode().split("\n", 1)[1])))
                        self.assertEqual(sum(row['device'] == device for row in rows), len(decoded.snapshot.windows))
            with self.assertRaisesRegex(ValueError, "explicitly"):
                decode_measurement(actual, EXPERIMENT, "counter")
            altered = deepcopy(actual)
            altered["items"][0]["document"]["windows"][2]["parts"][0]["settings"]["foil_count"] = 1
            with self.assertRaisesRegex(ValueError, "conditions"):
                package_bytes(altered)

    def test_source_100_to_103_load_at_zero_continue_and_reopen(self):
        experiment = course()
        source = Session(experiment)
        source.set_output("detector", True)
        source.start(100, device="a")
        source.advance(100)
        source.clear(device="a")
        source.start(3, device="a", window_s=1)
        source.advance(3)
        source.snapshot("a")
        original = capture_session(source)
        original_contents = load_package(package_bytes(original))
        item_id = original["items"][0]["id"]
        for fmt in ("json", "csv"):
            with self.subTest(format=fmt):
                data = export_item(original, item_id, fmt)
                decoded = decode_measurement(data, experiment, "a")
                target = Session(experiment)
                target.configure({"foil": 1})
                target.set_output("detector", True)
                target.start(device="b")
                b = target.instrument("b")
                target.load_measurement("a", decoded.snapshot)
                self.assertEqual(target.time_s, 0)
                self.assertEqual(target.instrument("b"), b)
                self.assertEqual(target.instrument("a").readable_exposure_s, 3)
                target.start(device="a")
                target.advance(1)
                saved = target.snapshot("a")
                self.assertEqual((saved.exposure_s, saved.counts, len(saved.windows)), (4, (40,), 4))
                self.assertEqual(target.instrument("b").readable_exposure_s, 1)
                self.assertEqual([(p.start_s, p.end_s) for w in saved.windows[:3] for p in w.parts],
                                 [(100, 101), (101, 102), (102, 103)])
                self.assertEqual(saved.windows[-1].parts[0].settings["foil"], 1)
                self.assertEqual(saved.windows[0].parts[0].settings["foil"], 0)
                doc = load_package(package_bytes(capture_session(target)))
                reopened = reopen_session(doc, experiment)
                self.assertEqual(reopened.snapshots[0], saved)
                for output in ("json", "csv"):
                    bundle = load_item(export_item(doc, doc["items"][0]["id"], output))
                    self.assertEqual(bundle["items"][0]["document"], doc["items"][0]["document"])
                self.assertEqual(load_package(package_bytes(original)), original_contents)
                with self.assertRaises(TypeError):
                    decoded.snapshot.segments[0].settings["foil"] = 1

    def test_aggregate_keeps_unknown_prefix_without_inventing_windows(self):
        experiment = course()
        source = Session(experiment)
        source.set_output("detector", True)
        source.start(3, device="a")
        source.advance(3)
        source.snapshot("a")
        aggregate = capture_session(source)
        del aggregate["items"][0]["document"]["windows"]
        decoded = decode_measurement(aggregate, experiment, "a")
        target = Session(experiment)
        target.set_output("detector", True)
        target.load_measurement("a", decoded.snapshot)
        target.snapshot("a")
        prefix_doc = capture_session(target)
        for fmt in ("json", "csv"):
            bundle = load_item(export_item(prefix_doc, prefix_doc["items"][0]["id"], fmt))
            self.assertEqual(bundle["items"][0]["document"], prefix_doc["items"][0]["document"])
        target.start(device="a")
        target.advance(1)
        target.snapshot("a")
        doc = load_package(package_bytes(capture_session(target)))
        product = doc["items"][-1]["document"]
        self.assertEqual(product["window_prefix"], {"exposure_s": 3, "counts": [30]})
        self.assertEqual(len(product["windows"]), 1)
        self.assertEqual(product["windows"][0]["start_exposure_s"], 3)
        for fmt in ("json", "csv"):
            bundle = load_item(export_item(doc, doc["items"][-1]["id"], fmt))
            self.assertEqual(bundle["items"][0]["document"], product)
        self.assertEqual(reopen_session(doc, experiment).snapshots[0].window_prefix_exposure_s, 3)

    def test_pending_window_preset_and_partial_nominal_window_roundtrip(self):
        experiment = course()
        source = Session(experiment)
        source.set_output("detector", True)
        source.start(device="a", window_s=5)
        source.advance(2.5)
        source.configure_acquisition("a", window_s=2)
        source.advance(.5)
        saved = source.snapshot("a")
        self.assertEqual((saved.windows[0].complete, saved.windows[0].window_s), (False, 5))
        doc = load_package(package_bytes(capture_session(source)))
        reopened = reopen_session(doc, experiment)
        self.assertEqual(reopened.instrument("a").window_s, 2)
        self.assertEqual(reopened.rounds[0].window_changes[0].effective_exposure_s, 5)
        for fmt in ("json", "csv"):
            decoded = decode_measurement(export_item(doc, doc["items"][0]["id"], fmt), experiment, "a")
            target = Session(experiment)
            target.set_output("detector", True)
            target.load_measurement("a", decoded.snapshot)
            target.start(device="a")
            target.advance(2)
            completed = target.snapshot("a")
            self.assertEqual(len(completed.windows), 1)
            self.assertEqual((completed.windows[0].complete, completed.windows[0].counts,
                              completed.windows[0].end_exposure_s), (True, (50,), 5))


def rcs_b_partial():
    device = COUNTING.devices[1]
    source = Session(COUNTING, seed=187)
    source.set("source_present", 1)
    source.set_output(device.input, True)
    source.start(3, device=device.id, window_s=5)
    source.advance(3)
    return device, source, source.snapshot(device.id)


@pytest.mark.parametrize("overrides", [{"window_s": None}, {"complete": True},
                                       {"window_s": 3}, {"window_s": 2}])
def test_rcs_b_rejects_contradictory_windows_in_archive_and_direct_history(overrides):
    device, source, saved = rcs_b_partial()
    document = capture_session(source)
    document["items"][0]["document"]["windows"][0].update(overrides)
    with pytest.raises(ValueError, match="window"):
        validate_document(document)
    if overrides == {"window_s": None}:
        del document["items"][0]["document"]["windows"][0]["window_s"]
        with pytest.raises(ValueError, match="window"):
            validate_document(document)
    damaged = replace(saved, windows=(replace(saved.windows[0], **overrides),))
    receiver = Session(COUNTING)
    receiver.configure_acquisition(device.id, window_s=2)
    before = receiver.instrument(device.id), receiver.random_stream
    with pytest.raises(ValueError, match="window"):
        receiver.load_measurement(device.id, damaged)
    assert (receiver.instrument(device.id), receiver.random_stream) == before
    with pytest.raises(ValueError, match="window"):
        Session.reopen(COUNTING, seed=source.seed, settings=source.settings, time_s=source.time_s,
                       rounds=source.rounds, snapshots=(damaged,), random_stream=source.random_stream)


@pytest.mark.parametrize("fmt", ["json", "csv"])
def test_rcs_b_continues_three_of_five_seconds_before_receiver_two_second_preset(fmt):
    device, source, saved = rcs_b_partial()
    document = load_package(package_bytes(capture_session(source)))
    raw = export_item(document, document["items"][0]["id"], fmt)
    record = decode_measurement(raw, COUNTING, device.id).snapshot
    receiver = Session(COUNTING, seed=39)
    receiver.configure_acquisition(device.id, window_s=2)
    receiver.set("source_present", 1)
    receiver.set_output(device.input, True)
    receiver.load_measurement(device.id, record)
    assert receiver.instrument(device.id).next_window_s == 2
    receiver.start(device=device.id)
    receiver.advance(4)
    continued = receiver.snapshot(device.id)
    assert [(w.start_exposure_s, w.end_exposure_s, w.window_s, w.complete) for w in continued.windows] == [
        (0, 5, 5, True), (5, 7, 2, True),
    ]
    first_part = continued.windows[0].parts[0]
    assert (first_part.start_s, first_part.end_s, first_part.readings[device.id]) == (0, 1, saved.windows[0].parts[0].readings[device.id])
    assert sum(part.readings[device.id][0] for part in continued.windows[0].parts if part.origin) == saved.counts[0]
    final = load_package(package_bytes(capture_session(receiver)))
    assert reopen_session(final, COUNTING).snapshots == (continued,)


@pytest.mark.parametrize("complete", [True, False])
def test_decimal_windows_round_trip_at_binary64_cutoffs(complete):
    experiment = course()
    source = Session(experiment)
    source.set_output("detector", True)
    source.start(device="a", window_s=0.1)
    source.advance(0.3 if complete else nextafter(0.3, 0))
    source.stop(device="a")
    saved = source.snapshot("a")
    assert saved.windows[-1].complete is complete
    document = load_package(package_bytes(capture_session(source)))
    loaded = decode_measurement(document, experiment, "a").snapshot
    assert loaded.windows == saved.windows
    Session(experiment).load_measurement("a", loaded)
    if complete:
        document["items"][0]["document"]["windows"][-1]["complete"] = False
        with pytest.raises(ValueError, match="completion"):
            validate_document(document)


def test_partial_window_retains_accumulated_deadline_across_cli_and_reload(tmp_path):
    length, duration = "0.06666666666666667", "0.3333333333333333"
    path = tmp_path / "r.nuclemu"
    subprocess.run([sys.executable, "-m", "nuclemu", "run", "counting", "--seed", "187",
                    "--device", "counter", "--enable-output", "counting_detector",
                    "--window", f"counter={length}", "--duration", duration, "--package", str(path)],
                   check=True)
    document = load_package(path)
    reopened = reopen_session(document, COUNTING)
    source = Session(COUNTING, seed=187)
    source.set_output("counting_detector", True)
    source.start(float(duration), device="counter", window_s=float(length))
    source.advance(Decimal(duration))
    snapshot = source.snapshot("counter")
    assert snapshot.windows == reopened.snapshots[0].windows
    assert [w.complete for w in snapshot.windows] == [True] * 4 + [False]
    remaining = 5 * Decimal(length) - Decimal(duration)
    assert remaining == Decimal("5e-17")
    for receiver, saved in ((Session(COUNTING), snapshot), (reopened, reopened.snapshots[0])):
        receiver.load_measurement("counter", saved)
        receiver.configure_acquisition("counter", duration_s=None)
        receiver.start(device="counter")
        receiver.advance(remaining)
        continued = receiver.snapshot("counter")
        assert len(continued.windows) == 5
        assert continued.windows[-1].complete
        assert continued.exposure_s == float(5 * Decimal(length))
        resaved = load_package(package_bytes(capture_session(receiver)))
        assert reopen_session(resaved, COUNTING).snapshots[-1] == continued


@pytest.mark.parametrize("duration", [0.13333333333333333, 0.33333333333333337])
def test_partial_window_at_nonzero_clock_can_round_to_either_boundary(duration):
    source = Session(COUNTING)
    source.set_output("counting_detector", True)
    source.advance(.02)
    source.start(duration, device="counter", window_s=1/15)
    source.advance(duration)
    saved = source.snapshot("counter")
    assert not saved.windows[-1].complete
    doc = capture_session(source)
    raw = export_item(doc, doc["items"][0]["id"], "csv")
    rows = list(csv.DictReader(StringIO(raw.decode().split("\n", 1)[1])))
    assert float(rows[-1]["exposure_s"]) > 0
    decoded = decode_measurement(raw, COUNTING, "counter").snapshot
    assert decoded.windows == saved.windows
    receiver = Session(COUNTING)
    receiver.load_measurement("counter", decoded)
    receiver.start(device="counter")
    receiver.advance(.1)
    assert receiver.snapshot("counter").windows[len(saved.windows)-1].complete


if __name__ == "__main__":
    unittest.main()
