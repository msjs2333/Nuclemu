"""Independent repeats retain Poisson statistics and explicit bindings."""

from random import Random
from statistics import mean, variance, correlation
import unittest

from examples.beta_window_rows import acquire, rows
from nuclemu.core import Session
from nuclemu.experiments import beta


class IndependentBetaTests(unittest.TestCase):
    def test_both_routes_have_the_same_poisson_mean_variance_and_small_correlation(self):
        for source, foil in ((0, 0), (1, 0), (1, 4), (1, 24)):
            with self.subTest(source=source, foil=foil):
                settings = dict(source_present=source, foil_count=foil, foil_spec_um=100)
                rng = Random(187)
                samples = [beta.sample_counts(settings, i, i+1, rng) for i in range(5000)]
                a = [s[beta.DETECTOR_OUTPUT][0] for s in samples]
                b = [s[beta.DETECTOR_OUTPUT_B][0] for s in samples]
                expected = beta.expected_rates(settings)['detector_cps']
                for values in (a, b):
                    self.assertLess(abs(mean(values)-expected), 5*(expected/len(values))**.5)
                    self.assertLess(abs(variance(values)-expected), .09*expected)
                self.assertLess(abs(correlation(a, b)), .06)
                # Equality can occur by chance; it is not forbidden per pair.
                self.assertTrue(any(x == y for x, y in zip(a, b)))

    def test_seed_operations_and_single_switch_apply_to_both_routes(self):
        self.assertEqual(rows(acquire(seed=187)), rows(acquire(seed=187)))
        s = Session(beta.EXPERIMENT, seed=187)
        s.set_output(beta.DETECTOR_OUTPUT, True)
        self.assertEqual(dict(s.output_enabled), {beta.DETECTOR_OUTPUT: True, beta.DETECTOR_OUTPUT_B: True})
        s.start_group(('counter', 'counter_b'))
        s.advance(2)
        s.set_output(beta.DETECTOR_OUTPUT_B, False)
        s.advance(1)
        for device in ('counter', 'counter_b'):
            self.assertEqual(s.instrument(device).exposure_s, 3)
            self.assertEqual(s.instrument_windows(device)[-1].counts, (0,))

    def test_beta_model_uses_the_declared_foil_specification(self):
        settings = dict(source_present=1, foil_count=4)
        thin = beta.expected_rates(dict(settings, foil_spec_um=50))
        thick = beta.expected_rates(dict(settings, foil_spec_um=100))
        self.assertAlmostEqual(thin["areal_density_g_cm2"], .054)
        self.assertAlmostEqual(thick["areal_density_g_cm2"], .108)
        self.assertGreater(thin["detector_cps"], thick["detector_cps"])


if __name__ == '__main__':
    unittest.main()
