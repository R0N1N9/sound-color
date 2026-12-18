"""The engine's memory: the task queue, the action log, settings and spend, in one SQLite file.

The file lives in engine/state/ (git-ignored), so nothing in the queue or the log ever
reaches the public repo.
"""
import hashlib
import json
import sqlite3
import threading
import time
from pathlib import Path

STATUSES = ('queued', 'running', 'done', 'failed', 'draft', 'approved', 'dismissed', 'dropped')
OPEN = ('queued', 'running', 'draft', 'approved')     # a task in one of these blocks a duplicate

SCHEMA = """
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  app TEXT NOT NULL,
  kind TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  cause TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'rules',       -- rules | ai | user
  priority INTEGER NOT NULL DEFAULT 50,       -- 0..100, higher first
  est_tokens INTEGER NOT NULL DEFAULT 0,
  est_gpu_s INTEGER NOT NULL DEFAULT 0,
  est_time_s INTEGER NOT NULL DEFAULT 0,
  weight TEXT NOT NULL DEFAULT 'light',       -- light | heavy
  risk TEXT NOT NULL DEFAULT 'low',           -- low | medium | high
  effects TEXT NOT NULL DEFAULT '[]',
  needs_approval INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'queued',
  payload TEXT NOT NULL DEFAULT '{}',
  result TEXT NOT NULL DEFAULT '',
  score REAL,
  fingerprint TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at REAL NOT NULL,
  updated_at REAL NOT NULL,
  started_at REAL,
  finished_at REAL
);
CREATE INDEX IF NOT EXISTS tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS tasks_fp ON tasks(fingerprint);
CREATE TABLE IF NOT EXISTS log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts REAL NOT NULL,
  task_id INTEGER,
  action TEXT NOT NULL,
  cause TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS spend (
  day TEXT NOT NULL,
  provider TEXT NOT NULL,
  tokens INTEGER NOT NULL DEFAULT 0,
  usd REAL NOT NULL DEFAULT 0,
  PRIMARY KEY (day, provider)
);
CREATE TABLE IF NOT EXISTS kv (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
"""


def fingerprint(app, kind, target, payload):
    """Same app, kind, target and inputs = the same task, whoever proposed it."""
    key = {k: v for k, v in (payload or {}).items() if not k.startswith('_')}
    raw = json.dumps([app, kind, target, key], sort_keys=True, ensure_ascii=False)
    return hashlib.sha1(raw.encode()).hexdigest()


