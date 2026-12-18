"""The scheduler: modes, the queue, concurrency, renders, retries, proposals and the quality check."""
import json
import unittest

from engine.capacity import Sample
from engine.tests.helpers import FakeRouter, HeldExecutor, make_engine

CHECKS = [('check', f't{i}', f'texts for t{i} changed') for i in range(6)]


class Modes(unittest.TestCase):
    def test_off_does_nothing(self):
        eng, app, clock = make_engine(CHECKS, mode='off')
        eng.tick()
        self.assertEqual(eng.store.tasks(), [])
        self.assertEqual(app.ran, [])

    def test_suggest_fills_the_queue_but_runs_nothing(self):
        eng, app, clock = make_engine(CHECKS, mode='suggest', how_hard='100')
        for _ in range(3):
            eng.tick()
            clock.advance(100)
        self.assertEqual(eng.store.count('queued'), 6)
        self.assertEqual(app.ran, [])

    def test_safe_runs_low_risk_one_at_a_time_and_skips_renders(self):
        work = CHECKS[:2] + [('render', 'film', 'API workflow has no render yet')]
        eng, app, clock = make_engine(work, mode='safe', how_hard='100', executor=HeldExecutor())
        started = eng.tick()
        self.assertEqual(len(started), 1, 'Safe runs one task at a time')
        eng.executor.release()
        for _ in range(5):
            clock.advance(100)
            eng.tick()
            eng.executor.release()
        kinds = {eng.store.get(i)['kind'] for i in app.ran}
        self.assertEqual(kinds, {'check'})
        self.assertEqual(eng.store.tasks(('queued',))[0]['kind'], 'render')

    def test_nonstop_runs_everything_allowed(self):
        work = CHECKS[:2] + [('render', 'film', 'API workflow has no render yet')]
        eng, app, clock = make_engine(work, mode='nonstop', how_hard='100')
        for _ in range(5):
            eng.tick()
            clock.advance(100)
        self.assertEqual(len(app.ran), 3)


class Capacity(unittest.TestCase):
    def test_workers_limit_concurrency(self):
        eng, app, clock = make_engine(CHECKS, mode='nonstop', how_hard='50', max_workers=4, executor=HeldExecutor())
        started = eng.tick()
        self.assertEqual(len(started), 2)
        self.assertEqual(eng.tick(), [], 'no more while two are running')

    def test_next_task_starts_after_the_rest(self):
        eng, app, clock = make_engine(CHECKS, mode='nonstop', how_hard='100', max_workers=1, base_rest_s=5,
                                      executor=HeldExecutor())
        eng.tick()
        eng.executor.release()
        self.assertEqual(eng.tick(), [], 'resting')
        clock.advance(6)
        self.assertEqual(len(eng.tick()), 1, 'next one starts as soon as the rest is over')

    def test_busy_user_gets_the_machine_back(self):
        eng, app, clock = make_engine(CHECKS, mode='nonstop', how_hard='auto', max_workers=4, executor=HeldExecutor())
        eng.sampler.sample = Sample(cpu=0.95, ram=0.5, gpu=0.9, vram_free_mb=1000, user_idle_s=2)
        self.assertEqual(eng.tick(), [])
        self.assertEqual(eng.capacity.workers, 0)

    def test_render_runs_alone_and_blocks_model_work(self):
        work = [('render', 'film', 'API workflow has no render yet'), ('review', 'song', 'not read yet'),
                ('check', 'a', 'texts changed')]
        eng, app, clock = make_engine(work, mode='nonstop', how_hard='100', executor=HeldExecutor())
        eng.store.add_task({**app.make('render', 'film', 'API workflow has no render yet'), 'priority': 99})
        started = eng.tick()
        self.assertEqual([eng.store.get(i)['kind'] for i in started], ['render'])
        started = eng.tick()
        self.assertEqual([eng.store.get(i)['kind'] for i in started], ['check'], 'light non-GPU work may share; the model may not')

    def test_auto_drains_to_remeasure(self):
        eng, app, clock = make_engine(CHECKS, mode='nonstop', how_hard='auto', max_workers=1, resample_every_s=600,
                                      executor=HeldExecutor())
        eng.tick()
        calls = eng.sampler.calls
        clock.advance(700)
        self.assertEqual(eng.tick(), [], 'stops starting work until running tasks end')
        eng.executor.release()
        eng.tick()
        self.assertGreater(eng.sampler.calls, calls, 'measured again once nothing of ours was running')


