"""The quality check. Runs on every proposal before it is queued and on every result after a task.

It drops: duplicates, proposals with no real cause, AI proposals that don't point at a fact the
engine actually found, and results that are empty, repeated or padded. A model critique is added
when a model is available; the rules here work without one.
"""
import hashlib
import json
import re

GENERIC = re.compile(r'^(improve|optimi[sz]e|enhance|review|check|update|work on)( the)? (things|stuff|app|project|everything|it)\.?$', re.I)
MIN_SCORE = 0.4


def _norm(text):
    return re.sub(r'\W+', ' ', (text or '').lower()).strip()


def check_proposal(p, store, facts=None):
    """-> (keep, score, reason). p is a task dict before it is stored."""
    from .store import OPEN, fingerprint
    fp = fingerprint(p['app'], p['kind'], p.get('target', ''), p.get('payload') or {})
    p['fingerprint'] = fp
    if store.find_fingerprint(fp, OPEN):
        return False, 0.0, 'duplicate of a task already waiting'
    done = store.find_fingerprint(fp, ('done', 'dropped', 'dismissed', 'failed'))
    if done:
        what = {'done': 'already done', 'dropped': 'already tried, and the result was not worth keeping',
                'dismissed': 'you dismissed it', 'failed': 'it failed before (retries are handled separately)'}[done['status']]
        return False, 0.0, f'{what} (task {done["id"]}) with the same inputs'
    cause = (p.get('cause') or '').strip()
    if len(cause) < 8:
        return False, 0.0, 'no real cause given'
    title = (p.get('title') or '').strip()
    if len(title) < 8 or GENERIC.match(title):
        return False, 0.1, 'too vague to act on'
    if p.get('source') == 'ai':
        fact = (p.get('payload') or {}).get('_fact')
        if not facts or fact not in facts:
            return False, 0.0, 'the AI did not point at a real fact from the app'
        # same title already waiting (different payload) = same idea twice
        for t in store.tasks(OPEN, limit=500):
            if _norm(t['title']) == _norm(title):
                return False, 0.0, 'same idea is already waiting'
    score = 0.5 + min(0.3, len(cause) / 400) + (0.2 if p.get('source') == 'rules' else 0.0)
    return True, round(min(1.0, score), 2), 'ok'


def check_result(task, text, store):
    """-> (keep, score, reason) for a finished task's output."""
    body = (text or '').strip()
    if not body:
        return False, 0.0, 'empty result'
    digest = hashlib.sha1(_norm(body).encode()).hexdigest()
    seen = store.get_kv('result_hashes', [])
    if digest in seen:
        return False, 0.1, 'same result as an earlier task'
    store.set_kv('result_hashes', (seen + [digest])[-500:])
    lines = [l for l in body.splitlines() if l.strip()]
    if len(lines) > 5 and len(set(map(_norm, lines))) < len(lines) / 2:
        return False, 0.2, 'mostly repeated lines'
    return True, 0.7, 'ok'


CRITIQUE_SYSTEM = (
    'You review the output of an automated helper for a film-making project. Judge only what is in front of you. '
    'Answer with JSON only: {"score": 0-1, "reason": "one short sentence"}. Score low if the output is vague, '
    'generic, repeats itself, invents facts or numbers not in the input, or would not help the creator act.')


def model_critique(router, task, text, mode):
    """Optional second opinion from a model. Never raises: no model means no critique."""
    try:
        reply, _ = router.chat('critique', mode, CRITIQUE_SYSTEM,
                               f'Task: {task["title"]}\nWhy it ran: {task["cause"]}\n\nOutput:\n{text[:6000]}',
                               max_tokens=200)
        m = re.search(r'\{.*\}', reply, re.S)
        data = json.loads(m.group(0)) if m else {}
        return float(data.get('score', 1.0)), str(data.get('reason', ''))[:200]
    except Exception:  # noqa: BLE001 - a missing critic must never stop the work
        return None, ''
