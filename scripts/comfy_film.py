#!/usr/bin/env python3
"""Writes a ready-to-run ComfyUI workflow that films a whole song in one go.

    python3 scripts/comfy_film.py rosa 1             # -> comfy/rosa/jaga-jaga01.json (the next build: jaga-jaga02.json)
    python3 scripts/comfy_film.py rosa all

The workflow (local MiniMax H3, no credits) does everything after one Run:
  1. makes the reference picture from the song's LOOK and PICTURE text
     (a fixed seed, so it is made once and then reused; Run just that box first
     to check the style before the long run),
  2. cuts the whole song into bar-aligned segments of about 9.5 s, and films
     each one with the picture as <Picture 1> and that stretch of the song as
     <Audio 1>, saving each segment as NN-KK (the names the site imports),
  3. stitches the segments, frame-exact, over the whole song and saves the film.
Each segment is stitched in before the next one starts (a gate on its prompt
waits for the stitch), so memory stays at about two segments' frames.

It reads:
  data/comfy/<slug>.json      look, picture and segment texts per song (by Spotify id)
  data/lists/<slug>.json      the playlist (song order and length)
  data/analysis.json          tempo and first downbeat
  scripts/comfy/h3_film_seed.json   the parts, made in ComfyUI from the official
                              MiniMax H3 reference-to-video template (MIT)
"""
import copy
import json
import math
import re
import unicodedata
import sys
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SEED = ROOT / 'scripts' / 'comfy' / 'h3_film_seed.json'
FPS = 24
TARGET = 9.5            # seconds a segment aims for
MAX_GEN = 362           # frames: the longest H3 was trained on
CREDIT = 5              # seconds the end card holds as the film closes
CREDIT_FADE = 1         # seconds the picture takes to dim before it
CARD = (1728, 972)      # the end card is drawn at this size and scaled onto the frames

CONTINUE = ("This shot carries straight on from the last frame of the shot before: start from that exact moment "
            "and flow into what happens below, without jumping back.")

KEEP = ("<Picture 1> is only a character sheet: copy the man's design and the drawing style from it. Never show its blank background or its pose; "
        "he stands still only where the text says so. "
        "His cloak is short and hangs over his left shoulder only, never a full cape. "
        "The place, the action and the camera are only what the text below says, and the place changes from shot to shot. "
        "Pace is mixed: often he stands still or walks; he runs only where the text says so, and then it is a real, fast run: long strides, arms pumping, the ground and background rushing past, never slow-motion running or running in place. The camera keeps moving. "
        "<Audio 1> is the music: everything moves and every cut lands on its beat. "
        "No text, no lettering, no subtitles, no speech.")


def segments(length, bpm, downbeat):
    """Bar-aligned segment edges in frames: [(start_frame, end_frame), ...]."""
    bar = 240 / bpm
    bars = min((2, 4, 8), key=lambda n: abs(n * bar - TARGET) + (100 if n * bar > 13 else 0))
    step = bars * bar
    edges = [0.0]
    t = downbeat + step
    while t + step * 0.5 < length:
        edges.append(t)
        t += step
    edges.append(length)
    frames = [round(e * FPS) for e in edges]
    return list(zip(frames, frames[1:])), bars


def gen_length(frames):
    """H3 makes 17k+5 frames; the smallest that covers the segment."""
    n = max(frames, 22)
    n += (5 - n % 17) % 17
    if n > MAX_GEN:
        raise SystemExit(f'a segment of {frames} frames is longer than H3 can make ({MAX_GEN})')
    return n


def clock(s):
    return f'{int(s // 60)}:{s % 60:04.1f}'


class Graph:
    def __init__(self, seed):
        self.seed = seed
        self.nodes = []
        self.edges = []  # (src, slot, dst, input name)
        self.next_id = 1

    def add(self, proto, **over):
        n = copy.deepcopy(proto)
        n['id'] = self.next_id
        self.next_id += 1
        for i in n.get('inputs', []):
            i['link'] = None
        for o in n.get('outputs', []):
            o['links'] = []
        n.update(over)
        self.nodes.append(n)
        return n

    def wire(self, src, slot, dst, name):
        if not any(i['name'] == name for i in dst['inputs']):
            raise SystemExit(f"{dst['type']} has no input {name}")
        self.edges.append((src, slot, dst, name))

    def finish(self):
        links = []
        for lid, (src, slot, dst, name) in enumerate(self.edges, 1):
            i = next(k for k, x in enumerate(dst['inputs']) if x['name'] == name)
            if dst['inputs'][i]['link'] is not None:
                raise SystemExit(f"{dst['type']} {name} wired twice")
            dst['inputs'][i]['link'] = lid
            src['outputs'][slot]['links'].append(lid)
            links.append([lid, src['id'], slot, dst['id'], i, src['outputs'][slot]['type']])
        for n in self.nodes:  # an input whose widget has no link keeps its widget
            n['order'] = 0
        return links