class Queue(unittest.TestCase):
    def test_refills_only_when_low(self):
        eng, app, clock = make_engine(CHECKS, mode='suggest', queue_low=3)
        eng.tick()
        n = eng.store.count('queued')
        app.work.append(('check', 'new', 'a new song arrived'))
        clock.advance(100)
        eng.tick()
        self.assertEqual(eng.store.count('queued'), n, 'queue was not low, nothing new proposed')

    def test_no_duplicates(self):
        eng, app, clock = make_engine(CHECKS[:1], mode='suggest', queue_low=5)
        for _ in range(4):
            eng.tick()
            clock.advance(100)
        self.assertEqual(len(eng.store.tasks()), 1)

    def test_done_task_with_same_inputs_is_not_proposed_again(self):
        eng, app, clock = make_engine(CHECKS[:1], mode='nonstop', how_hard='100', queue_low=5)
        for _ in range(4):
            eng.tick()
            clock.advance(100)
        self.assertEqual(len(app.ran), 1)

    def test_failures_retry_then_stop(self):
        eng, app, clock = make_engine([('boom', 'x', 'this one always breaks')], mode='nonstop', how_hard='100', max_attempts=3)
        for _ in range(10):
            eng.tick()
            clock.advance(100)
        t = eng.store.tasks()[0]
        self.assertEqual(t['status'], 'failed')
        self.assertEqual(t['attempts'], 3)
        self.assertIn('broken on purpose', t['result'])

    def test_vague_or_causeless_proposals_are_dropped(self):
        eng, app, clock = make_engine([('check', 'a', '')], mode='suggest')
        eng.tick()
        self.assertEqual(eng.store.tasks(), [])
        self.assertTrue(any(l['action'] == 'dropped proposal' for l in eng.store.logs()))


class AIProposals(unittest.TestCase):
    def test_grounded_kept_invented_dropped(self):
        reply = json.dumps([
            {'kind': 'check', 'target': 'a', 'fact': 'thing:a', 'why': 'a changed', 'priority': 70},
            {'kind': 'check', 'target': 'zzz', 'fact': 'thing:zzz', 'why': 'made up target'},
            {'kind': 'check', 'target': 'manual', 'fact': 'thing:nope', 'why': 'fact that does not exist'},
            {'kind': 'launch', 'target': 'a', 'fact': 'thing:a', 'why': 'unknown kind'},
        ])
        eng, app, clock = make_engine([], mode='suggest', router=FakeRouter([reply]))
        app.work = []
        app.facts = lambda store=None: {'thing:a': 'a exists'}
        app.make_orig = app.make

        def make(kind, target, cause, priority=None, source='rules', fact=None):
            if target in ('a', 'manual'):
                k = app.kinds.get(kind)
                if not k:
                    return None
                return {'app': 'fake', 'kind': kind, 'target': target, 'title': f'{kind} {target} please', 'cause': cause,
                        'source': source, 'priority': priority or 50, 'weight': k.weight, 'risk': k.risk,
                        'effects': sorted(k.effects), 'payload': {'_fact': fact} if fact else {}}
            return None
        app.make = make
        eng.tick()
        tasks = eng.store.tasks()
        self.assertEqual([(t['target'], t['source']) for t in tasks], [('a', 'ai')])
        self.assertIn('a exists', tasks[0]['cause'])

    def test_no_model_means_no_ai_proposals_and_no_crash(self):
        eng, app, clock = make_engine([], mode='nonstop')
        eng.tick()
        self.assertTrue(any(l['action'] == 'no proposals' for l in eng.store.logs()))


class QualityCheck(unittest.TestCase):
    def test_repeated_result_is_dropped(self):
        eng, app, clock = make_engine([('check', 'a', 'texts changed'), ('check', 'b', 'texts changed too')],
                                      mode='nonstop', how_hard='100')
        app._ok = lambda task, ctx: 'same words every time'
        for k in app.kinds.values():
            k.handler = app._ok
        for _ in range(4):
            eng.tick()
            clock.advance(100)
        statuses = sorted(t['status'] for t in eng.store.tasks())
        self.assertEqual(statuses, ['done', 'dropped'])

    def test_model_critique_can_drop_low_value_ai_output(self):
        eng, app, clock = make_engine([('review', 'song', 'not read through yet')], mode='nonstop', how_hard='100',
                                      router=FakeRouter(['{"score": 0.1, "reason": "generic, not grounded"}']))
        eng.settings['ai_proposals'] = False
        eng.tick()
        t = eng.store.tasks()[0]
        self.assertEqual(t['status'], 'dropped')


if __name__ == '__main__':
    unittest.main()
