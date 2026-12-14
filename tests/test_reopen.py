"""Loading saved measurements starts a fresh idle round, never a resampling."""

from dataclasses import replace
from hashlib import sha256
from math import floor
from pathlib import Path
from random import Random
import unittest

import pytest

from nuclemu.core import Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.exchange import (capture_session, export_item, import_item, load_item, load_package, package_bytes,
                              reopen_session, validate_document)
from nuclemu.experiments.counting import EXPERIMENT as COUNTING
from nuclemu.results import configuration_document, snapshot_product


def definition():
    def pulses(settings, start, end, rng):
        return {"out": (floor(end*10)-floor(start*10),)}
    return Experiment("reopen", "Reopen", "", (Parameter("x", "X", "", 0, 0, 10),),
                      (Device("a", "counter", "A", input="out"),), pulses,
                      outputs=(SignalOutput("out", "Output"),))


class ReopenTests(unittest.TestCase):
    def saved(self):
        session = Session(definition())
        session.set_output("out", True)
        session.start(device="a")
        session.advance(3)
        session.snapshot("a")
        session.advance(2)
        session.configure({"x": 2})
        return session

    def open(self, source, **overrides):
        args = dict(settings=source.settings, time_s=source.time_s, rounds=source.rounds,
                    snapshots=source.snapshots, configuration_history=source.configuration_history,
                    random_stream=source.random_stream)
        args.update(overrides)
        return Session.reopen(source.experiment, source.seed, **args)

    def test_saved_three_second_spectrum_with_five_second_round_stays_three(self):
        source = self.saved()
        reopened = self.open(source)
        self.assertEqual(reopened.records, [])
        self.assertFalse(reopened.running)
        self.assertFalse(reopened.clock_running)
        self.assertEqual(reopened.instrument("a").exposure_s, 0)
        self.assertEqual(reopened.instrument("a").counts, (0,))
        self.assertEqual(reopened.rounds[0].exposure_s, 5)
        self.assertEqual(reopened.snapshots[0].counts, (30,))
        self.assertEqual(reopened.snapshots[0].exposure_s, 3)
        reopened.advance(100)
        self.assertEqual(reopened.time_s, 5)
        reopened.set_output("out", True)
        reopened.start(device="a")
        reopened.advance(1)
        self.assertEqual(reopened.instrument("a").acquisition, 2)
        self.assertEqual(reopened.instrument("a").counts, (10,))
        self.assertEqual(reopened.snapshot("a").id, 2)
        self.assertEqual(reopened.snapshots[0].counts, (30,))
        self.assertEqual(reopened.settings, {"x": 2})
        history = configuration_document(reopened)["history"]
        self.assertIn({"out": False}, [c["values"] for c in history if c["kind"] == "output"])

    def test_reopen_validates_canonical_settings_without_live_adapter(self):
        source = self.saved()
        def adapter(values):
            raise AssertionError("Archive loading must not call live-command conversion")
        lab = replace(source.experiment, normalize_settings=adapter)
        restored = Session.reopen(lab, settings={"x": 2})
        self.assertEqual(restored.settings, {"x": 2})
        with self.assertRaisesRegex(ValueError, "canonical"):
            Session.reopen(lab, settings={"legacy": 2})
        with self.assertRaises(ValueError):
            Session.reopen(lab, settings={"x": 99})

    def test_reopen_restores_targets_as_idle_settings_not_elapsed_measurement(self):
        source = self.saved()
        reopened = self.open(source, acquisition_settings={"a": dict(duration_s=3, count_limit=100, window_s=2)})
        before = reopened.instrument("a")
        self.assertEqual((before.duration_s, before.count_limit, before.window_s), (3, 100, 2))
        self.assertFalse(before.running)
        self.assertEqual(before.exposure_s, 0)
        reopened.set_output("out", True)
        reopened.start(device="a")
        reopened.advance(3)
        self.assertEqual(reopened.instrument("a").exposure_s, 3)
        self.assertEqual(reopened.instrument("a").counts, (30,))

    def test_corrupt_exposure_counts_binding_and_sequences_are_rejected(self):
        source = self.saved()
        item, = source.snapshots
        for bad in (replace(item, exposure_s=4), replace(item, counts=(31,)),
                    replace(item, counts=(30.0,)), replace(item, device="missing"),
                    replace(item, acquisition=2)):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                self.open(source, snapshots=(bad,))
        with self.assertRaisesRegex(ValueError, "sequence"):
            change = replace(source.configuration_history[0], sequence=2)
            self.open(source, configuration_history=(change,))
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            self.open(source, rounds=source.rounds*2)

    def test_failed_snapshot_writer_keeps_gate_and_data_and_no_new_cache(self):
        source = self.saved()
        before = source.snapshots
        def failed(item):
            source.advance(1)
            self.assertEqual(item.counts, (50,))
            raise OSError("snapshot failed")
        with self.assertRaisesRegex(OSError, "snapshot failed"):
            source.snapshot("a", writer=failed)
        self.assertEqual(source.snapshots, before)
        self.assertTrue(source.instrument("a").running)
        self.assertEqual(source.instrument("a").counts, (60,))
        self.assertEqual(source.snapshot("a").id, 2)