class Store:
    def __init__(self, path, clock=time.time):
        self.path = str(path)
        if self.path != ':memory:':
            Path(self.path).parent.mkdir(parents=True, exist_ok=True)
        self.clock = clock
        self.lock = threading.RLock()
        self.db = sqlite3.connect(self.path, check_same_thread=False, isolation_level=None)
        self.db.row_factory = sqlite3.Row
        self.db.execute('PRAGMA journal_mode=WAL' if self.path != ':memory:' else 'PRAGMA journal_mode=MEMORY')
        self.db.executescript(SCHEMA)

    def close(self):
        self.db.close()

    def __del__(self):
        try:
            self.db.close()
        except Exception:  # noqa: BLE001
            pass

    # ---- tasks -------------------------------------------------------------------------------
    def add_task(self, t):
        """t: dict with app, kind, title, cause and optional fields. Returns the new id."""
        now = self.clock()
        payload = t.get('payload') or {}
        fp = t.get('fingerprint') or fingerprint(t['app'], t['kind'], t.get('target', ''), payload)
        with self.lock:
            cur = self.db.execute(
                'INSERT INTO tasks (app, kind, target, title, cause, source, priority, est_tokens, est_gpu_s, est_time_s,'
                ' weight, risk, effects, needs_approval, status, payload, fingerprint, created_at, updated_at)'
                ' VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                (t['app'], t['kind'], t.get('target', ''), t['title'], t['cause'], t.get('source', 'rules'),
                 int(t.get('priority', 50)), int(t.get('est_tokens', 0)), int(t.get('est_gpu_s', 0)),
                 int(t.get('est_time_s', 0)), t.get('weight', 'light'), t.get('risk', 'low'),
                 json.dumps(sorted(t.get('effects', []))), 1 if t.get('needs_approval') else 0,
                 t.get('status', 'queued'), json.dumps(payload, ensure_ascii=False), fp, now, now))
            return cur.lastrowid

    def get(self, task_id):
        row = self.db.execute('SELECT * FROM tasks WHERE id=?', (task_id,)).fetchone()
        return _task(row) if row else None

    def tasks(self, statuses=None, limit=200, order='priority DESC, id ASC'):
        q, args = 'SELECT * FROM tasks', []
        if statuses:
            q += f' WHERE status IN ({",".join("?" * len(statuses))})'
            args += list(statuses)
        q += f' ORDER BY {order} LIMIT ?'
        args.append(limit)
        return [_task(r) for r in self.db.execute(q, args)]

    def recent(self, limit=20):
        return self.tasks(('done', 'failed', 'dropped'), limit, 'COALESCE(finished_at, updated_at) DESC')

    def count(self, *statuses):
        q = f'SELECT COUNT(*) FROM tasks WHERE status IN ({",".join("?" * len(statuses))})'
        return self.db.execute(q, statuses).fetchone()[0]

    def find_fingerprint(self, fp, statuses=None):
        q, args = 'SELECT * FROM tasks WHERE fingerprint=?', [fp]
        if statuses:
            q += f' AND status IN ({",".join("?" * len(statuses))})'
            args += list(statuses)
        row = self.db.execute(q + ' ORDER BY id DESC LIMIT 1', args).fetchone()
        return _task(row) if row else None

    def update(self, task_id, **fields):
        if not fields:
            return
        fields['updated_at'] = self.clock()
        for k in ('payload', 'effects'):
            if k in fields and not isinstance(fields[k], str):
                fields[k] = json.dumps(fields[k], ensure_ascii=False)
        cols = ', '.join(f'{k}=?' for k in fields)
        with self.lock:
            self.db.execute(f'UPDATE tasks SET {cols} WHERE id=?', (*fields.values(), task_id))

    def claim(self, task_id, from_statuses):
        """Atomically move a task to running if it is still in one of from_statuses."""
        now = self.clock()
        with self.lock:
            cur = self.db.execute(
                f'UPDATE tasks SET status="running", started_at=?, updated_at=?, attempts=attempts+1'
                f' WHERE id=? AND status IN ({",".join("?" * len(from_statuses))})',
                (now, now, task_id, *from_statuses))
            return cur.rowcount == 1

    # ---- log ---------------------------------------------------------------------------------
    def log(self, action, cause, task_id=None, detail=''):
        with self.lock:
            self.db.execute('INSERT INTO log (ts, task_id, action, cause, detail) VALUES (?,?,?,?,?)',
                            (self.clock(), task_id, action, cause, str(detail)[:4000]))

    def logs(self, limit=100, task_id=None):
        q, args = 'SELECT * FROM log', []
        if task_id is not None:
            q += ' WHERE task_id=?'
            args.append(task_id)
        q += ' ORDER BY id DESC LIMIT ?'
        args.append(limit)
        return [dict(r) for r in self.db.execute(q, args)]

    # ---- spend -------------------------------------------------------------------------------
    def add_spend(self, day, provider, tokens, usd):
        with self.lock:
            self.db.execute('INSERT INTO spend (day, provider, tokens, usd) VALUES (?,?,?,?)'
                            ' ON CONFLICT(day, provider) DO UPDATE SET tokens=tokens+excluded.tokens, usd=usd+excluded.usd',
                            (day, provider, int(tokens), float(usd)))

    def spend(self, day, provider=None):
        q, args = 'SELECT COALESCE(SUM(tokens),0), COALESCE(SUM(usd),0) FROM spend WHERE day=?', [day]
        if provider:
            q += ' AND provider=?'
            args.append(provider)
        tokens, usd = self.db.execute(q, args).fetchone()
        return {'tokens': tokens, 'usd': usd}

    # ---- small key/value state (input hashes, last proposals, settings) ----------------------
    def get_kv(self, key, default=None):
        row = self.db.execute('SELECT value FROM kv WHERE key=?', (key,)).fetchone()
        return json.loads(row[0]) if row else default

    def set_kv(self, key, value):
        with self.lock:
            self.db.execute('INSERT INTO kv (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',
                            (key, json.dumps(value, ensure_ascii=False)))


def _task(row):
    t = dict(row)
    t['payload'] = json.loads(t['payload'] or '{}')
    t['effects'] = json.loads(t['effects'] or '[]')
    t['needs_approval'] = bool(t['needs_approval'])
    return t
