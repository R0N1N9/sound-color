"""Talking to models: a local one (Ollama or LM Studio), helper machines, and Claude online.

Rules that hold whatever the settings say:
  - local first: a task uses the online model only if its kind is routed to "online" AND the
    user has opted in AND today's token and dollar caps have room;
  - the online model never runs without a cap: no cap set means no online use;
  - a helper machine (another PC's Ollama over Tailscale) is tried for heavy AI jobs and dropped
    for local the moment it doesn't answer.
"""
import json
import time
import urllib.error
import urllib.request
from datetime import date

# US dollars per million tokens (input, output), first-party API prices as of 2026-11.
PRICES = {'claude-opus-5-5': (4.00, 20.00), 'claude-sonnet-5-5': (2.00, 10.00), 'claude-haiku-5-5': (0.10, 0.50)}


class NoModel(Exception):
    def __init__(self, msg, capped=False):
        super().__init__(msg)
        self.capped = capped    # True when the online model was wanted but today's cap stopped it


def _post(url, body, timeout=600, headers=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method='POST',
                                 headers={'Content-Type': 'application/json', **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode() or '{}')


def _get(url, timeout=3):
    with urllib.request.urlopen(url, timeout=timeout) as r:
        return json.loads(r.read().decode() or '{}')


class Ollama:
    kind = 'ollama'

    def __init__(self, url='http://127.0.0.1:11434', model='qwen3:8b', name='local'):
        self.url, self.model, self.name = url.rstrip('/'), model, name

    def up(self):
        try:
            _get(self.url + '/api/tags', timeout=2)
            return True
        except (OSError, ValueError):
            return False

    def chat(self, system, prompt, max_tokens=2000):
        r = _post(self.url + '/api/chat', {'model': self.model, 'stream': False,
                                           'options': {'num_predict': max_tokens},
                                           'messages': [{'role': 'system', 'content': system},
                                                        {'role': 'user', 'content': prompt}]})
        text = (r.get('message') or {}).get('content', '')
        return text, r.get('prompt_eval_count', 0) + r.get('eval_count', 0), 0.0

    def unload(self):
        """Free the GPU before a render (keep_alive 0 unloads the model now)."""
        try:
            _post(self.url + '/api/generate', {'model': self.model, 'keep_alive': 0}, timeout=10)
            return True
        except (OSError, ValueError):
            return False


class LMStudio:
    """LM Studio's local server speaks the OpenAI-style chat route on port 1234."""
    kind = 'lmstudio'

    def __init__(self, url='http://127.0.0.1:1234', model='', name='local'):
        self.url, self.model, self.name = url.rstrip('/'), model, name

    def up(self):
        try:
            _get(self.url + '/v1/models', timeout=2)
            return True
        except (OSError, ValueError):
            return False

    def chat(self, system, prompt, max_tokens=2000):
        r = _post(self.url + '/v1/chat/completions', {
            'model': self.model, 'max_tokens': max_tokens,
            'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': prompt}]})
        text = r['choices'][0]['message']['content'] if r.get('choices') else ''
        u = r.get('usage') or {}
        return text, u.get('total_tokens', 0), 0.0

    def unload(self):
        return False    # LM Studio unloads from its own app or `lms unload --all`


class Claude:
    """Claude through the official Anthropic SDK (pip install anthropic).

    Credentials come from `ant auth login` or ANTHROPIC_API_KEY; the engine never stores a key.
    """
    kind = 'claude'

    def __init__(self, model='claude-opus-5-5', effort='medium', name='online'):
        self.model, self.effort, self.name = model, effort, name
        self._client = None

    def client(self):
        if self._client is None:
            try:
                import anthropic
            except ImportError as e:
                raise NoModel('the online model needs the anthropic package: pip install anthropic') from e
            self._client = anthropic.Anthropic()
        return self._client

    def up(self):
        try:
            self.client()
            return True
        except NoModel:
            return False

    def chat(self, system, prompt, max_tokens=4000):
        import anthropic
        try:
            # Server-side fallback: if the request is declined, the API reroutes it by itself.
            r = self.client().beta.messages.create(
                model=self.model, max_tokens=max_tokens, system=system,
                output_config={'effort': self.effort},
                betas=['server-side-fallback-2026-07-01'], fallbacks='default',
                messages=[{'role': 'user', 'content': prompt}])
        except anthropic.RateLimitError as e:
            raise NoModel('Claude is rate limited; trying again later') from e
        except anthropic.APIStatusError as e:
            raise NoModel(f'Claude API error {e.status_code}: {e.message}') from e
        except anthropic.APIConnectionError as e:
            raise NoModel('could not reach the Claude API') from e
        if r.stop_reason == 'refusal':
            raise NoModel('Claude declined this request')
        text = ''.join(b.text for b in r.content if b.type == 'text')
        tin, tout = r.usage.input_tokens, r.usage.output_tokens
        pin, pout = PRICES.get(r.model, PRICES['claude-opus-5-5'])
        return text, tin + tout, (tin * pin + tout * pout) / 1e6

    def unload(self):
        return False


