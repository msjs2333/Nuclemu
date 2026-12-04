"""Counting course response and instrument-level sampling checks."""

from math import sqrt
from statistics import correlation, mean, variance
import unittest

from nuclemu.core import Session
from nuclemu.experiments import counting


DEVICES = ("counter", "counter_b")


class CountingCourseTests(unittest.TestCase):
    def test_fixed_seed_background_and_reference_windows(self):
        for source, expected in ((0, ([0, 1, 3, 0, 3], [6])),
                                 (1, ([25, 14, 18, 16, 19], [110]))):
            with self.subTest(source=source):
                session = Session(counting.EXPERIMENT, seed=187)
                self.assertEqual(session.settings["source_present"], 0)
                session.configure({"source_present": source})
                session.configure_acquisition("counter_b", window_s=5)
                session.set_output(counting.DETECTOR_OUTPUT, True)
                self.assertTrue(all(session.output_enabled.values()))
                session.start_group(DEVICES)
                session.advance(5)
                for device, length, values in zip(DEVICES, (1, 5), expected):
                    rows = session.instrument_windows(device)
                    self.assertEqual([row.counts[0] for row in rows], values)
                    self.assertEqual([(row.start_exposure_s, row.end_exposure_s, row.complete)
                                      for row in rows],
                                     [(i * length, (i + 1) * length, True)
                                      for i in range(len(values))])
                session.set_output(counting.DETECTOR_OUTPUT, False)
                self.assertFalse(any(session.output_enabled.values()))
                session.advance(5)
                for device, values in zip(DEVICES, expected):
                    state = session.instrument(device)
                    self.assertEqual((state.readable_exposure_s, state.counts), (10, (sum(values),)))
                    self.assertEqual(session.instrument_windows(device)[-1].counts, (0,))

    def test_equal_windows_follow_poisson_statistics_for_each_output(self):
        size = 4096
        for source, length, expected in ((0, 1, 1), (1, 1, 21), (1, 5, 105)):
            with self.subTest(source=source, window=length):
                session = Session(counting.EXPERIMENT, seed=342)
                session.configure({"source_present": source})
                session.set_output(counting.DETECTOR_OUTPUT, True)
                for device in DEVICES:
                    session.configure_acquisition(device, window_s=length)
                session.start_group(DEVICES)
                session.advance(size * length)
                samples = []
                for device in DEVICES:
                    values = [row.counts[0] for row in session.instrument_windows(device)]
                    self.assertEqual(len(values), size)
                    samples.append(values)
                    # Five standard errors for the mean and sample variance.
                    self.assertAlmostEqual(mean(values), expected, delta=5 * sqrt(expected / size))
                    self.assertAlmostEqual(variance(values), expected,
                        delta=5 * sqrt(expected / size + 2 * expected ** 2 / (size - 1)))
                self.assertLess(abs(correlation(*samples)), 5 / sqrt(size))