def widget(n, name, value):
    """ComfyUI reads widgets_values_named first, so set it and the list it mirrors."""
    named = n.setdefault('widgets_values_named', {})
    if name not in named:
        raise SystemExit(f"{n['type']} has no widget {name}: {list(named)}")
    named[name] = value
    values = n.get('widgets_values')
    if isinstance(values, list):
        keys = list(named)
        i = keys.index(name)
        if len(values) == len(keys):
            values[i] = value


def add_guide_proto():
    """MiniMax H3 Add Guide: pins a picture to one frame of a segment (the ref2va model is enough)."""
    def inp(name, typ, widget=False, opt=False):
        i = {'localized_name': name, 'name': name, 'type': typ, 'link': None}
        if widget:
            i['widget'] = {'name': name}
        if opt:
            i['shape'] = 7
        return i
    return {'id': 0, 'type': 'MiniMaxH3AddGuide', 'pos': [0, 0], 'size': [420, 190], 'flags': {}, 'order': 0, 'mode': 0,
            'properties': {'Node name for S&R': 'MiniMaxH3AddGuide', 'cnr_id': 'comfy-core', 'sc': 'first_guide'},
            'inputs': [inp('positive', 'CONDITIONING'), inp('latent', 'LATENT'), inp('frame_idx', 'INT', widget=True),
                       inp('vae', 'VAE', opt=True), inp('audio_vae', 'VAE', opt=True), inp('image', 'IMAGE', opt=True),
                       inp('audio', 'AUDIO', opt=True)],
            'outputs': [{'localized_name': 'positive', 'name': 'positive', 'type': 'CONDITIONING', 'links': []}],
            'widgets_values': [0], 'widgets_values_named': {'frame_idx': 0}}


def _inp(name, typ, widget=False, opt=False):
    i = {'localized_name': name.split('.')[-1], 'name': name, 'type': typ, 'link': None}
    if widget:
        i['widget'] = {'name': name}
    if opt:
        i['shape'] = 7
    return i


def mk(type_, ins, out, widgets=None, size=(300, 120)):
    """A core node in the workflow file's form. ins: (name, type, 'w' widget | 'o' optional | '')."""
    widgets = widgets or {}
    return {'id': 0, 'type': type_, 'pos': [0, 0], 'size': list(size), 'flags': {}, 'order': 0, 'mode': 0,
            'properties': {'Node name for S&R': type_, 'cnr_id': 'comfy-core'},
            'inputs': [_inp(n, ty, widget='w' in f, opt='o' in f) for n, ty, f in ins],
            'outputs': [{'localized_name': out, 'name': out, 'type': out, 'links': []}],
            'widgets_values': list(widgets.values()), 'widgets_values_named': dict(widgets)}


def text_overlay(text, size, color):
    return mk('TextOverlay', [('images', 'IMAGE', ''), ('text', 'STRING', 'w'), ('font_size', 'FLOAT', 'w'), ('color', 'COLOR', 'w'),
                              ('position', 'COMBO', 'w'), ('align', 'COMBO', 'w'), ('outline', 'BOOLEAN', 'w')], 'IMAGE',
              {'text': text, 'font_size': size, 'color': color, 'position': 'top', 'align': 'center', 'outline': False}, (420, 250))


def empty_image(w, h, color):
    return mk('EmptyImage', [('width', 'INT', 'w'), ('height', 'INT', 'w'), ('batch_size', 'INT', 'w'), ('color', 'INT', 'w')], 'IMAGE',
              {'width': w, 'height': h, 'batch_size': 1, 'color': color}, (300, 150))


def composite(x=0, y=0, resize=False):
    return mk('ImageCompositeMasked', [('destination', 'IMAGE', ''), ('source', 'IMAGE', ''), ('x', 'INT', 'w'), ('y', 'INT', 'w'),
                                       ('resize_source', 'BOOLEAN', 'w'), ('mask', 'MASK', 'o')], 'IMAGE',
              {'x': x, 'y': y, 'resize_source': resize}, (300, 150))


def blend(factor):
    return mk('ImageBlend', [('image1', 'IMAGE', ''), ('image2', 'IMAGE', ''), ('blend_factor', 'FLOAT', 'w'), ('blend_mode', 'COMBO', 'w')],
              'IMAGE', {'blend_factor': round(factor, 3), 'blend_mode': 'normal'}, (300, 130))


def to_mask():
    return mk('ImageToMask', [('image', 'IMAGE', ''), ('channel', 'COMBO', 'w')], 'MASK', {'channel': 'red'}, (300, 80))


def batch_images(n):
    node = mk('BatchImagesNode', [], 'IMAGE', size=(300, 60 + 22 * n))
    node['inputs'] = [{'name': 'images', 'type': 'COMFY_AUTOGROW_V3', 'link': None}] + \
        [_inp(f'images.image{i}', 'IMAGE', opt=i > 0) for i in range(n + 1)]
    return node


def plain(x):
    """Plain ASCII: the text node's built-in font has no accented letters."""
    return unicodedata.normalize('NFKD', ' '.join(x.split())).encode('ascii', 'ignore').decode()


