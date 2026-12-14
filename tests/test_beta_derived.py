"""Registered beta-derived courses keep their own model during file reopen."""

from base64 import b64encode
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from nuclemu.core import Session
from nuclemu.exchange import capture_session, reopen_session, save_package
from nuclemu.experiments import beta
from nuclemu.web_session import Application


class DerivedBetaTests(unittest.TestCase):
    def open_and_measure(self, course, folder):
        session = Session(course, seed=187)
        devices = ('counter', 'counter_b')
        session.set_output('beta_detector', True)
        session.start_group(devices)
        session.advance(2)
        session.stop_group(devices)
        for device in devices:
            session.snapshot(device)
        path = Path(folder) / 'class-b.nuclemu'
        save_package(path, capture_session(session))
        app = Application({course.id: course}, folder, clock=lambda: 0)
        state = app.request('/api/open_package', {'file': b64encode(path.read_bytes()).decode('ascii')})
        self.assertEqual(state['definition']['id'], course.id)
        self.assertEqual(state['definition']['title'], course.title)
        live = app.lab.work.session
        self.assertIs(live.experiment, course)
        self.assertEqual([s.counts for s in live.snapshots], [(46,), (92,)])
        live.set_output('beta_detector', True)
        live.start_group(devices)
        live.advance(1)
        self.assertEqual([live.snapshot(d).counts for d in devices], [(23,), (46,)])

    def course(self, **fields):
        def pulses(settings, start, end, rng):
            return {o.id: (round((i+1)*23*(end-start)),) for i, o in enumerate(beta.EXPERIMENT.outputs)}
        return replace(beta.EXPERIMENT, title="Class B", model=pulses,
                       outputs=tuple(replace(o, response=f"Class B response {o.id}") for o in beta.EXPERIMENT.outputs),
                       **fields)

    def test_registered_teacher_variant_preserves_its_title_response_and_model(self):
        for name in ("beta-class-b", beta.EXPERIMENT.id):
            with self.subTest(name=name), TemporaryDirectory() as folder:
                self.open_and_measure(self.course(id=name), folder)

    def test_different_course_and_changed_saved_input_are_rejected(self):
        course = self.course(id="beta-class-b")
        with self.assertRaises(ValueError):
            reopen_session(capture_session(Session(beta.EXPERIMENT)), course)
        document = capture_session(Session(course))
        document["definition"]["devices"][1]["input"] = beta.DETECTOR_OUTPUT
        with self.assertRaises(ValueError):
            reopen_session(document, course)


if __name__ == '__main__':
    unittest.main()
