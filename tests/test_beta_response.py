"""Course response, equal areal density, and saved-response continuation."""
from copy import deepcopy
from dataclasses import replace
import unittest

from nuclemu.core import Session
from nuclemu.exchange import capture_session, decode_measurement, export_item, load_package, package_bytes, reopen_session
from nuclemu.experiments import beta


class BetaResponseTests(unittest.TestCase):
    def test_total_net_rates_at_operable_thicknesses_and_equal_mass_stacks(self):
        for count, total in ((0, 11650), (1, 4999.843031), (2, 2655.591528),
                             (4, 1452.010503), (8, 1046.788279), (14, 746.573058)):
            # Published table rounding is checked against an independently
            # written two-component expression at the actual foil mass.
            settings = dict(source_present=1, foil_spec_um=100, foil_count=count)
            rates = beta.expected_rates(settings)
            self.assertAlmostEqual(rates['areal_density_g_cm2'], .027*count)
            self.assertAlmostEqual(rates['detector_cps'], total, delta=.01)
            self.assertAlmostEqual(rates['transmitted_signal_cps'], total-50, delta=.01)
            twin = beta.expected_rates(dict(settings, foil_spec_um=50, foil_count=count*2))
            if count*2 <= 24:
                self.assertEqual(twin, rates)
        empty = beta.expected_rates(dict(source_present=0, foil_spec_um=100, foil_count=24))
        self.assertEqual((empty['detector_cps'], empty['transmitted_signal_cps']), (50, 0))
        self.assertEqual(beta.CALIBRATED_AREAL_DENSITY_G_CM2, .4)
        self.assertGreater(beta.expected_rates(dict(source_present=1, foil_spec_um=100, foil_count=16))['areal_density_g_cm2'], .4)

    def acquired(self, course=beta.EXPERIMENT):
        source = Session(course, seed=187)
        source.set('source_present', 1)
        source.set_output(beta.DETECTOR_OUTPUT, True)
        source.start_group(('counter', 'counter_b'))
        source.advance(3)
        source.stop_group(('counter', 'counter_b'))
        source.snapshot_group(('counter', 'counter_b'))
        return source

    def test_current_whole_preserves_observations_and_opens_a_new_round(self):
        source = self.acquired()
        document = capture_session(source)
        original = deepcopy(document)
        restored = reopen_session(load_package(package_bytes(document)), beta.EXPERIMENT)
        self.assertEqual(restored.snapshots, source.snapshots)
        self.assertEqual(restored.random_stream['generation'], source.random_stream['generation'] + 1)
        self.assertFalse(restored.clock_running)
        restored.set_output(beta.DETECTOR_OUTPUT, True)
        restored.start_group(('counter', 'counter_b'))
        restored.advance(1)
        new = restored.snapshot_group(('counter', 'counter_b'))
        self.assertEqual([snapshot.acquisition for snapshot in new], [2, 2])
        again = reopen_session(load_package(package_bytes(capture_session(restored, document))), beta.EXPERIMENT)
        self.assertEqual(again.snapshots, restored.snapshots)
        self.assertEqual(document, original)

    def test_current_json_and_csv_items_keep_fixed_prefix_during_continuation(self):
        source = self.acquired()
        document = capture_session(source)
        for format in ('json', 'csv'):
            target, fresh = Session(beta.EXPERIMENT, seed=187), Session(beta.EXPERIMENT, seed=187)
            for session in (target, fresh):
                session.set('source_present', 1)
                session.set_output(beta.DETECTOR_OUTPUT, True)
            for item in document['items']:
                device = item['document']['snapshot']['device']
                saved = decode_measurement(export_item(document, item['id'], format), beta.EXPERIMENT, device)
                target.load_measurement(device, saved.snapshot)
            for session in (target, fresh):
                session.start_group(('counter', 'counter_b'))
                session.advance(1)
            for saved in source.snapshots:
                device, prefix = saved.device, saved.counts[0]
                self.assertEqual(target.instrument(device).counts[0]-prefix, fresh.instrument(device).counts[0])
                self.assertEqual(target.instrument(device).exposure_s, 4)
                snapshot = target.snapshot(device)
                self.assertIsNotNone(snapshot.segments[0].origin)
                self.assertIsNone(snapshot.segments[-1].origin)

    def test_different_response_can_be_read_but_cannot_be_reopened_or_continued(self):
        different = replace(beta.EXPERIMENT, outputs=(
            replace(beta.EXPERIMENT.outputs[0], response='Different physical response'),
            beta.EXPERIMENT.outputs[1],
        ))
        source = self.acquired(different)
        document = load_package(package_bytes(capture_session(source)))
        with self.assertRaises(ValueError):
            reopen_session(document, beta.EXPERIMENT)
        item = next(item for item in document['items'] if item['document']['snapshot']['device'] == 'counter')
        for format in ('json', 'csv'):
            with self.subTest(format=format):
                data = export_item(document, item['id'], format)
                with self.assertRaises(ValueError):
                    decode_measurement(data, beta.EXPERIMENT, 'counter')
                result = decode_measurement(data, beta.EXPERIMENT, 'counter', purpose='record')
                self.assertEqual(result.snapshot.counts, source.snapshots[0].counts)


if __name__ == '__main__':
    unittest.main()