@pytest.mark.parametrize("bad_stream", [None, {}, {"scheme": "other"}, {"seed": True},
                                        {"seed": 188}, {"generation": -1}, {"generation": 1.0},
                                        {"generation": False}])
def test_v2_and_direct_reopen_reject_malformed_or_mismatched_random_stream(bad_stream):
    source = Session(COUNTING, seed=187)
    doc = capture_session(source)
    stream = None if bad_stream is None else dict(source.random_stream, **bad_stream) if bad_stream else {}
    doc["random_stream"] = stream
    with pytest.raises(ValueError, match="random stream"):
        validate_document(doc)
    with pytest.raises(ValueError, match="random stream"):
        reopen_session(doc, COUNTING, seed=188)
    with pytest.raises(ValueError, match="random stream"):
        Session.reopen(COUNTING, seed=187, settings=source.settings, random_stream=stream)


@pytest.mark.parametrize("field", ["seed", "random_stream"])
def test_v2_has_no_missing_stream_or_seed_fallback(field):
    doc = capture_session(Session(COUNTING))
    del doc[field]
    with pytest.raises(ValueError, match="random stream"):
        package_bytes(doc)
    with pytest.raises(ValueError, match="random stream"):
        reopen_session(doc, COUNTING)


def test_direct_reopen_requires_stream_with_history():
    source = ReopenTests().saved()
    with pytest.raises(ValueError, match="random stream"):
        Session.reopen(source.experiment, settings=source.settings, time_s=source.time_s,
                       rounds=iter(source.rounds), snapshots=source.snapshots)


def test_rcs_a_four_seconds_reopens_with_independent_generations_and_explicit_reseed():
    device = COUNTING.devices[0]

    def measure(session):
        session.set("source_present", 1)
        session.set_output(device.input, True)
        session.start(4, device=device.id)
        session.advance(4)
        saved = session.snapshot(device.id)
        assert saved.exposure_s == 4
        assert len(saved.windows) == 4
        return tuple(w.counts for w in saved.windows)

    source = Session(COUNTING, seed=187)
    initial = measure(source)
    original = load_package(package_bytes(capture_session(source)))
    first = reopen_session(original, COUNTING)
    assert first.random_stream == dict(source.random_stream, generation=1)
    assert first.snapshots == source.snapshots
    expected = Random(int.from_bytes(sha256(b"python-random-sha256-v1:187:1").digest(), "big"))
    assert first._rng.getstate() == expected.getstate()
    first_generation = measure(first)
    assert first_generation == measure(reopen_session(original, COUNTING))
    assert first_generation != initial

    resaved = load_package(package_bytes(capture_session(first, original)))
    changed = reopen_session(resaved, COUNTING, seed=-42)
    assert changed.random_stream == dict(source.random_stream, seed=-42, generation=2)
    assert changed.rounds == first.rounds
    assert changed.snapshots == first.snapshots
    expected = Random(int.from_bytes(sha256(b"python-random-sha256-v1:-42:2").digest(), "big"))
    assert changed._rng.getstate() == expected.getstate()
    measure(changed)
    changed_doc = load_package(package_bytes(capture_session(changed, resaved)))
    assert [(row["random_stream"]["seed"], row["random_stream"]["generation"]) for row in changed_doc["rounds"]] == [
        (187, 0), (187, 1), (-42, 2),
    ]
    assert reopen_session(changed_doc, COUNTING).random_stream["generation"] == 3


