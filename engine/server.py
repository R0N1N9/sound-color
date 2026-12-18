"""The status panel: http://127.0.0.1:8765 (built-in Python only).

Every request must name an allowed host (stops DNS-rebinding pages) and every /api call must
carry the panel token, so a web page you visit can't press Approve for you.
"""
import json
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

PANEL = (Path(__file__).parent / 'panel.html').read_text(encoding='utf-8')


def make_handler(engine, token, allowed_hosts):
    class Handler(BaseHTTPRequestHandler):
        server_version = 'WorkEngine'

        def log_message(self, *a):
            pass

        def _host_ok(self):
            host = (self.headers.get('Host') or '').rsplit(':', 1)[0].strip('[]').lower()
            return host in allowed_hosts

        def _send(self, code, body, ctype='application/json'):
            data = body if isinstance(body, bytes) else (json.dumps(body, default=str) if ctype == 'application/json' else body).encode()
            self.send_response(code)
            self.send_header('Content-Type', ctype + '; charset=utf-8')
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Frame-Options', 'DENY')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def _auth(self):
            return self.headers.get('X-Engine-Token') == token

        def do_GET(self):
            if not self._host_ok():
                return self._send(403, {'error': 'host not allowed'})
            path = urlparse(self.path).path
            if path == '/':
                return self._send(200, PANEL.replace('__TOKEN__', token), 'text/html')
            if not self._auth():
                return self._send(401, {'error': 'token'})
            if path == '/api/state':
                return self._send(200, engine.status())
            m = re.fullmatch(r'/api/tasks/(\d+)', path)
            if m:
                t = engine.store.get(int(m.group(1)))
                return self._send(200 if t else 404, {'task': t, 'log': engine.store.logs(50, int(m.group(1)))} if t else {})
            return self._send(404, {'error': 'not found'})

        def do_POST(self):
            if not self._host_ok():
                return self._send(403, {'error': 'host not allowed'})
            if not self._auth():
                return self._send(401, {'error': 'token'})
            path = urlparse(self.path).path
            length = int(self.headers.get('Content-Length') or 0)
            try:
                body = json.loads(self.rfile.read(length) or b'{}') if length else {}
            except ValueError:
                return self._send(400, {'error': 'bad json'})
            m = re.fullmatch(r'/api/tasks/(\d+)/(approve|run|dismiss)', path)
            if m:
                tid, action = int(m.group(1)), m.group(2)
                fn = {'approve': engine.approve, 'run': engine.run_now, 'dismiss': engine.dismiss}[action]
                ok = fn(tid)
                return self._send(200 if ok else 409, {'ok': ok})
            if path == '/api/settings':
                engine.set(**{k: v for k, v in body.items() if k in ('mode', 'how_hard')})
                return self._send(200, {'ok': True})
            if path == '/api/notes':
                note = str(body.get('note', '')).strip()[:500]
                if note:
                    f = engine.state_dir / 'notes.md'
                    with open(f, 'a', encoding='utf-8') as fh:
                        fh.write(f'- {note}\n')
                    engine.store.log('note', 'you added a note', None, note)
                return self._send(200, {'ok': bool(note)})
            if path == '/api/propose':
                n = engine.refill(force=True)
                return self._send(200, {'added': n})
            return self._send(404, {'error': 'not found'})

    return Handler


def serve(engine, token, host='127.0.0.1', port=8765, extra_hosts=()):
    allowed = {'127.0.0.1', 'localhost', '::1', host.lower()} | {h.lower() for h in extra_hosts if h}
    httpd = ThreadingHTTPServer((host, port), make_handler(engine, token, allowed))
    return httpd
