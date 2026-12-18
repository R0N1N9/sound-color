"""Phone push through ntfy (optional). Only titles and counts are sent, never story text.

Buttons: "Open panel" always; "Approve" and "Run" too when settings.notify.panel_url is an
address your phone can reach (for example your PC's Tailscale address), carrying the panel's
token so nobody else can press them.
"""
import json
import time
import urllib.request


class Notifier:
    def __init__(self, settings, token, clock=time.time, min_gap_s=600):
        self.s, self.token, self.clock, self.min_gap = settings, token, clock, min_gap_s
        self.last = 0.0
        self.last_count = 0
        self.sent = []          # (title, message) kept for the tests and the log

    def drafts_waiting(self, count, newest=None):
        """Call after drafts change. Pushes when the count went up, at most every min_gap_s."""
        grew = count > self.last_count
        self.last_count = count
        if not grew or count == 0 or self.clock() - self.last < self.min_gap:
            return False
        n = self.s.get('notify', {})
        title = f'{count} waiting for your approval'
        msg = newest['title'] if newest else 'Open the work engine to approve, run or dismiss.'
        actions = []
        url = (n.get('panel_url') or '').rstrip('/')
        if url:
            actions.append(f'view, Open panel, {url}/')
            if newest:
                hdr = f'headers.X-Engine-Token={self.token}'
                actions.append(f'http, Approve, {url}/api/tasks/{newest["id"]}/approve, method=POST, {hdr}, clear=true')
                actions.append(f'http, Dismiss, {url}/api/tasks/{newest["id"]}/dismiss, method=POST, {hdr}, clear=true')
        self.last = self.clock()
        self.sent.append((title, msg))
        topic = n.get('ntfy_topic')
        if not topic:
            return True
        headers = {'Title': title, 'Tags': 'hourglass'}
        if actions:
            headers['Actions'] = '; '.join(actions)
        try:
            req = urllib.request.Request(f'{n.get("ntfy_server", "https://ntfy.sh").rstrip("/")}/{topic}',
                                         data=msg.encode('utf-8'), headers=headers, method='POST')
            urllib.request.urlopen(req, timeout=10).read()
        except OSError:
            pass
        return True
