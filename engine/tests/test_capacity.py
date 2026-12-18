"""Capacity: backs off while the user is busy, ramps up when idle, never starves foreground apps."""
import unittest

from engine.capacity import Sample, plan


def s(**kw):
    return Sample(**{'cpu': 0.05, 'ram': 0.3, 'gpu': 0.0, 'vram_free_mb': 11000, 'user_idle_s': 3600, **kw})


class Fixed(unittest.TestCase):
    def test_fixed_levels_scale_workers_and_rest(self):
        caps = [plan(s(), h, 4) for h in ('25', '50', '100')]
        self.assertEqual([c.fraction for c in caps], [0.25, 0.5, 1.0])
        self.assertEqual([c.workers for c in caps], [1, 2, 4])
        self.assertTrue(caps[0].rest_s > caps[1].rest_s > caps[2].rest_s)

    def test_fixed_is_held_back_by_a_busy_app(self):
        c = plan(s(busy_apps=['resolve']), '100', 4)
        self.assertEqual(c.fraction, 0.25)
        self.assertFalse(c.allow_heavy)
        self.assertIn('resolve', c.reason)

    def test_fixed_is_held_back_by_heavy_load(self):
        self.assertEqual(plan(s(cpu=0.95), '100', 4).fraction, 0.25)

    def test_bad_setting(self):
        with self.assertRaises(ValueError):
            plan(s(), '75', 4)


class Auto(unittest.TestCase):
    def test_idle_machine_goes_full(self):
        c = plan(s(), 'auto', 4)
        self.assertEqual(c.fraction, 1.0)
        self.assertTrue(c.allow_heavy)

    def test_game_or_export_backs_off(self):
        c = plan(s(busy_apps=['eldenring']), 'auto', 4, prev_fraction=1.0)
        self.assertEqual(c.fraction, 0.25)
        self.assertEqual(c.workers, 1)
        self.assertFalse(c.allow_heavy)

    def test_overloaded_machine_pauses(self):
        c = plan(s(cpu=0.9), 'auto', 4, prev_fraction=1.0)
        self.assertEqual(c.workers, 0)
        self.assertGreaterEqual(c.rest_s, 60)

    def test_gpu_load_from_others_counts(self):
        c = plan(s(gpu=0.95), 'auto', 4, prev_fraction=0.5)
        self.assertEqual(c.workers, 0)

    def test_user_at_keyboard_halves_and_holds_renders(self):
        c = plan(s(user_idle_s=5), 'auto', 4)
        self.assertEqual(c.fraction, 0.5)
        self.assertFalse(c.allow_heavy)

    def test_backs_off_at_once_but_ramps_up_in_steps(self):
        down = plan(s(busy_apps=['obs64']), 'auto', 4, prev_fraction=1.0)
        self.assertEqual(down.fraction, 0.25)
        up1 = plan(s(), 'auto', 4, prev_fraction=0.25)
        up2 = plan(s(), 'auto', 4, prev_fraction=up1.fraction)
        up3 = plan(s(), 'auto', 4, prev_fraction=up2.fraction)
        self.assertEqual([up1.fraction, up2.fraction, up3.fraction], [0.5, 0.75, 1.0])

    def test_render_needs_free_vram(self):
        c = plan(s(vram_free_mb=4000), 'auto', 4)
        self.assertFalse(c.allow_heavy)
        self.assertIn('VRAM', c.reason)

    def test_unknown_gpu_and_idle_still_works(self):
        c = plan(s(gpu=None, vram_free_mb=None, user_idle_s=None), 'auto', 2)
        self.assertGreater(c.workers, 0)


if __name__ == '__main__':
    unittest.main()
