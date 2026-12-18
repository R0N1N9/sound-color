"""Approval gates: publish, deploy, spend, message and delete never run without the user."""
import unittest

from engine import gates
from engine.gates import GATED, GateError, Kind
from engine.tests.helpers import make_engine


class GateRules(unittest.TestCase):
    def test_gated_effects_always_need_approval(self):
        for effect in GATED:
            k = Kind('x', 'x', {effect})
            self.assertTrue(gates.needs_approval(k))
            self.assertEqual(k.risk, 'high', 'a gated kind is never low risk')

    def test_proposer_cannot_loosen_a_gate(self):
        k = Kind('push', 'push', {'publish'})
        self.assertTrue(gates.needs_approval(k, task_effects=[], asked=False))

    def test_proposer_can_tighten(self):
        k = Kind('check', 'check', {'read'})
        self.assertFalse(gates.needs_approval(k))
        self.assertTrue(gates.needs_approval(k, asked=True))
        self.assertTrue(gates.needs_approval(k, task_effects=['delete']))

    def test_unknown_effect_rejected(self):
        with self.assertRaises(ValueError):
            Kind('x', 'x', {'launch_missiles'})

    def test_may_run_by_mode(self):
        light = {'status': 'queued', 'risk': 'low', 'weight': 'light', 'effects': ['read'], 'needs_approval': False}
        heavy = {**light, 'risk': 'medium', 'weight': 'heavy', 'effects': ['gpu']}
        draft = {'status': 'draft', 'risk': 'high', 'weight': 'light', 'effects': ['publish'], 'needs_approval': True}
        approved = {**draft, 'status': 'approved'}
        self.assertEqual([gates.may_run(light, m) for m in gates.MODES], [False, False, True, True])
        self.assertEqual([gates.may_run(heavy, m) for m in gates.MODES], [False, False, False, True])
        self.assertEqual([gates.may_run(draft, m) for m in gates.MODES], [False] * 4)
        self.assertEqual([gates.may_run(approved, m) for m in gates.MODES], [False, True, True, True])

    def test_effects_gate_even_if_flag_was_cleared(self):
        sneaky = {'status': 'queued', 'risk': 'low', 'weight': 'light', 'effects': ['delete'], 'needs_approval': False}
        self.assertFalse(gates.may_run(sneaky, 'nonstop'))
        with self.assertRaises(GateError):
            gates.assert_may_start(sneaky)


class GatesInTheEngine(unittest.TestCase):
    def test_publish_is_drafted_and_never_runs_on_its_own(self):
        eng, app, clock = make_engine([('publish', 'site', 'new clips are waiting in incoming/')], mode='nonstop', how_hard='100')
        for _ in range(5):
            eng.tick()
            clock.advance(120)
        t = eng.store.tasks()[0]
        self.assertEqual(t['status'], 'draft')
        self.assertTrue(t['needs_approval'])
        self.assertEqual(app.ran, [])

    def test_approve_then_it_runs(self):
        eng, app, clock = make_engine([('publish', 'site', 'new clips are waiting in incoming/')], mode='safe', how_hard='100')
        eng.tick()
        tid = eng.store.tasks()[0]['id']
        self.assertTrue(eng.approve(tid))
        clock.advance(60)
        eng.tick()
        self.assertEqual(app.ran, [tid])
        self.assertEqual(eng.store.get(tid)['status'], 'done')

    def test_run_button_runs_a_draft_once(self):
        eng, app, clock = make_engine([('cleanup', 'old', 'old renders take 40 GB')], mode='suggest')
        eng.tick()
        tid = eng.store.tasks()[0]['id']
        self.assertTrue(eng.run_now(tid))
        self.assertEqual(app.ran, [tid])
        self.assertFalse(eng.run_now(tid), 'a finished task cannot be run again from the button')

    def test_dismissed_draft_never_runs(self):
        eng, app, clock = make_engine([('publish', 'site', 'new clips are waiting in incoming/')], mode='nonstop', how_hard='100')
        eng.tick()
        tid = eng.store.tasks()[0]['id']
        eng.dismiss(tid)
        self.assertFalse(eng.approve(tid))
        clock.advance(120)
        eng.tick()
        self.assertEqual(app.ran, [])

    def test_backlog_cap_pauses_new_drafts(self):
        work = [('publish', f'site{i}', f'clips batch {i} waiting') for i in range(30)]
        eng, app, clock = make_engine(work, mode='nonstop', max_drafts=20)
        eng.tick()
        self.assertEqual(eng.store.count('draft'), 20)
        self.assertTrue(any(l['action'] == 'paused draft' for l in eng.store.logs(200)))

    def test_push_notification_on_new_drafts(self):
        eng, app, clock = make_engine([('publish', 'site', 'new clips are waiting in incoming/')], mode='suggest')
        eng.tick()
        self.assertEqual(len(eng.notifier.sent), 1)
        self.assertIn('1 waiting', eng.notifier.sent[0][0])

    def test_request_funds_is_a_draft_and_moves_no_money(self):
        eng, app, clock = make_engine(mode='nonstop', how_hard='100')
        tid = eng.request_funds(2.0, 'review needs Claude', 'two read-throughs', 'about 12,000 tokens')
        t = eng.store.get(tid)
        self.assertEqual(t['status'], 'draft')
        eng.tick()
        self.assertEqual(eng.store.get_kv('granted:2026-12-18', 0), 0)
        eng.approve(tid)
        clock.advance(60)
        eng.tick()
        self.assertEqual(eng.store.get(tid)['status'], 'done')
        self.assertEqual(eng.store.get_kv('granted:2026-12-18'), 2.0)
        self.assertIn('No money was moved', eng.store.get(tid)['result'])

    def test_every_action_is_logged_with_a_cause(self):
        eng, app, clock = make_engine([('check', 'a', 'texts changed today')], mode='safe', how_hard='100')
        eng.tick()
        actions = [l['action'] for l in eng.store.logs()]
        self.assertIn('proposed', actions)
        self.assertIn('started', actions)
        self.assertIn('done', actions)
        self.assertTrue(all(l['cause'] for l in eng.store.logs()))


if __name__ == '__main__':
    unittest.main()