def test_rcs_a_sample_rejects_rollback_below_a_saved_round():
    path = Path(__file__).resolve().parents[1] / "packaging" / "samples" / "RCS.nuclemu"
    original = load_package(path)
    session = reopen_session(original, COUNTING)
    session.set_output("counting_detector", True)
    session.start(4, device="counter")
    session.advance(4)
    saved = session.snapshot("counter")
    assert [w.counts[0] for w in saved.windows] == [18, 20, 20, 22]

    archive = load_package(package_bytes(capture_session(session, original)))
    assert archive["rounds"][-1]["random_stream"]["generation"] == 1
    stale_stream = dict(archive["random_stream"], generation=0)
    stale_archive = dict(archive, random_stream=stale_stream)
    for open_archive in (validate_document, package_bytes, lambda doc: reopen_session(doc, COUNTING)):
        with pytest.raises(ValueError, match="generation is newer"):
            open_archive(stale_archive)
    with pytest.raises(ValueError, match="generation is newer"):
        Session.reopen(COUNTING, seed=session.seed, settings=session.settings, time_s=session.time_s,
                       rounds=iter(session.rounds), snapshots=session.snapshots, random_stream=stale_stream)

    # Opening without taking measurements still advances the session generation.
    idle = reopen_session(archive, COUNTING)
    twice = reopen_session(capture_session(idle, archive), COUNTING)
    assert twice.random_stream["generation"] == 3
    assert twice.rounds == session.rounds

    # A standalone record can carry rounds from a later generation than its import target.
    identity = archive["items"][-1]["id"]
    bundle = load_item(export_item(archive, identity, "json"))
    target = capture_session(Session(COUNTING, seed=9))
    import_item(target, bundle, identity)
    imported = reopen_session(load_package(package_bytes(target)), COUNTING)
    assert (imported.rounds, imported.snapshots) == ((), ())


@pytest.mark.parametrize("current_generation", [0, 1])
def test_reopen_rejects_disagreeing_seeds_within_a_generation(current_generation):
    source = ReopenTests().saved()
    stream = dict(source.random_stream, generation=current_generation)
    different = dict(source.random_stream, seed=source.seed + 1)
    rounds = (source.rounds[0], replace(source.rounds[0], acquisition=2, random_stream=different))
    archive = capture_session(source)
    archive["random_stream"] = stream
    archive["rounds"].append(dict(archive["rounds"][0], acquisition=2, random_stream=different))
    with pytest.raises(ValueError, match="seeds disagree"):
        reopen_session(archive, source.experiment, seed=11)
    with pytest.raises(ValueError, match="seeds disagree"):
        Session.reopen(source.experiment, seed=source.seed, settings=source.settings, time_s=source.time_s,
                       rounds=rounds, random_stream=stream)


def test_native_generations_follow_device_acquisition_even_when_rows_are_reordered():
    doc = load_package(Path(__file__).resolve().parents[1] / "packaging" / "samples" / "RCS.nuclemu")
    for _ in range(2):
        session = reopen_session(doc, COUNTING)
        session.set_output("counting_detector", True)
        session.start(4, device="counter")
        session.advance(4)
        session.snapshot("counter")
        doc = capture_session(session, doc)
    doc["rounds"].reverse()
    validate_document(doc)
    last = next(row for row in doc["rounds"] if row["device"] == "counter")
    assert last["acquisition"] == 3
    last["random_stream"]["generation"] = 0
    for generation in (2, 1):
        doc["random_stream"]["generation"] = generation
        with pytest.raises(ValueError, match="generation.*backward"):
            reopen_session(doc, COUNTING)
    rounds = list(session.rounds)
    rounds[-1] = replace(rounds[-1], random_stream=last["random_stream"])
    with pytest.raises(ValueError, match="generation.*backward"):
        Session.reopen(COUNTING, seed=session.seed, settings=session.settings, time_s=session.time_s,
                       rounds=rounds, random_stream=session.random_stream)


if __name__ == "__main__":
    unittest.main()