def make(spec):
    p = (spec or {}).get('provider', 'ollama')
    if p == 'ollama':
        return Ollama(spec.get('url', 'http://127.0.0.1:11434'), spec.get('model', 'qwen3:8b'), spec.get('name', 'local'))
    if p == 'lmstudio':
        return LMStudio(spec.get('url', 'http://127.0.0.1:1234'), spec.get('model', ''), spec.get('name', 'local'))
    if p == 'claude':
        return Claude(spec.get('model', 'claude-opus-5-5'), spec.get('effort', 'medium'), spec.get('name', 'online'))
    raise ValueError(f'unknown model provider {p!r}')


class Router:
    """Picks the model for each task and keeps online spend inside the caps."""

    def __init__(self, settings, store, today=lambda: date.today().isoformat()):
        self.s = settings
        self.store = store
        self.today = today
        m = settings.get('models', {})
        self.local = make(m.get('local', {'provider': 'ollama'}))
        self.online = make(m['online']) if m.get('online') else None
        self.helpers = [make({**h, 'name': h.get('name', 'helper')}) for h in m.get('helpers', [])]

    def online_allowed(self, est_tokens=0):
        m = self.s.get('models', {})
        if not (self.online and m.get('online_opt_in')):
            return False, 'online models are off (opt in under Settings)'
        cap_t, cap_usd = m.get('daily_token_cap') or 0, m.get('daily_usd_cap') or 0
        cap_usd += self.store.get_kv(f'granted:{self.today()}', 0)
        if cap_t <= 0 or cap_usd <= 0:
            return False, 'online models need a daily token cap and a daily spend cap'
        spent = self.store.spend(self.today(), 'online')
        if spent['tokens'] + est_tokens > cap_t:
            return False, f'today\'s token cap is reached ({spent["tokens"]:,} of {cap_t:,})'
        if spent['usd'] >= cap_usd:
            return False, f'today\'s spend cap is reached (${spent["usd"]:.2f} of ${cap_usd:.2f})'
        return True, ''

    def route(self, kind_name, mode, heavy=False, est_tokens=0):
        """-> (model, why). Nonstop and Safe use the local model unless the kind is routed online."""
        routes = self.s.get('models', {}).get('routes', {})
        want = routes.get(kind_name, 'local')
        self.capped = None
        if want == 'online':
            ok, why = self.online_allowed(est_tokens)
            if ok:
                return self.online, 'routed online'
            if 'cap' in why and 'need' not in why:
                self.capped = why
            fallback = f'{why}; using the local model'
        else:
            fallback = 'local model'
        if heavy:
            for h in self.helpers:
                if h.up():
                    return h, f'helper machine {h.name}'
        return self.local, fallback

    def chat(self, kind_name, mode, system, prompt, heavy=False, est_tokens=0, max_tokens=2000):
        model, why = self.route(kind_name, mode, heavy, est_tokens)
        try:
            text, tokens, usd = model.chat(system, prompt, max_tokens)
        except (OSError, urllib.error.URLError, NoModel, KeyError, ValueError) as e:
            if model is not self.local and self.local.up():     # helper or online dropped: fall back
                text, tokens, usd = self.local.chat(system, prompt, max_tokens)
                model, why = self.local, f'{model.name} failed ({e}); fell back to the local model'
            else:
                capped = getattr(self, 'capped', None)
                raise NoModel(f'{model.name} model unavailable ({e})' + (f'; {capped}' if capped else ''),
                              capped=bool(capped)) from e
        self.store.add_spend(self.today(), 'online' if model is self.online else model.name, tokens, usd)
        return text, {'model': f'{model.kind}:{getattr(model, "model", "")}', 'why': why, 'tokens': tokens, 'usd': usd}

    def free_gpu(self):
        """Unload local models before a render (12 GB cards can't hold both)."""
        return [self.local.name] if self.local.unload() else []
