"""Only a compatible current definition can reopen a saved experiment."""

from copy import deepcopy
from dataclasses import replace
import unittest

from nuclemu.core import Axis, Device, Experiment, Session, SignalOutput
from nuclemu.exchange import capture_session, load_package, package_bytes, reopen_session


class SavedExperimentTests(unittest.TestCase):
    def setUp(self):
        self.course = Experiment(
            'course', 'Course', '', (),
            (Device('counter', 'counter', 'Counter', input='detector'),),
            lambda settings, start, end, rng: {'detector': (0,)},
            outputs=(SignalOutput('detector', 'Detector'),),
        )
        self.document = load_package(package_bytes(capture_session(Session(self.course))))

    def test_reopen_uses_registered_definition_with_updated_display_metadata(self):
        current = replace(self.course, title='Current teaching course')
        original = deepcopy(self.document)
        restored = reopen_session(self.document, current)
        self.assertIs(restored.experiment, current)
        self.assertEqual(self.document, original)
        self.assertFalse(restored.running)

    def test_wrong_experiment_is_rejected(self):
        with self.assertRaises(ValueError):
            reopen_session(self.document, replace(self.course, id='other'))

    def test_new_definition_with_different_device_or_output_binding_is_rejected(self):
        device, = self.course.devices
        output, = self.course.outputs
        for current in (
            replace(self.course, devices=(replace(device, id='another-counter'),)),
            replace(self.course, outputs=(replace(output, response='different response'),)),
            replace(self.course,
                    devices=(replace(device, kind='spectrum', channels=2, axis=Axis('energy', 'MeV')),),
                    outputs=(replace(output, channels=2),)),
        ):
            with self.subTest(current=current), self.assertRaises(ValueError):
                reopen_session(self.document, current)

    def test_obsolete_experiment_document_is_rejected_before_reopen(self):
        old = dict(self.document, format='nuclemu.experiment/1')
        with self.assertRaises(ValueError):
            reopen_session(old, self.course)


if __name__ == '__main__':
    unittest.main()