def song_slug(title):
    """The song's title as a file name: 'Après Minuit (feat. Tiakola)' -> 'apres-minuit'."""
    t = plain(re.sub(r"\([^)]*\)", '', title)).lower().replace("'", '')
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')


def split_x(size, white, red):
    """Where, on the card, the white part of the name ends and the red part begins (centred, letter-spaced)."""
    px = max(1, int(round(size / 100 * CARD[1])))
    a, b = ' '.join(white), ' '.join(white + red)
    try:
        from PIL import ImageFont
        f = ImageFont.load_default(size=px)
        la, lb, sp = f.getlength(a), f.getlength(b), f.getlength(' ')
    except Exception:  # no Pillow: its default font's average widths
        w = lambda s: px * (0.613 * len(s.replace(' ', '')) + 0.219 * s.count(' '))
        la, lb, sp = w(a), w(b), px * 0.219
    return int(round(CARD[0] / 2 - lb / 2 + la + sp / 2))


def end_card(g, plan, film, track, decode, video, frames, made, ox, oy):
    """The end card over the film's last seconds: the picture dims, then, centred,
    A FILM BY / the maker's name (two colours) / MUSIC / the song / its artists.
    All core nodes. The card is drawn once, white on black, and used as a mask, so the lettering
    is clean (no outline); the two-colour name is one centred word cut in two at split_x."""
    white, red = [x.upper() for x in plan.get('film_by', ['', ''])]
    artist = plain(track['artist'])
    artist = artist.title() if artist.isupper() else artist
    if film.get('credit_artists'):   # the song's own credit line(s), e.g. original artist and cover artist
        c = film['credit_artists']
        artist = c if isinstance(c, str) else '\n'.join(c)
    title = film.get('credit_title', plain(track['title']))
    nodes = []

    def add(node, title_, role='seg.card'):
        n = g.add(node, title=title_)
        n['properties']['sc'] = role
        nodes.append(n)
        return n
    nl = lambda n: '\n' * n
    dim = 0.68
    black = add(empty_image(*CARD, 0), 'End card: black')
    word = add(text_overlay(nl(5) + ' '.join(white + red), 7.5, '#ffffff'), 'END CARD: the name (the blank lines set its height)')
    g.wire(black, 0, word, 'images')
    xb = split_x(7.5, white, red) if red else CARD[0]
    cut = add(empty_image(max(1, xb), CARD[1], 0), 'End card: where the red part begins')
    wword = add(composite(xb, 0), 'End card: the white part of the name')
    g.wire(word, 0, wword, 'destination'); g.wire(black, 0, wword, 'source')
    rword = add(composite(0, 0), 'End card: the red part of the name')
    g.wire(word, 0, rword, 'destination'); g.wire(cut, 0, rword, 'source')
    last = wword
    for text, n, size, color, ttl in ((film.get('credit_by', 'A FILM BY'), 12 if plan.get('film_by_mark') else 14, 2.1, '#9a9a9a', 'END CARD: a film by'),
                                      ('MUSIC', 24, 2.1, '#9a9a9a', 'END CARD: music'),
                                      (title, 15, 3.6, '#ffffff', 'END CARD: the song'),
                                      (artist, 21, 2.8, '#d0d0d0', 'END CARD: the artists')):
        o = add(text_overlay(nl(n) + text, size, color), ttl)
        g.wire(last, 0, o, 'images')
        last = o
    mw = add(to_mask(), 'End card: white lettering'); g.wire(last, 0, mw, 'image')
    reds = rword
    if plan.get('film_by_mark'):   # the mark (浪人) is a picture: the text node's font has no Japanese
        mark = add(copy.deepcopy(OWN_PICTURE), f"END CARD: the mark, {plan['film_by_mark']} (in ComfyUI's input folder)")
        mark['mode'] = 0
        widget(mark, 'image', plan['film_by_mark'])
        reds = add(blend(1.0), 'End card: the mark joins the red lettering')
        widget(reds, 'blend_mode', 'screen')
        g.wire(rword, 0, reds, 'image1'); g.wire(mark, 0, reds, 'image2')
    mr = add(to_mask(), 'End card: red lettering'); g.wire(reds, 0, mr, 'image')
    cwhite = add(empty_image(64, 64, 0xffffff), 'End card: white')
    cred = add(empty_image(64, 64, 0xc1121f), 'END CARD: the red (the series red)')
    # the frames: untouched, then dimming in steps, then held dim under the card
    hold = min(CREDIT * FPS, frames // 2)
    steps = 8
    per = max(1, min(CREDIT_FADE * FPS, frames - hold - 1) // steps)
    n1 = frames - hold
    n0 = n1 - steps * per
    parts = []
    a = add(copy.deepcopy(PIC_FIRST), 'The last segment up to the end card'); widget(a, 'batch_index', 0); widget(a, 'length', n0)
    g.wire(decode, 0, a, 'image'); parts.append(a)
    for i in range(steps):
        f = add(copy.deepcopy(PIC_FIRST), f'Dim step {i + 1}'); widget(f, 'batch_index', n0 + i * per); widget(f, 'length', per)
        b = add(blend(dim * (i + 1) / (steps + 1)), f'Dim step {i + 1}: darker')
        g.wire(decode, 0, f, 'image'); g.wire(f, 0, b, 'image1'); g.wire(black, 0, b, 'image2'); parts.append(b)
    h = add(copy.deepcopy(PIC_FIRST), 'The closing seconds'); widget(h, 'batch_index', n1); widget(h, 'length', made - n1)
    hb = add(blend(dim), 'The closing seconds, dimmed')
    g.wire(decode, 0, h, 'image'); g.wire(h, 0, hb, 'image1'); g.wire(black, 0, hb, 'image2')
    hw = add(composite(0, 0, True), 'The card: white lettering on the picture')
    g.wire(hb, 0, hw, 'destination'); g.wire(cwhite, 0, hw, 'source'); g.wire(mw, 0, hw, 'mask')
    hr = add(composite(0, 0, True), 'The card: red lettering on the picture')
    g.wire(hw, 0, hr, 'destination'); g.wire(cred, 0, hr, 'source'); g.wire(mr, 0, hr, 'mask')
    parts.append(hr)
    join = add(batch_images(len(parts)), 'The last segment with its end card')
    for i, part in enumerate(parts):
        g.wire(part, 0, join, f'images.image{i}')
    g.wire(join, 0, video, 'images')
    # laid out in rows under the last segment
    per_row, y = 4, oy
    for i, n in enumerate(nodes):
        if i % per_row == 0 and i:
            y += max(m['size'][1] for m in nodes[i - per_row:i]) + 90
        n['pos'] = [ox + (i % per_row) * 520, y]
    return y + max(m['size'][1] for m in nodes[-per_row:]) + 60


def look_of(plan, film):
    """This song's art style and the man (the same in every song). No place: a place in every
    prompt pulls every shot back to it, so each segment names its own setting."""
    if 'look' in film:
        return film['look']
    label = plan.get('hero_label', 'THE MAN')   # another series' lead may be a woman, a group, an animal...
    lines = [film['style'], f"{label}: {film.get('man', plan['man'])}"]
    if plan.get('hat'):   # the exact shape of his hat, kept apart from the user's own words for him
        lines.append(f"HIS HAT: {plan['hat']}")
    if plan.get('boots'):   # the shape of his boots, kept apart from the user's own words in the same way
        lines.append(f"HIS BOOTS: {plan['boots']}")
    if plan.get('ear_cuff'):   # user's detail of 2026-12-10; the Agent (early flashback) doesn't have it yet
        lines.append(f"HIS EAR CUFF: {plan['ear_cuff']}")
    if plan.get('stature'):
        lines.append(f"HIS HEIGHT: {plan['stature']}")
    if plan.get('chest_pack'):   # his gear as the Rōnin; an early flashback (the Agent) says it is not there yet
        lines.append(f"HIS CHEST PACK: {plan['chest_pack']}")
    return '\n'.join(lines)


def fill(plan, film, s):
    """{name} in any text becomes the song's or else the series' description of that name
    ({demons}, {alchemist}, {artist}, {healer}, {hat_off}, {suv}, {man}...), so a character is written once
    in data/comfy/<slug>.json and every song that uses it follows when the workflows are rebuilt."""
    def one(m):
        v = film.get(m.group(1)) if isinstance(film.get(m.group(1)), str) else plan.get(m.group(1))
        return v if isinstance(v, str) else m.group(0)
    for _ in range(3):
        s = re.sub(r'\{([a-z_]+)\}', one, s)
    return s


def cast_for(plan, film, text):
    """Descriptions added only to the segments that mention them: his SUV and the Agent (series-wide) and
    the song's own cast ({"regex": "description"}), so nothing shows up where it does not belong."""
    cast = dict(film.get('cast', {}))
    if plan.get('suv'):
        cast.setdefault(r'\bsuv\b', f"HIS SUV: {plan['suv']}")
    if plan.get('agent'):   # "early flashback" means who he was before the Rōnin; a plain "flashback" keeps the Rōnin
        cast.setdefault(r'\b(early flashbacks?|the agent)\b',
                        "EARLY FLASHBACK: in this shot he is not yet the Rōnin; he is " + plan['agent'] +
                        " This replaces the man's hat, cloak, katana, armband, chest pack and ear cuff in this shot only.")
    return [d for rx, d in cast.items() if re.search(rx, text, re.I)]


def load_plan(slug):
    """The shared characters and series rules (data/comfy/characters.json), then the playlist's
    own plan (data/comfy/<slug>.json), whose keys win."""
    shared = ROOT / 'data' / 'comfy' / 'characters.json'
    base = json.loads(shared.read_text()) if shared.exists() else {}
    base.pop('about', None)
    return {**base, **json.loads((ROOT / 'data' / 'comfy' / f'{slug}.json').read_text())}


def build(slug, number):
    plist = json.loads((ROOT / 'data' / 'lists' / f'{slug}.json').read_text())
    track = plist['tracks'][number - 1]
    tid = track['id']
    plan = load_plan(slug)
    film = plan['songs'].get(tid)
    if not film:
        raise SystemExit(f'data/comfy/{slug}.json has nothing for song {number} ({track["title"]}, {tid})')
    # the series' motif shows at least once in every song: "must_show" is a regex
    # (Jaga Jaga has none and falls back to its "red")
    must = plan.get('must_show') or (r'\bred\b' if plan.get('red') else None)
    if must and not any(re.search(must, x, re.I) for x in [film.get('place', ''), film['picture'], *film['segments']]):
        raise SystemExit(f'song {number} ({track["title"]}): no segment, place or picture has the series motif ({must}); add it somewhere')
    # tempo and first downbeat: the song's own "bpm" / "downbeat" (measured from the full mp3) win
    # over data/analysis.json, which only hears Spotify's 30-second preview
    a = json.loads((ROOT / 'data' / 'analysis.json').read_text()).get(tid, {})
    length = track.get('ms', 0) / 1000 or a['length']
    segs, bars = segments(length, film.get('bpm') or a['bpm'], film.get('downbeat', a.get('downbeat', 0)))
    texts = film['segments']
    seed = json.loads(SEED.read_text())
    by_id = {n['id']: n for n in seed['nodes']}
    seg_nodes = [n for n in seed['nodes'] if n['properties'].get('sc', '').startswith('seg.')]
    # the seed has two segments: the second (lower) one has the gate and the stitch
    proto_seg = {}
    for n in sorted(seg_nodes, key=lambda n: n['pos'][1]):
        proto_seg[n['properties']['sc']] = n
    base_y = proto_seg['seg.h3']['pos'][1]
    shared = [n for n in seed['nodes'] if not n['properties'].get('sc', '').startswith('seg.')
              and n['properties'].get('sc') not in ('final', 'note')]
    proto = {n['properties']['sc']: n for n in seed['nodes'] if n['properties'].get('sc')}
    seed_edges = []
    for lid, o, os_, t, ts, _ in seed['links']:
        seed_edges.append((by_id[o], os_, by_id[t], by_id[t]['inputs'][ts]['name']))

    g = Graph(seed)
    global PIC_FIRST
    PIC_FIRST = proto['pic_first']
    global OWN_PICTURE
    OWN_PICTURE = proto['own_picture']
    num = f'{number:02d}'
    out = {}
    # shared parts keep their wiring
    for n in shared:
        out[n['properties']['sc']] = g.add(n)
    for src, slot, dst, name in seed_edges:
        rs, rd = src['properties'].get('sc', ''), dst['properties'].get('sc', '')
        if rs in out and rd in out:
            g.wire(out[rs], slot, out[rd], name)
    S = out
    widget(S['look'], 'value', fill(plan, film, look_of(plan, film)))
    widget(S['keep'], 'value', fill(plan, film, film.get('keep', plan.get('keep', KEEP))))
    widget(S['pic_text'], 'value', fill(plan, film, film['picture']))
    mp3 = film.get('mp3') or f"soundcolor_{slug}_{song_slug(track['title'])}.mp3"   # named by the song's title (user's choice); a song may name its own
    widget(S['song'], 'audio', mp3)
    widget(S['own_picture'], 'image', f'soundcolor_{slug}_{num}_picture.png')
    S['own_picture']['mode'] = 4   # bypassed until you want it (an empty Load Image stops the run)
    widget(S['pic_save'], 'filename_prefix', f'sound-color/{slug}/{num}-parts/{num}-picture')
    widget(S['turbo'], 'value', True)

    # lay the shared parts out on the left: what you touch in START HERE, the machinery under it
    sizes = {'look': [700, 520], 'keep': [700, 200], 'pic_text': [700, 300], 'song': [420, 160],
             'pic_save': [560, 560], 'own_picture': [420, 420], 'make_picture': [420, 80]}
    # the picture as a frame of the film: in segment 1, at the frame you choose (lazy: off = not computed)
    f0, f1 = segs[0]
    last = f1 - f0 - 1
    land = last if film.get('land') == 'end' else 0   # "land": "end" = the opening arrives on the scene picture
    S['own_picture']['title'] = 'Your own CHARACTER picture (used only when "Make the picture here" is false)'
    S['scene_picture'] = g.add(proto['own_picture'], title='A SCENE picture of your own to pin into segment 1 (optional; Ctrl+B to switch on)')
    S['scene_picture']['properties']['sc'] = 'scene_picture'
    S['scene_picture']['mode'] = 4
    widget(S['scene_picture'], 'image', f'soundcolor_{slug}_{num}_scene.png')
    S['first_on'] = g.add(proto['make_picture'], title='Pin the scene picture into segment 1 (needs the scene picture switched on)')
    S['first_on']['properties']['sc'] = 'first_on'
    widget(S['first_on'], 'value', False)
    S['first_guide'] = g.add(add_guide_proto(), title=f'Frame of segment 1 that IS the scene picture (0 = very first frame, {last} = its last)')
    widget(S['first_guide'], 'frame_idx', land)
    sw = g.add(proto['picture'], title='Segment 1 with or without the picture as a frame')
    for x in sw['inputs'][1:] + sw['outputs']:
        x['type'] = 'CONDITIONING'
    sw['properties']['sc'] = 'first_switch'
    S['first_switch'] = sw
    g.wire(S['first_on'], 0, sw, 'switch')
    g.wire(S['vae'], 0, S['first_guide'], 'vae')
    g.wire(S['scene_picture'], 0, S['first_guide'], 'image')
    g.wire(S['first_guide'], 0, sw, 'on_true')
    S['chain_on'] = g.add(proto['make_picture'], title='Chain the shots: each starts on the last frame of the one before (false = fresh starts)')
    S['chain_on']['properties']['sc'] = 'chain_on'
    widget(S['chain_on'], 'value', film.get('chain', True))
    sizes.update({'first_on': [420, 80], 'first_guide': [420, 190], 'scene_picture': [420, 420], 'chain_on': [420, 80]})
    for r, wh in sizes.items():
        S[r]['size'] = wh

    def stack(x, y, roles, gap=60):
        for r in roles:
            if r in S:
                S[r]['pos'] = [x, y]
                y += S[r].get('size', [300, 120])[1] + gap
        return y
    start_bottom = max(stack(-2700, -400, ['look', 'keep']),
                       stack(-1940, -900, ['song', 'pic_text', 'make_picture', 'own_picture', 'chain_on']),
                       stack(-1180, -900, ['pic_save', 'scene_picture', 'first_on', 'first_guide', 'pic_noise', 'size', 'noise', 'turbo']))
    mach_top = start_bottom + 160
    for i, col in enumerate([['unet', 'clip', 'vae', 'audio_vae', 'model_note'], ['lora', 'model', 'steps', 'steps_full', 'steps_turbo'],
                             ['sampler', 'scheduler', 'seg_pre', 'pic_prompt', 'picture', 'first_switch'], ['pic_h3'],
                             ['pic_guider', 'pic_sampler', 'pic_decode', 'pic_first']]):
        stack(-2700 + i * 680, mach_top + 60, col)

    cols, col_w, row_h = 4, 2400, 1250
    # each segment: its text and timing, then H3, then sampling, then trim/save/stitch
    seg_cols = [(0, ['seg.text', 'seg.prompt', 'seg.not', 'seg.gate', 'seg.audio']), (700, ['seg.h3', 'seg.from', 'seg.guide', 'seg.chain']),
                (1160, ['seg.guider', 'seg.sampler', 'seg.decode', 'seg.video']), (1620, ['seg.trim', 'seg.cat', 'seg.save'])]
    seg_size = {'seg.text': [620, 330], 'seg.save': [480, 420]}
    groups = []
    running = None
    prev = None   # (decode node, frames used, frames made) of the segment before
    seg_names = []
    for k, (f0, f1) in enumerate(segs):
        frames = f1 - f0
        start, dur = f0 / FPS, frames / FPS
        L = gen_length(frames)
        text = texts[min(len(texts) - 1, k * len(texts) // len(segs))]
        text = '\n'.join(cast_for(plan, film, text) + [text])
        if k:
            text = CONTINUE + '\n' + text
        text = fill(plan, film, text).replace('{demons}', 'dark shapes')
        ox, oy = 600 + (k % cols) * col_w, -900 + (k // cols) * row_h
        s = {}
        for r, n in proto_seg.items():
            if k == 0 and r in ('seg.not', 'seg.gate', 'seg.cat'):
                continue
            s[r] = g.add(n, title=n.get('title') if r != 'seg.text' else f'Segment {k + 1:02d}: what happens ({clock(start)} to {clock(start + dur)})')
            if r in seg_size:
                s[r]['size'] = list(seg_size[r])
        if k:
            s['seg.from'] = g.add(proto['pic_first'], title=f'The frame segment {k:02d} ended on')
            s['seg.guide'] = g.add(add_guide_proto(), title='Start this segment on that frame')
            s['seg.chain'] = g.add(proto['picture'], title='Chained or fresh start')
            for x in s['seg.chain']['inputs'][1:] + s['seg.chain']['outputs']:
                x['type'] = 'CONDITIONING'
            for r in ('seg.from', 'seg.guide', 'seg.chain'):
                s[r]['properties']['sc'] = r
        credit = k == len(segs) - 1
        for cx, roles in seg_cols:
            y = oy + 40
            for r in roles:
                if r in s:
                    s[r]['pos'] = [ox + cx, y]
                    y += s[r].get('size', [300, 120])[1] + 70
        for src, slot, dst, name in seed_edges:
            rs, rd = src['properties'].get('sc', ''), dst['properties'].get('sc', '')
            if not rd.startswith('seg.') or rd not in s or dst is not proto_seg[rd]:
                continue  # the seed has two segments; copy the second one's wiring
            if rs.startswith('seg.'):
                if credit and (rs, rd) == ('seg.decode', 'seg.video'):
                    continue  # the last segment's frames pass through the end credit (wired below)
                if (rs, rd) == ('seg.h3', 'seg.guider'):
                    continue  # the conditioning goes through a first-frame switch (wired below)
                if src is not proto_seg.get(rs):
                    continue  # wiring from the seed's first segment: done by hand below
                if rs in s:
                    g.wire(s[rs], slot, s[rd], name)
            elif rs == 'song' and rd == 'seg.cat':
                continue      # only the last stitch carries the song
            elif rs in S:
                g.wire(S[rs], slot, s[rd], name)
        if k == 0:
            g.wire(s['seg.prompt'], 0, s['seg.h3'], 'prompt')
            g.wire(s['seg.h3'], 0, S['first_guide'], 'positive')
            g.wire(s['seg.h3'], 1, S['first_guide'], 'latent')
            g.wire(s['seg.h3'], 0, S['first_switch'], 'on_false')
            g.wire(S['first_switch'], 0, s['seg.guider'], 'conditioning')
        else:
            g.wire(running, 0, s['seg.not'], 'value')
            g.wire(running, 0, s['seg.cat'], 'videos.video0')
            # chain: this segment's first frame is the frame the one before would have shown next
            pdec, pframes, pmade = prev
            widget(s['seg.from'], 'batch_index', min(pframes, pmade - 1))
            widget(s['seg.from'], 'length', 1)
            g.wire(pdec, 0, s['seg.from'], 'image')
            g.wire(s['seg.h3'], 0, s['seg.guide'], 'positive')
            g.wire(s['seg.h3'], 1, s['seg.guide'], 'latent')
            g.wire(S['vae'], 0, s['seg.guide'], 'vae')
            g.wire(s['seg.from'], 0, s['seg.guide'], 'image')
            g.wire(S['chain_on'], 0, s['seg.chain'], 'switch')
            g.wire(s['seg.h3'], 0, s['seg.chain'], 'on_false')
            g.wire(s['seg.guide'], 0, s['seg.chain'], 'on_true')
            g.wire(s['seg.chain'], 0, s['seg.guider'], 'conditioning')
        prev = (s['seg.decode'], frames, L)
        if credit:
            card_bottom = end_card(g, plan, film, track, s['seg.decode'], s['seg.video'], frames, L, ox, oy + row_h - 20)
        widget(s['seg.text'], 'value', text)
        widget(s['seg.h3'], 'length', L)
        widget(s['seg.audio'], 'start_index', round(start, 4))
        widget(s['seg.audio'], 'duration', round(L / FPS, 4))
        widget(s['seg.trim'], 'start_time', 0)
        widget(s['seg.trim'], 'duration', round(dur, 6))
        name = f'{num}-{k + 1:02d}'
        seg_names.append(name)
        widget(s['seg.save'], 'filename_prefix', f'sound-color/{slug}/{num}-parts/{name}')   # safety copies, out of the way
        s['seg.save']['title'] = f'Segment {k + 1:02d}: safety copy in {num}-parts'
        running = s['seg.cat'] if k else s['seg.trim']
        groups.append({'id': len(groups) + 2, 'title': f'Segment {k + 1:02d} · {clock(start)} to {clock(start + dur)}',
                       'bounding': [ox - 40, oy - 60, col_w - 200, row_h - 120], 'color': '#3f789e' if k % 2 else '#444',
                       'font_size': 24, 'flags': {}})
    groups[-1]['bounding'][3] = card_bottom - groups[-1]['bounding'][1]   # room for the end card under the last segment
    if len(segs) > 1:
        g.wire(S['song'], 0, running, 'complete_audio')
    fin = g.add(proto['final'], title=f'THE FILM: the whole song as ONE video, saves as {num}-FILM')
    widget(fin, 'filename_prefix', f'sound-color/{slug}/{num}-FILM')
    last = groups[-1]['bounding']
    fin['pos'] = [last[0] + last[2] + 100, last[1]]
    g.wire(running, 0, fin, 'video')
    note = g.add(proto['note'], title='Sound+Color: read me', size=[700, 440])
    note['pos'] = [-2700, -900]
    S['note'] = note
    total_gen = sum(gen_length(f1 - f0) for f0, f1 in segs) / FPS
    note_text = (
        f"## {track['title']} — the whole song, in one Run\n\n"
        f"**Before the first Run** put `{mp3}` (the whole song) in ComfyUI's **input** folder, "
        f"or upload it in **THE SONG**."
        + (f" Also put `{plan['film_by_mark']}` there once (the red mark on the end card; the same file for every song)." if plan.get('film_by_mark') else '')
        + "\n\n"
        f"**1. Check the style first.** Right-click **THE PICTURE** box and choose **Queue selected output nodes** "
        f"(or select it and press the run-selected button). Only the picture is made (a minute or two). "
        f"Don't like it? Edit **LOOK** or **PICTURE**, or change the number in **Picture seed**, and do it again.\n\n"
        f"**2. Run.** Press **Run**: the picture is reused, then {len(segs)} segments of {bars} bars are filmed in order "
        f"({total_gen / 60:.0f} minutes of footage, several hours on a 12 GB laptop) and stitched as they finish.\n\n"
        f"**3. Your video is ONE file:** `output/sound-color/{slug}/{num}-FILM_00001_.mp4`, the whole song with its sound. "
        f"The folder `{num}-parts` next to it only holds safety copies of each segment and the picture "
        f"(so a crash after hours does not lose everything); ignore or delete it.\n\n"
        f"**THE PICTURE is a character sheet**: just him (and anyone else in the song) on a plain background, in this song's "
        f"style. Every segment copies the character and the style from it; the places come from each segment's own text. "
        f"A picture of a whole scene here would pull every shot back to that scene.\n\n"
        f"**The shots are chained:** every segment starts on the exact frame the one before ended on, so the film flows on "
        f"instead of restarting. If the picture slowly degrades over a long film, set **Chain the shots** to false "
        f"(every segment then starts fresh).\n\n"
        f"**The end card:** as the film closes the picture dims and, centred, it reads A FILM BY / the name / MUSIC / the song / "
        f"its artists, for the last {CREDIT} seconds. Its boxes are under the last segment, titled **END CARD**; "
        f"you can edit the words there (keep the blank lines above them: they set the height).\n\n"
        f"**Your own character picture instead:** select **Your own CHARACTER picture**, press Ctrl+B to switch it on, "
        f"pick the file, and set **Make the picture here** to false.\n\n"
        f"**A scene picture you already have:** select **A SCENE picture of your own**, press Ctrl+B, pick the file, and set "
        f"**Pin the scene picture into segment 1** to true. Segment 1 then shows exactly that picture at the frame in the box "
        f"under it (now {land}; 0 = the film starts on it, {last} = segment 1 ends on it). Only segment 1 uses it.\n\n"
        f"**Put it on the site:** upload `{num}-FILM_00001_.mp4` to `incoming/{slug}` on GitHub.\n\n"
        f"Out of memory? Lower **megapixels** in **Film size** to 0.3.")
    widget(note, list(note['widgets_values_named'])[0], note_text)
    for r, title in (('song', f'THE SONG: {mp3} (the whole mp3)'),):
        S[r]['title'] = title
    links = g.finish()
    groups.insert(0, {'id': 1, 'title': 'START HERE: the song, the look, the picture', 'bounding': [-2740, -1000, 2200, start_bottom + 1040],
                      'color': '#8a5a2b', 'font_size': 28, 'flags': {}})
    groups.insert(1, {'id': len(groups) + 2, 'title': 'The machinery (shared by every segment: no need to touch)',
                      'bounding': [-2740, mach_top, 3240, 2200], 'color': '#444', 'font_size': 24, 'flags': {}})
    wf = {k: v for k, v in seed.items() if k not in ('nodes', 'links', 'groups')}
    wf.update({'id': str(uuid.uuid5(uuid.NAMESPACE_URL, f'sound-color/{slug}/{num}')), 'revision': 0, 'last_node_id': g.next_id - 1,
               'last_link_id': len(links), 'nodes': g.nodes, 'links': links, 'groups': groups})
    wf['extra'] = {'ds': {'scale': 0.35, 'offset': [3000, 1200]}}
    # named by the song, with a version: meridian01.json, then meridian02.json ... Older versions are
    # kept (user's choice); a rebuild that changes nothing makes no new file. latest.json tells the
    # site which file is the newest for each song.
    folder = ROOT / 'comfy' / slug
    folder.mkdir(parents=True, exist_ok=True)
    name = song_slug(track['title'])
    done = sorted(int(m.group(1)) for f in folder.glob(f'{name}*.json') if (m := re.fullmatch(re.escape(name) + r'(\d+)\.json', f.name)))
    text = json.dumps(wf, indent=1, ensure_ascii=False)
    dest = folder / f'{name}{done[-1]:02d}.json' if done else None
    fresh = not (dest and dest.read_text() == text)
    if fresh:
        dest = folder / f'{name}{(done[-1] if done else 0) + 1:02d}.json'
        dest.write_text(text)
    index = folder / 'latest.json'
    latest = json.loads(index.read_text()) if index.exists() else {}
    latest[track['id']] = dest.name
    index.write_text(json.dumps(latest, indent=1, ensure_ascii=False) + '\n')
    print(f'{dest.relative_to(ROOT)}{"" if fresh else " (unchanged)"}: {track["title"]}, {len(segs)} segments of {bars} bars, {len(g.nodes)} nodes')
    return dest


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    slug, which = sys.argv[1], sys.argv[2]
    if which == 'all':
        plist = json.loads((ROOT / 'data' / 'lists' / f'{slug}.json').read_text())
        film = json.loads((ROOT / 'data' / 'comfy' / f'{slug}.json').read_text())['songs']
        for i, t in enumerate(plist['tracks'], 1):
            if t['id'] in film:
                build(slug, i)
    else:
        build(slug, int(which))
