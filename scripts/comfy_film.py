#!/usr/bin/env python3
"""Writes a ready-to-run ComfyUI workflow that films a whole song in one go.

    python3 scripts/comfy_film.py rosa 1             # -> comfy/rosa/jaga-jaga01.json (the next build: jaga-jaga02.json)
    python3 scripts/comfy_film.py rosa all
    python3 scripts/comfy_film.py rosa 3 --resume 7  # -> comfy/rosa/resume/apres-minuit-from-07.json
    python3 scripts/comfy_film.py rosa 3 --resume 7 --parts "C:/ComfyUI/output/sound-color/rosa/03-parts"
    python3 scripts/comfy_film.py rosa 3 --stitch    # -> comfy/rosa/resume/apres-minuit-stitch.json (every segment done, no film)

The workflow (local MiniMax H3, no credits) does everything after one Run:
  1. makes the reference picture from the song's LOOK and PICTURE text
     (a fixed seed, so it is made once and then reused; Run just that box first
     to check the style before the long run),
  1b. makes the lead's reference sheet (front, side, back, drawn in the song's own style)
     and a storyboard still for each segment after the first (its place and first cut),
  2. cuts the whole song into bar-aligned segments of about 9.5 s, and films
     each one with the picture as <Picture 1> and that stretch of the song as
     <Audio 1> and the sheet as <Picture 2> to <Picture 4>, each starting on its own still
     (independent shots: no drift, any one can be redone), saving each segment as NN-KK,
  3. stitches the segments, frame-exact, over the whole song and saves the film.
Each segment is stitched in before the next one starts (a gate on its prompt
waits for the stitch), so memory stays at about two segments' frames.

A crash (often out of memory) loses only the segment it was filming:
  - the film's seed is fixed, so if ComfyUI is still running, pressing Run again
    reuses every segment it already finished and goes on from there;
  - if ComfyUI itself died, --resume K writes a second workflow that loads
    segments 1..K-1 from the NN-parts folder instead of filming them again and
    films K onwards. Every segment also saves the exact frame the next one starts
    on (NN-KK-next) so the resumed film joins without a seam. A run made before
    that frame was saved resumes from the last frame of part K-1 instead
    (found automatically with --parts, or forced with --seam last), filming one
    extra frame and trimming it so the join is still frame-exact.
  --parts DIR  the NN-parts folder on your computer: picks the newest copy of
               each file (_00001_, _00002_ ...) and checks they are all there.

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

STILL = ("This shot opens on its storyboard still, already set as its very first frame: start from exactly that picture "
         "and move on into what happens below.")

# "start": "flow" (user, 2026-12-24: the film should look as continuous as possible, and fights should be choreographed
# like anime): each segment is given the last OVERLAP frames of the one before, so it carries on the motion and not only
# the picture (they are trimmed off again), and it lands on its own key drawing: the picture its "LAND:" line describes.
OVERLAP = 22            # frames; H3 takes clips of 1, 5, 22, 39 ... frames as a guide
FLOW = ("This shot carries straight on from the shot before: its opening frames are already set and show how everyone and the "
        "camera are moving. Keep that exact motion, direction, pose and light going, without a cut or a jump, into what happens below.")
LANDS = ("The movement above leads naturally into this closing picture, already set as the shot's last frame; everything arrives in it "
         "in motion, without freezing: ")
LAND = re.compile(r'\s*\bLAND:\s*')
FIGHT = re.compile(r'^\s*FIGHT\b[:.]?\s*', re.I)   # a segment that opens with this is filmed at the full steps, without the turbo LoRA

# the lead's reference sheet: three pictures made once (front, side, back) by comfy/<slug>/sheetNN.json and put in
# ComfyUI's input folder; every shot gets them as <Picture 2> to <Picture 4>, so his look stops drifting
SHEET_VIEWS = (('front', 'from the front'), ('side', 'from his left side, in profile'), ('back', 'from behind'))
SHEET = ("<Picture 2>, <Picture 3> and <Picture 4> show the man from the front, the side and the back: copy his face, build, "
         "hat, clothes, armband and gear from them exactly, but never their plain background, their pose or their drawing style; "
         "the drawing style is <Picture 1>'s.")
# the sheets are drawn in the song's own style (user, 2026-12-11: sheets in a neutral reference style pulled the
# characters out of the film's look), so they only fix the design, not a second style
SHEET_FRAME = ("THIS PICTURE: a character reference picture for this film, drawn in exactly the film's own style, medium, texture, "
               "palette and light described above, as if it were a frame of the film: crisp clear shapes, every part of the outfit "
               "and gear easy to read, on a plain empty background in the film's palette with nothing else in the frame. "
               "Full body from head to feet, the whole figure in frame with space around it, standing upright and relaxed, "
               "arms held a little away from the body. Only him. No text, no lettering.")
SHEET_SIZE = (768, 1344)   # portrait: a full standing figure
# a featured character's sheet (user, 2026-12-11: the Artist got a hat and the dog's sheet came out as a man, so the
# subject comes first, the pose suits people and animals alike, and nothing of the man leaks in)
CAST_FRAME = ("THIS PICTURE: a character reference picture for this film, drawn in exactly the film's own style, medium, "
              "texture, palette and light described above, as if it were a frame of the film: crisp clear shapes, every part of "
              "{label}'s look easy to read, the whole body in frame with space around it, in a calm natural three-quarter view, "
              "on a plain empty background in the film's palette. Only {label}, nobody and nothing else. {kind} No text, no lettering.")
CAST_PERSON = ("None of the man's gear: no conical hat, no cloak, no katana, no red armband, no ear cuff, "
               "and no hat at all unless the description below gives one. Only the face is in shadow: ears, neck and any bare skin keep their own natural skin tone.")
CAST_ANIMAL = "An animal, not a person: no people, no clothes, no hat; only the animal itself, in a natural pose for it."
CAST_VEHICLE = "A vehicle on its own: no people in or around it; the whole vehicle in a three-quarter view from the front."
VEHICLE = re.compile(r'\b(suv|car|truck|motorbike|boat|ship|plane|train)\b', re.I)
ANIMAL = re.compile(r'\b(dog|cat|owl|bird|horse|fox|wolf|animal|creature|kraken)\b', re.I)
MAX_REFS = 9               # H3 takes up to 9 reference pictures
# series characters (data/comfy/characters.json) that get a reference sheet whenever a song's cast uses them
SHEET_CAST = ('alchemist', 'artist', 'healer', 'valkyrie', 'dj', 'dog')
TAKE = re.compile(r'^\s*ONE TAKE\b[:.]?\s*', re.I)   # a segment that opens with this carries straight on, unbroken
TAKE_LINE = "One unbroken take: the camera never cuts in this shot; it moves continuously from the first frame to the last."


def label_of(desc):
    """'HIS BEST FRIEND, THE ALCHEMIST: a pure black...' -> 'HIS BEST FRIEND, THE ALCHEMIST'."""
    m = re.match(r"\s*([A-Z][A-Z0-9 ,'’-]*[A-Z])", desc)
    return m.group(1) if m else 'THIS CHARACTER'


def cast_sheets(plan, film):
    """Everyone featured in this song who gets a reference sheet: [(key, label, description, regex)].
    Automatic for the series characters in SHEET_CAST (by their {placeholder} in the song's cast) and the Agent;
    a song adds its own with "sheets": [cast regex, ...] (creatures, enemies). Crowds never get one: they must vary."""
    out = []
    names = plan.get('sheet_cast', SHEET_CAST)
    for rx, desc in film.get('cast', {}).items():
        named = [n for n in names if '{' + n + '}' in desc]
        if named:
            key = named[0]
            text = fill(plan, film, plan[key])
            if film.get('sheet_extra', {}).get(key):   # what they wear or carry in this song only (One More Rush: mission kit)
                text += ' ' + fill(plan, film, film['sheet_extra'][key])
        elif rx in film.get('sheets', []):
            key = re.sub(r'[^a-z]+', '-', label_of(desc).lower()).strip('-')
            text = fill(plan, film, desc)
        else:
            continue
        if all(k != key for k, *_ in out):
            out.append((key, label_of(text), text, rx))
    if plan.get('agent'):
        out.append(('agent', label_of(plan['agent']), plan['agent'], r'\b(early flashbacks?|the agent)\b'))
    if plan.get('suv') and plan.get('sheet_suv', True):   # his SUV, drawn in the song's style (user, 2026-12-11: retro-futuristic)
        out.append(('suv', 'HIS SUV', 'HIS SUV: ' + plan['suv'], r'\bsuv\b'))
    return out

# shots where his usual gear must not be forced on him: the Agent (early flashbacks) and bare-body shots
NO_SHEET = r'\b(early flashbacks?|the agent|body bare|bare[- ]?(body|chest|chested)|naked|shirtless)\b'

KEEP = ("<Picture 1> is only a character sheet: copy the man's design and the drawing style from it. Never show its blank background or its pose; "
        "he stands still only where the text says so. "
        "His cloak is short and hangs over his left shoulder only, never a full cape. "
        "The place, the action and the camera are only what the text below says, and the place changes from shot to shot. "
        "Pace is mixed: often he stands still or walks; he runs only where the text says so, and then it is a real, fast run: long strides, arms pumping, the ground and background rushing past, never slow-motion running or running in place. The camera keeps moving. "
        "<Audio 1> is the music: everything moves and every cut lands on its beat. "
        "No text, no lettering, no subtitles, no speech.")


def segments(length, bpm, downbeat, bars=None):
    """Bar-aligned segment edges in frames: [(start_frame, end_frame), ...]. bars: a song's own segment length."""
    bar = 240 / bpm
    bars = bars or min((2, 4, 8), key=lambda n: abs(n * bar - TARGET) + (100 if n * bar > 13 else 0))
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


def ref_slots(node, n):
    """Give an H3 node ref_images.ref_image_0 .. _n (the autogrow input grows a slot per picture)."""
    ins = node['inputs']
    have = [i['name'] for i in ins]
    at = max(k for k, i in enumerate(ins) if i['name'].startswith('ref_images.'))
    for j in range(n + 1):
        name = f'ref_images.ref_image_{j}'
        if name not in have:
            at += 1
            ins.insert(at, {'localized_name': f'ref_image_{j}', 'name': name, 'shape': 7, 'type': 'IMAGE', 'link': None})


def first_cut(text):
    """The setting and the first cut of a segment: what its storyboard still shows."""
    return re.split(r'\bCUT 2\b', text)[0].strip()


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


def load_video(name):
    """Load Video; "<path> [output]" reads from ComfyUI's output folder."""
    return mk('LoadVideo', [('file', 'COMBO', 'w')], 'VIDEO', {'file': name, 'upload': 'video'}, (420, 120))


def video_frames():
    node = mk('GetVideoComponents', [('video', 'VIDEO', '')], 'IMAGE', size=(300, 150))
    node['outputs'] = [{'localized_name': n, 'name': n, 'type': t, 'links': []}
                       for n, t in (('images', 'IMAGE'), ('audio', 'AUDIO'), ('fps', 'FLOAT'), ('bit_depth', 'COMBO'), ('color_space', 'COMBO'))]
    return node


def scan_parts(folder, num):
    """The newest copy of each file in an NN-parts folder: {'03-07': '03-07_00002_.mp4', ...}."""
    d = Path(folder)
    if not d.is_dir():
        raise SystemExit(f'--parts: no folder {folder}')
    best = {}
    for f in d.iterdir():
        m = re.fullmatch(rf'({num}-(?:\d\d(?:-next)?|picture))_(\d+)_\.(mp4|png)', f.name)
        if m and (m[1] not in best or int(m[2]) > best[m[1]][0]):
            best[m[1]] = (int(m[2]), f.name)
    return {k: v[1] for k, v in best.items()}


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
    if plan.get('armband'):   # user's choice of 2026-12-11: in every shot, not only where a segment names it
        lines.append(f"HIS ARMBAND: {plan['armband']}")
    if plan.get('stature'):
        lines.append(f"HIS HEIGHT: {plan['stature']}")
    if film.get('kit'):   # what he wears over his usual look in this song only (user, 2026-12-18: One More Rush's mission kit)
        lines.append(f"HIS KIT IN THIS FILM: {film['kit']}")
    if plan.get('skin'):   # user, 2026-12-12: only the face is in shadow; head, ears and neck keep their skin tone
        lines.append(f"SKIN: {plan['skin']}")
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
    if plan.get('dance_hat'):   # user's feedback of 2026-12-11: his brim was hitting his partners' faces, so no hat on his head when he dances close
        cast.setdefault(r'\b(danc\w*|kizomba|slow dances?|embrace)\b', f"HIS HAT WHEN HE DANCES: {plan['dance_hat']}")
    if plan.get('agent'):   # "early flashback" means who he was before the Rōnin; a plain "flashback" keeps the Rōnin
        cast.setdefault(r'\b(early flashbacks?|the agent)\b',
                        "EARLY FLASHBACK: in this shot he is not yet the Rōnin; he is " + plan['agent'] +
                        " This replaces the man's hat, cloak, katana, armband and ear cuff in this shot only.")
    return [d for rx, d in cast.items() if re.search(rx, text, re.I)]


def load_plan(slug):
    """The shared characters and series rules (data/comfy/characters.json), then the playlist's
    own plan (data/comfy/<slug>.json), whose keys win."""
    shared = ROOT / 'data' / 'comfy' / 'characters.json'
    base = json.loads(shared.read_text()) if shared.exists() else {}
    base.pop('about', None)
    return {**base, **json.loads((ROOT / 'data' / 'comfy' / f'{slug}.json').read_text())}


def build(slug, number, resume=None, parts_dir=None, seam=None):
    plist = json.loads((ROOT / 'data' / 'lists' / f'{slug}.json').read_text())
    track = plist['tracks'][number - 1]
    tid = track['id']
    plan = load_plan(slug)
    film = plan['songs'].get(tid)
    if not film:
        raise SystemExit(f'data/comfy/{slug}.json has nothing for song {number} ({track["title"]}, {tid})')
    # the song's files are named by its title; a song's own "file" wins, so a Spotify rename
    # ('DJ Longchamp (Morena)') doesn't rename its workflows or its mp3
    fname = film.get('file') or song_slug(track['title'])
    # the series' motif shows at least once in every song: "must_show" is a regex
    # (Jaga Jaga has none and falls back to its "red")
    must = plan.get('must_show') or (r'\bred\b' if plan.get('red') else None)
    if must and not any(re.search(must, x, re.I) for x in [film.get('place', ''), film['picture'], *film['segments']]):
        raise SystemExit(f'song {number} ({track["title"]}): no segment, place or picture has the series motif ({must}); add it somewhere')
    # tempo and first downbeat: the song's own "bpm" / "downbeat" (measured from the full mp3) win
    # over data/analysis.json, which only hears Spotify's 30-second preview
    a = json.loads((ROOT / 'data' / 'analysis.json').read_text()).get(tid, {})
    length = track.get('ms', 0) / 1000 or a['length']
    segs, bars = segments(length, film.get('bpm') or a['bpm'], film.get('downbeat', a.get('downbeat', 0)), film.get('bars'))
    texts = film['segments']
    num = f'{number:02d}' + film.get('cut', '')   # "cut": "b" keeps a re-filmed song's files apart from its first film's
    R = resume or 0                      # 0 = a normal run; K = load parts 1..K-1, film K onwards
    if R and not 2 <= R <= len(segs):
        raise SystemExit(f'--resume takes a segment from 2 to {len(segs)} (segment 1 has nothing to resume from)')
    found = scan_parts(parts_dir, num) if parts_dir else {}

    def saved(name, ext):
        """A file the earlier run saved in NN-parts, as Load Video / Load Image can read it from the output folder."""
        if parts_dir and name not in found:
            raise SystemExit(f'{parts_dir} has no {name}_NNNNN_.{ext}: resume from an earlier segment')
        return f'sound-color/{slug}/{num}-parts/{found.get(name, name + "_00001_." + ext)} [output]'
    if R:
        seam = seam or ('last' if parts_dir and f'{num}-{R - 1:02d}-next' not in found else 'png')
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
    mp3 = film.get('mp3') or f"soundcolor_{slug}_{fname}.mp3"   # named by the song's title (user's choice); a song may name its own
    widget(S['song'], 'audio', mp3)
    widget(S['own_picture'], 'image', f'soundcolor_{slug}_{num}_picture.png')
    S['own_picture']['mode'] = 4   # bypassed until you want it (an empty Load Image stops the run)
    widget(S['pic_save'], 'filename_prefix', f'sound-color/{slug}/{num}-parts/{num}-picture')
    widget(S['turbo'], 'value', True)
    # a fixed seed (one per song): pressing Run again after a crash reuses every segment ComfyUI already finished
    widget(S['noise'], 'noise_seed', uuid.uuid5(uuid.NAMESPACE_URL, f'sound-color/{slug}/{tid}').int % 2 ** 48)
    widget(S['noise'], 'control_after_generate', 'fixed')
    S['noise']['title'] = 'Seed for the film (fixed, so Run after a crash goes on where it stopped; a new number = a new film)'
    if R:   # the picture the first run made, from NN-parts, instead of making it again
        widget(S['make_picture'], 'value', False)
        S['own_picture']['mode'] = 0
        widget(S['own_picture'], 'image', saved(f'{num}-picture', 'png'))
        S['pic_save']['mode'] = 4

    # lay the shared parts out on the left: what you touch in START HERE, the machinery under it
    sizes = {'look': [700, 520], 'keep': [700, 200], 'pic_text': [700, 300], 'song': [420, 160],
             'pic_save': [560, 560], 'own_picture': [420, 420], 'make_picture': [420, 80]}
    # the picture as a frame of the film: in segment 1, at the frame you choose (lazy: off = not computed)
    f0, f1 = segs[0]
    last = f1 - f0 - 1
    land = last if film.get('land') == 'end' else 0   # "land": "end" = the opening arrives on the scene picture
    S['own_picture']['title'] = 'Your own CHARACTER picture (used only when "Make the picture here" is false)'
    if not R:   # segment 1 only: not there when resuming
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
    # how each shot after the first starts: "still" (default) = on its own storyboard still, so shots are filmed
    # independently and a bad one can be redone alone; "chain" = on the last frame of the shot before
    start_mode = film.get('start', plan.get('start', 'still'))
    if start_mode not in ('still', 'chain', 'flow'):
        raise SystemExit(f'"start" is "still", "chain" or "flow", not {start_mode!r}')
    flow = start_mode == 'flow'
    # the lead's own three-view sheet is off by default (user, 2026-12-11: the characters looked and felt more like the
    # described art style before the extra pictures; the song's PICTURE already shows him in its style); "sheet": true turns it on
    use_sheet = plan.get('sheet', False) and bool(plan.get('man'))
    no_sheet = plan.get('no_sheet', NO_SHEET)
    # everyone else featured in this song who gets a reference sheet (one view each, in the song's style), made in the same Run
    cast = [c for c in cast_sheets(plan, film) if re.search(c[3], ' '.join(texts), re.I)] if plan.get('cast_sheets', True) else []
    n_views = len(SHEET_VIEWS) if use_sheet else 0
    sheet_x, sheet_y = -2900 - (n_views + len(cast)) * 620, -900
    if use_sheet:   # made here in the same Run by default; or his three pictures of your own from the input folder
        made = sheet_views(g, S, proto, plan, film, slug, num, sheet_x, sheet_y)
        S['make_sheet'] = g.add(proto['make_picture'], title='Make his reference sheet here (false = use your own three pictures below)')
        S['make_sheet']['properties']['sc'] = 'make_sheet'
        widget(S['make_sheet'], 'value', True)
        for view, how in SHEET_VIEWS:
            own = g.add(proto['own_picture'], title=f'Your own picture of him {how} (used only when "Make his reference sheet" is false; Ctrl+B to switch on)', mode=4)
            own['properties']['sc'] = f'own_sheet_{view}'
            widget(own, 'image', f'soundcolor_{slug}_sheet_{view}.png')
            own['size'] = [420, 420]
            S[f'own_sheet_{view}'] = own
            sw = g.add(proto['picture'], title=f'His sheet {view}: made here or your own')
            sw['properties']['sc'] = f'sheet_{view}'
            g.wire(S['make_sheet'], 0, sw, 'switch')
            g.wire(made[view], 0, sw, 'on_true')
            g.wire(own, 0, sw, 'on_false')
            S[f'sheet_{view}'] = sw
        # THE PICTURE stays as it was before the sheets: text only, so it sets the song's look on its own
    S['chain_on'] = g.add(proto['make_picture'], title=(
        'Carry the motion on: each shot starts on the last frames of the one before (false = fresh starts)' if flow
        else 'Pin each shot\'s storyboard still as its first frame (false = shots start from the text alone)' if start_mode == 'still'
        else 'Chain the shots: each starts on the last frame of the one before (false = fresh starts)'))
    S['chain_on']['properties']['sc'] = 'chain_on'
    widget(S['chain_on'], 'value', film.get('chain', True))
    if flow:
        S['land_on'] = g.add(proto['make_picture'], title='Land each shot on its key drawing (false = let the shots end freely)')
        S['land_on']['properties']['sc'] = 'land_on'
        widget(S['land_on'], 'value', True)
    if any(FIGHT.match(x) for x in texts):   # the turbo LoRA smears fast motion first, so the fights can skip it
        S['fight_full'] = g.add(proto['turbo'], title='Film the FIGHTS at full quality (20 steps, no turbo; about 4 to 5x slower for those shots; false = turbo)')
        widget(S['fight_full'], 'value', True)
        S['fight_model'] = g.add(proto['model'], title='Fights: the full model or the turbo one')
        S['fight_steps'] = g.add(proto['steps'], title='Fights: steps')
        S['fight_scheduler'] = g.add(proto['scheduler'], title='Fights: scheduler')
        for r in ('fight_full', 'fight_model', 'fight_steps', 'fight_scheduler'):
            S[r]['properties']['sc'] = r
        g.wire(S['fight_full'], 0, S['fight_model'], 'switch')
        g.wire(S['unet'], 0, S['fight_model'], 'on_true')
        g.wire(S['model'], 0, S['fight_model'], 'on_false')
        g.wire(S['fight_full'], 0, S['fight_steps'], 'switch')
        g.wire(S['steps_full'], 0, S['fight_steps'], 'on_true')
        g.wire(S['steps'], 0, S['fight_steps'], 'on_false')
        g.wire(S['unet'], 0, S['fight_scheduler'], 'model')
        g.wire(S['fight_steps'], 0, S['fight_scheduler'], 'steps')
    sizes.update({'land_on': [420, 80], 'fight_full': [420, 80], 'first_on': [420, 80], 'first_guide': [420, 190], 'scene_picture': [420, 420], 'chain_on': [420, 80]})
    for r, wh in sizes.items():
        if r in S:
            S[r]['size'] = wh

    def stack(x, y, roles, gap=60):
        for r in roles:
            if r in S:
                S[r]['pos'] = [x, y]
                y += S[r].get('size', [300, 120])[1] + gap
        return y
    start_bottom = max(stack(-2700, -400, ['look', 'keep']),
                       stack(-1940, -900, ['song', 'pic_text', 'make_picture', 'own_picture', 'chain_on', 'land_on', 'fight_full']),
                       stack(-1180, -900, ['pic_save', 'scene_picture', 'first_on', 'first_guide', 'pic_noise', 'size', 'noise', 'turbo']),
                       stack(-500, -900, ['make_sheet', 'own_sheet_front', 'own_sheet_side', 'own_sheet_back']))
    mach_top = start_bottom + 160
    for i, col in enumerate([['unet', 'clip', 'vae', 'audio_vae', 'model_note'], ['lora', 'model', 'steps', 'steps_full', 'steps_turbo'],
                             ['sampler', 'scheduler', 'seg_pre', 'pic_prompt', 'picture', 'first_switch'], ['pic_h3', 'fight_model', 'fight_steps', 'fight_scheduler'],
                             ['pic_guider', 'pic_sampler', 'pic_decode', 'pic_first', 'sheet_front', 'sheet_side', 'sheet_back']]):
        stack(-2700 + i * 680, mach_top + 60, col)

    cols, col_w, row_h = 4, 2400, 1250
    # each segment: its text and timing, then H3, then sampling, then trim/save/stitch
    seg_cols = [(0, ['seg.text', 'seg.prompt', 'seg.not', 'seg.gate', 'seg.audio']), (700, ['seg.h3', 'seg.from', 'seg.next', 'seg.guide', 'seg.chain', 'seg.land', 'seg.landed']),
                (1160, ['seg.guider', 'seg.sampler', 'seg.decode', 'seg.video']), (1620, ['seg.trim', 'seg.cat', 'seg.save'])]
    seg_size = {'seg.text': [620, 330], 'seg.save': [480, 420]}
    groups = []
    running = None
    prev = None   # (decode node, frames used, frames made) of the segment before
    seg_names = []

    cast_pic = {}
    for i, (key, label, desc, rx) in enumerate(cast):
        cast_pic[key] = pic_pass(g, S, proto, title=f'Sheet: {label.title()}', text=film['style'] + '\n' + CAST_FRAME.format(   # the style first, as the sheets the user liked (2026-12-12)
                                     label=label, kind=CAST_ANIMAL if ANIMAL.search(label) else CAST_VEHICLE if VEHICLE.search(label) else CAST_PERSON)
                                 + '\n' + desc,
                                 seed_key=f'sound-color/{slug}/cast/{key}', prefix=f'sound-color/{slug}/{num}-sheet/{key}',
                                 x=sheet_x + (n_views + i) * 620, y=sheet_y,
                                 size=None if ANIMAL.search(label) or VEHICLE.search(label) else SHEET_SIZE,   # an animal or a vehicle: landscape, like the film
                                 sc=f'cast.{key}')

    def ref_plan(txt, here):
        """The reference pictures after the song's picture (<Picture 1>) for a shot with this text, and the lines
        that tell H3 who is who: his sheet as 2 to 4 (unless the Agent or bare-bodied), then one per character in it."""
        nodes, lines = [], []
        if use_sheet and here:
            nodes += [S[f'sheet_{v}'] for v, _ in SHEET_VIEWS]
            lines.append(SHEET)
        for key, label, desc, rx in cast:
            if re.search(rx, txt, re.I) and len(nodes) + 1 < MAX_REFS:
                nodes.append(cast_pic[key])
                lines.append(f"<Picture {len(nodes) + 1}> shows {label} alone on a plain background: copy that design exactly "
                             f"whenever {label} is in the shot, but never its plain background, its pose or its drawing style.")
        return nodes, lines

    def refs(h3, nodes):
        if nodes:
            ref_slots(h3, len(nodes) + 1)
            for j, r in enumerate(nodes, 1):
                g.wire(r, 0, h3, f'ref_images.ref_image_{j}')

    # the storyboard: one still per clean cut after the first segment, laid out in rows above the segments; a segment that
    # opens with ONE TAKE has none: it carries straight on from the frame the one before ended on
    def raw_of(k):
        return texts[min(len(texts) - 1, k * len(texts) // len(segs))]
    board = [k for k in range(max(1, R - 1), len(segs)) if not TAKE.match(raw_of(k))] if start_mode == 'still' else []
    if flow:   # here the board holds the key drawing each segment lands on
        board = [k for k in range(max(0, R - 1), len(segs)) if LAND.search(raw_of(k))]
    per_row, still_w, still_h = 8, 620, 1100
    board_rows = -(-len(board) // per_row)
    board_top = -900 - board_rows * still_h - 300

    def make_still(k, text, nodes):
        i = board.index(k)
        return pic_pass(g, S, proto, title=f'Still {k + 1:02d} (segment {k + 1:02d} {"lands" if flow else "starts"} on it)', text=text,
                        seed_key=f'sound-color/{slug}/{tid}/still/{k + 1}', prefix=f'sound-color/{slug}/{num}-board/{num}-{k + 1:02d}',
                        x=600 + (i % per_row) * still_w, y=board_top + 100 + (i // per_row) * still_h,
                        refs=[S['picture']] + nodes, sc='still', look=S['look'])
    for k, (f0, f1) in enumerate(segs):
        frames = f1 - f0
        start, dur = f0 / FPS, frames / FPS
        ox, oy = 600 + (k % cols) * col_w, -900 + (k // cols) * row_h
        name = f'{num}-{k + 1:02d}'
        if k < R - 1:
            # resuming: this segment was filmed by the run that crashed; load its safety copy
            load = g.add(load_video(saved(name, 'mp4')), title=f'Segment {k + 1:02d}: loaded from {num}-parts (already filmed)')
            load['pos'] = [ox, oy + 40]
            if k:
                cat = g.add(proto_seg['seg.cat'], title=f'Stitch segment {k + 1:02d} on')
                cat['pos'] = [ox + 560, oy + 40]
                g.wire(running, 0, cat, 'videos.video0')
                g.wire(load, 0, cat, 'videos.video1')
            running = cat if k else load
            prev = (load, frames, None)
            seg_names.append(name)
            groups.append({'id': len(groups) + 2, 'title': f'Segment {k + 1:02d} · {clock(start)} to {clock(start + dur)} (already filmed)',
                           'bounding': [ox - 40, oy - 60, 1200, 400], 'color': '#3a5a3a', 'font_size': 24, 'flags': {}})
            continue
        # resuming from the last frame of a part (no saved next frame): film one frame earlier and trim it off
        still = k in board and not flow
        off = OVERLAP if flow and k else 1 if R and k == R - 1 and seam == 'last' and not still else 0
        L = gen_length(frames + off)
        raw = raw_of(k)
        here = not re.search(no_sheet, raw, re.I)
        take = bool(TAKE.match(raw))
        raw = TAKE.sub('', raw)
        fight = bool(FIGHT.match(raw))
        raw = FIGHT.sub('', raw)
        key_drawing = k in board and flow
        shot = LAND.sub('\n' + LANDS, raw) if flow else raw
        ref_nodes, ref_lines = ref_plan(raw, here)
        text = '\n'.join(cast_for(plan, film, raw) + ref_lines + [shot])
        if take:
            text = TAKE_LINE + '\n' + text
        if k:
            text = (STILL if still else FLOW if flow else CONTINUE) + '\n' + text
        text = fill(plan, film, text).replace('{demons}', 'dark shapes')
        if still:   # the still: this segment's place and first cut, as one frame of the film
            first = first_cut(raw)
            still_text = fill(plan, film, '\n'.join(
                ["One still frame from a film: the very first moment of the shot below, drawn in <Picture 1>'s style. "
                 "<Picture 1> is only a character sheet: copy the man's design and the drawing style from it, never its blank "
                 "background or its pose. A full scene, the place and the action as the text says. No text, no lettering."]
                + cast_for(plan, film, first) + ref_lines + [first])).replace('{demons}', 'dark shapes')
            still_first = make_still(k, still_text, ref_nodes)
        if key_drawing:   # the picture this segment lands on, drawn first, like an animator's key drawing
            land_text = LAND.split(raw, 1)[1]
            land_nodes, land_lines = ref_plan(land_text, here)
            key_still = make_still(k, fill(plan, film, '\n'.join(
                ["One key drawing from an animated film, a single instant in the middle of the action, drawn in <Picture 1>'s style. "
                 "<Picture 1> is only a character sheet: copy the characters' designs and the drawing style from it, never its blank "
                 "background or its pose. A full scene with exactly the camera angle, lens and composition the text gives. No text, no lettering."]
                + cast_for(plan, film, land_text) + land_lines + [land_text])).replace('{demons}', 'dark shapes'), land_nodes)
        s = {}
        for r, n in proto_seg.items():
            if k == 0 and r in ('seg.not', 'seg.gate', 'seg.cat'):
                continue
            s[r] = g.add(n, title=n.get('title') if r != 'seg.text' else f'Segment {k + 1:02d}: what happens ({clock(start)} to {clock(start + dur)})')
            if r in seg_size:
                s[r]['size'] = list(seg_size[r])
        if k and not still:
            s['seg.from'] = g.add(proto['pic_first'], title=f'The frame segment {k:02d} ended on')
            if flow:
                s['seg.from']['title'] = f'The last {OVERLAP} frames of segment {k:02d}: the motion to carry on'
            elif not (R and k == R - 1):   # saved, so a crash in this segment can resume exactly here
                s['seg.next'] = g.add(proto['pic_save'], title=f'Segment {k:02d}: the frame segment {k + 1:02d} starts on (for a resume)')
                s['seg.next']['properties']['sc'] = 'seg.next'
                widget(s['seg.next'], 'filename_prefix', f'sound-color/{slug}/{num}-parts/{num}-{k:02d}-next')
        if k:
            s['seg.guide'] = g.add(add_guide_proto(), title='Start this segment on its still' if still else 'Carry on from those frames' if flow else 'Start this segment on that frame')
            s['seg.chain'] = g.add(proto['picture'], title='Pinned still or text-only start' if still else 'Chained or fresh start')
            for x in s['seg.chain']['inputs'][1:] + s['seg.chain']['outputs']:
                x['type'] = 'CONDITIONING'
            for r in ('seg.guide', 'seg.chain') if still else ('seg.from', 'seg.guide', 'seg.chain'):
                s[r]['properties']['sc'] = r
            if not still:
                s['seg.from']['size'] = [300, 100]
        if key_drawing:
            s['seg.land'] = g.add(add_guide_proto(), title='Land this segment on its key drawing')
            s['seg.landed'] = g.add(proto['picture'], title='Landing on the drawing, or a free ending')
            for x in s['seg.landed']['inputs'][1:] + s['seg.landed']['outputs']:
                x['type'] = 'CONDITIONING'
            for r in ('seg.land', 'seg.landed'):
                s[r]['properties']['sc'] = r
        refs(s['seg.h3'], ref_nodes)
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
                rs = {'model': 'fight_model', 'scheduler': 'fight_scheduler'}.get(rs, rs) if fight else rs
                g.wire(S[rs], slot, s[rd], name)

        def to_guider(cond):
            """The segment's conditioning, by way of its key drawing (the last frame that is seen) when it has one."""
            if key_drawing:
                g.wire(cond, 0, s['seg.land'], 'positive')
                g.wire(s['seg.h3'], 1, s['seg.land'], 'latent')
                g.wire(S['vae'], 0, s['seg.land'], 'vae')
                g.wire(key_still, 0, s['seg.land'], 'image')
                widget(s['seg.land'], 'frame_idx', off + frames - 1)
                g.wire(S['land_on'], 0, s['seg.landed'], 'switch')
                g.wire(cond, 0, s['seg.landed'], 'on_false')
                g.wire(s['seg.land'], 0, s['seg.landed'], 'on_true')
                cond = s['seg.landed']
            g.wire(cond, 0, s['seg.guider'], 'conditioning')
        if k == 0:
            g.wire(s['seg.prompt'], 0, s['seg.h3'], 'prompt')
            g.wire(s['seg.h3'], 0, S['first_guide'], 'positive')
            g.wire(s['seg.h3'], 1, S['first_guide'], 'latent')
            g.wire(s['seg.h3'], 0, S['first_switch'], 'on_false')
            to_guider(S['first_switch'])
        else:
            g.wire(running, 0, s['seg.not'], 'value')
            g.wire(running, 0, s['seg.cat'], 'videos.video0')
            # chain: this segment's first frame is the frame the one before would have shown next
            pdec, pframes, pmade = prev
            if still:
                pass      # independent: it starts on its own still, not on the segment before
            elif flow:        # the last frames of the segment before, as they are in the film
                if pmade is None:   # resuming: from the finished part
                    comp = g.add(video_frames(), title=f'Segment {k:02d}: its frames')
                    comp['pos'] = [ox + 360, oy + 300]
                    g.wire(pdec, 0, comp, 'video')
                    pdec = comp
                widget(s['seg.from'], 'batch_index', pframes - OVERLAP)
                widget(s['seg.from'], 'length', OVERLAP)
                g.wire(pdec, 0, s['seg.from'], 'image')
            elif pmade is not None:
                widget(s['seg.from'], 'batch_index', min(pframes, pmade - 1))
                widget(s['seg.from'], 'length', 1)
                g.wire(pdec, 0, s['seg.from'], 'image')
                g.wire(s['seg.from'], 0, s['seg.next'], 'images')
            elif seam == 'png':   # resuming: the frame the crashed run saved for this segment
                pic = g.add(OWN_PICTURE, title=f'The frame segment {k + 1:02d} starts on (saved by the run that crashed)', mode=0)
                pic['properties']['sc'] = 'seg.from'
                widget(pic, 'image', saved(f'{num}-{k:02d}-next', 'png'))
                pic['pos'] = s['seg.from']['pos']
                g.nodes.remove(s['seg.from'])
                s['seg.from'] = pic
            else:                 # resuming from the last frame of the part before (this segment films it again, then trims it)
                tail = g.add(proto['seg.trim'], title=f'The end of segment {k:02d}')
                widget(tail, 'start_time', round(max(0, pframes - 2) / FPS, 6))
                widget(tail, 'duration', 0)
                g.wire(pdec, 0, tail, 'video')
                comp = g.add(video_frames(), title=f'Segment {k:02d}: its frames')
                g.wire(tail, 0, comp, 'video')
                widget(s['seg.from'], 'batch_index', 4095)   # the last one
                widget(s['seg.from'], 'length', 1)
                g.wire(comp, 0, s['seg.from'], 'image')
                tail['pos'], comp['pos'] = [ox + 360, oy + 40], [ox + 360, oy + 300]
            g.wire(s['seg.h3'], 0, s['seg.guide'], 'positive')
            g.wire(s['seg.h3'], 1, s['seg.guide'], 'latent')
            g.wire(S['vae'], 0, s['seg.guide'], 'vae')
            g.wire(still_first if still else s['seg.from'], 0, s['seg.guide'], 'image')
            g.wire(S['chain_on'], 0, s['seg.chain'], 'switch')
            g.wire(s['seg.h3'], 0, s['seg.chain'], 'on_false')
            g.wire(s['seg.guide'], 0, s['seg.chain'], 'on_true')
            to_guider(s['seg.chain'])
        prev = (s['seg.decode'], frames + off, L)
        if credit:
            card_bottom = end_card(g, plan, film, track, s['seg.decode'], s['seg.video'], frames + off, L, ox, oy + row_h - 20)
        widget(s['seg.text'], 'value', text)
        widget(s['seg.h3'], 'length', L)
        widget(s['seg.audio'], 'start_index', round(start - off / FPS, 4))
        widget(s['seg.audio'], 'duration', round(L / FPS, 4))
        widget(s['seg.trim'], 'start_time', round(off / FPS, 6))
        widget(s['seg.trim'], 'duration', round(dur, 6))
        name = f'{num}-{k + 1:02d}'   # (the wiring loop above reuses the name "name")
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
        (f"## RESUMING from segment {R:02d} of {len(segs)}\n\n"
         f"Segments 01 to {R - 1:02d} and the picture are loaded from `output/sound-color/{slug}/{num}-parts` (green boxes); "
         f"segment {R:02d} starts on " + (f"the last {OVERLAP} frames of segment {R - 1:02d}, so the motion carries on" if flow else "its storyboard still" if R - 1 in board else "the frame the crashed run saved for it" if seam == 'png' else
                                             f"the last frame of segment {R - 1:02d} (it films that frame again and trims it off)")
         + f". Just press **Run**: THE FILM is saved as a new `{num}-FILM` with the whole song, as usual. "
         f"Load Video / Load Image may show those file names in red (they are not in the input folder); that is fine.\n\n---\n\n"
         if R else '') +
        f"## {track['title']}: the whole song, in one Run\n\n"
        f"**Before the first Run** put `{mp3}` (the whole song) in ComfyUI's **input** folder, "
        f"or upload it in **THE SONG**."
        + (f" Also put `{plan['film_by_mark']}` there once (the red mark on the end card; the same file for every song)." if plan.get('film_by_mark') else '')
        + "\n\n"
        f"**Just press Run.** Everything is made in that one Run, with no stops to approve anything: his reference sheet"
        + (", the picture, a storyboard still for each segment, then" if board else ", the picture, then")
        + f" the {len(segs)} segments, stitched into the film. The checks below are optional.\n\n"
        f"**Optional: check the look first.** Right-click **THE PICTURE** (or one of **HIS SHEET** pictures) and choose "
        f"**Queue selected output nodes**: only that is made (a minute or two). Don't like it? Edit the text, or change the "
        f"number in its seed, and do it again. Run reuses what you already made.\n\n"
        + (f"**Optional: check the storyboard.** The purple **STORYBOARD** group above the segments has one still per segment "
           f"({board[0] + 1:02d} to {len(segs):02d}); each segment {'lands' if flow else 'starts'} on its still. To see them before the long run, click the group's title, "
           f"right-click a selected box and choose **Queue selected output nodes**; they land in `output/sound-color/{slug}/{num}-board`. "
           f"A still you don't like: change the number in its seed or its text and queue it again.\n\n" if board else '')
        + f"**The Run:** {len(segs)} segments of {bars} bars, filmed in order "
        f"({total_gen / 60:.0f} minutes of footage, several hours on a 12 GB laptop) and stitched as they finish.\n\n"
        f"**Your video is ONE file:** `output/sound-color/{slug}/{num}-FILM_00001_.mp4`, the whole song with its sound. "
        f"The folder `{num}-parts` next to it only holds safety copies of each segment and the picture "
        f"(so a crash after hours does not lose everything); keep it until the film is saved.\n\n"
        f"**It stopped partway (out of memory)?** If ComfyUI is still open, just press **Run** again: the seed is fixed, so "
        f"every segment it finished is reused and it goes on from the one that failed. If ComfyUI closed, run "
        f"`python3 scripts/comfy_film.py {slug} {number} --resume K --parts <the {num}-parts folder>` with K = the first "
        f"segment missing from `{num}-parts`, and open the workflow it writes: it loads the finished segments and films the rest.\n\n"
        f"**THE PICTURE is a character sheet**: just him (and anyone else in the song) on a plain background, in this song's "
        f"style. Every segment copies the character and the style from it; the places come from each segment's own text. "
        f"A picture of a whole scene here would pull every shot back to that scene.\n\n"
        + (f"**One continuous film:** every segment is given the last {OVERLAP} frames of the one before (they are trimmed off again), "
           f"so people and camera keep moving through the join, and it lands on its own key drawing from the storyboard, which "
           f"pulls the look back to the character sheets every few seconds. If shots seem to snap or morph into their last frame, set "
           f"**Land each shot on its key drawing** to false.\n\n"
           + (f"**The fights** are filmed at the full 20 steps without the turbo LoRA, which smears fast motion; that takes about 4 to 5 "
              f"times as long for those shots. For a quick look first, set **Film the FIGHTS at full quality** to false.\n\n" if 'fight_full' in S else '')
           if flow else
           f"**Each shot stands on its own:** every segment starts on its storyboard still and is filmed from it, the music "
           f"and its text, not from the end of the segment before, so his look can't drift over the film and a bad segment "
           f"can be redone alone: change its still (above) or the seed, and press Run; the others are reused. "
           f"The cut between segments lands on the bar.\n\n" if board else
           f"**The shots are chained:** every segment starts on the exact frame the one before ended on, so the film flows on "
           f"instead of restarting. If the picture slowly degrades over a long film, set **Chain the shots** to false "
           f"(every segment then starts fresh).\n\n")
        + (f"**Character sheets:** " + ', '.join(c[1].title() for c in cast) + f" each get one picture, drawn in this song's "
           f"style (the brown group on the far left), and the shots they are in copy them, so they look the same all film.\n\n"
           if cast else '')
        + (f"**His reference sheet:** every segment also gets three pictures of him (front, side, back, in the brown group on "
           f"the far left), so his face, hat, clothes and armband stay the same in every shot; early flashbacks and bare-body "
           f"shots leave them out. They are drawn in this song's own style, so they fit the film, and their seeds are fixed. To use drawings of your own "
           f"instead, set **Make his reference sheet here** to false, select the three **Your own picture of him** boxes, "
           f"press Ctrl+B and pick the files.\n\n" if use_sheet else '')
        + f"**The end card:** as the film closes the picture dims and, centred, it reads A FILM BY / the name / MUSIC / the song / "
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
    if use_sheet or cast:
        groups.append({'id': 0, 'title': 'REFERENCE SHEETS: ' + ('him from the front, side and back, then ' if use_sheet else '')
                       + 'the characters in this song, in its style (made in the same Run; the shots they are in copy them)',
                       'bounding': [sheet_x - 40, sheet_y - 100, (n_views + len(cast)) * 620 + 40, 2000], 'color': '#8a5a2b', 'font_size': 28, 'flags': {}})
    if board:
        groups.append({'id': len(groups) + 2, 'title': f'STORYBOARD: the still each segment {"lands" if flow else "starts"} on (made in the same Run; you can check these first)' if flow else 'STORYBOARD: the still each segment starts on (make and check these first)',
                       'bounding': [560, board_top, per_row * still_w + 40, board_rows * still_h + 160],
                       'color': '#6a4a8a', 'font_size': 28, 'flags': {}})
    groups.insert(0, {'id': 1, 'title': 'START HERE: the song, the look, the picture' + (', his reference sheet' if use_sheet else ''),
                      'bounding': [-2740, -1000, 2200 + (520 if use_sheet else 0), start_bottom + 1040],
                      'color': '#8a5a2b', 'font_size': 28, 'flags': {}})
    groups.insert(1, {'id': len(groups) + 2, 'title': 'The machinery (shared by every segment: no need to touch)',
                      'bounding': [-2740, mach_top, 3240, 2200], 'color': '#444', 'font_size': 24, 'flags': {}})
    for i, gp in enumerate(groups, 1):
        gp['id'] = i
    wf = {k: v for k, v in seed.items() if k not in ('nodes', 'links', 'groups')}
    wf.update({'id': str(uuid.uuid5(uuid.NAMESPACE_URL, f'sound-color/{slug}/{num}')), 'revision': 0, 'last_node_id': g.next_id - 1,
               'last_link_id': len(links), 'nodes': g.nodes, 'links': links, 'groups': groups})
    wf['extra'] = {'ds': {'scale': 0.35, 'offset': [3000, 1200]}}
    if R:   # a resume workflow is a one-off, kept out of git (.gitignore): resume/<song>-from-KK.json
        dest = ROOT / 'comfy' / slug / 'resume' / f'{fname}-from-{R:02d}.json'
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(json.dumps(wf, indent=1, ensure_ascii=False))
        print(f'{dest.relative_to(ROOT)}: {track["title"]}, {len(segs)} segments of {bars} bars, {len(g.nodes)} nodes')
        return dest
    # named by the song, with a version: meridian01.json, then meridian02.json ... Older versions are
    # kept (user's choice); a rebuild that changes nothing makes no new file. latest.json tells the
    # site which file is the newest for each song.
    folder = ROOT / 'comfy' / slug
    folder.mkdir(parents=True, exist_ok=True)
    name = fname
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


def pic_pass(g, S, proto, *, title, text, seed_key, prefix, x, y, size=None, refs=(), sc='pass', look=None):
    """One 5-frame MiniMax H3 pass that makes a picture (text, seed and save in view; the rest folded away).
    size: (w, h), or None to follow Film size. refs: nodes whose output 0 is a reference picture, in order."""
    n = {}
    n['text'] = g.add(proto['pic_text'], title=f'{title}: what it shows', size=[560, 420])
    n['prompt'] = g.add(proto['pic_prompt'])
    n['h3'] = g.add(proto['pic_h3'], title=f'{title}: MiniMax H3 (5 frames)')
    n['noise'] = g.add(proto['pic_noise'], title=f'{title} seed (change the number for a new one)')
    n['guider'] = g.add(proto['pic_guider'])
    n['sampler'] = g.add(proto['pic_sampler'])
    n['decode'] = g.add(proto['pic_decode'])
    n['first'] = g.add(proto['pic_first'])
    n['save'] = g.add(proto['pic_save'], title=title.upper(), size=[560, 640 if size and size[1] > size[0] else 380])
    for r, node in n.items():
        node['properties']['sc'] = f'{sc}.{r}'
    widget(n['text'], 'value', text)
    if look is not None:
        g.wire(look, 0, n['prompt'], 'string_a')
    g.wire(n['text'], 0, n['prompt'], 'string_b')
    for src in ('clip', 'vae', 'audio_vae'):
        g.wire(S[src], 0, n['h3'], src)
    g.wire(n['prompt'], 0, n['h3'], 'prompt')
    if size:
        widget(n['h3'], 'width', size[0])
        widget(n['h3'], 'height', size[1])
    else:
        g.wire(S['size'], 0, n['h3'], 'width')
        g.wire(S['size'], 1, n['h3'], 'height')
    if refs:
        ref_slots(n['h3'], len(refs) - 1)
        for j, r in enumerate(refs):
            g.wire(r, 0, n['h3'], f'ref_images.ref_image_{j}')
    g.wire(S['model'], 0, n['guider'], 'model')
    g.wire(n['h3'], 0, n['guider'], 'conditioning')
    g.wire(n['noise'], 0, n['sampler'], 'noise')
    g.wire(n['guider'], 0, n['sampler'], 'guider')
    g.wire(S['sampler'], 0, n['sampler'], 'sampler')
    g.wire(S['scheduler'], 0, n['sampler'], 'sigmas')
    g.wire(n['h3'], 1, n['sampler'], 'latent_image')
    g.wire(n['sampler'], 0, n['decode'], 'samples')
    g.wire(S['vae'], 0, n['decode'], 'vae')
    g.wire(n['decode'], 0, n['first'], 'image')
    g.wire(n['first'], 0, n['save'], 'images')
    widget(n['noise'], 'noise_seed', uuid.uuid5(uuid.NAMESPACE_URL, seed_key).int % 2 ** 48)
    widget(n['noise'], 'control_after_generate', 'fixed')
    widget(n['save'], 'filename_prefix', prefix)
    for r in ('text', 'noise', 'save'):
        n[r]['pos'] = [x, y]
        y += n[r]['size'][1] + 60
    for r in ('prompt', 'h3', 'guider', 'sampler', 'decode', 'first'):
        n[r]['pos'] = [x, y]
        n[r]['flags'] = {'collapsed': True}
        y += 50
    return n['first']


def sheet_views(g, S, proto, plan, film, slug, num, x0, y0):
    """The lead's reference sheet, made in the workflow (fixed seeds and the same text in every film, so it comes out
    the same each time): the front from his text, then the side and the back copying the front, so all three are the
    same man. Returns {view: the node whose output 0 is that picture}."""
    look = look_of(plan, {'style': film['style'], **({'man': film['man']} if 'man' in film else {})}) + '\n' + SHEET_FRAME
    if plan.get('hat_off'):
        look += f"\nHIS HAIR (hidden under the hat here): {plan['hat_off']}"
    label = plan.get('hero_label', 'THE MAN').lower()
    made, front, x = {}, None, x0
    for i, (view, how) in enumerate(SHEET_VIEWS):
        text = look + '\n' + (
            f"This view: {label} seen {how}." if not i else
            f"<Picture 1> is {label} from the front: draw exactly the same man, the same face, build, hat, clothes, armband "
            f"and gear, in the same drawing style, palette and light, on the same plain background. This view: {label} seen {how}, "
            f"the same relaxed upright stance.")
        made[view] = pic_pass(g, S, proto, title=f'His sheet: {how}', text=text, seed_key=f'sound-color/{slug}/sheet/{view}',
                              prefix=f'sound-color/{slug}/{num}-sheet/{view}', x=x, y=y0, size=SHEET_SIZE,
                              refs=[front] if front else (), sc=f'sheet.{view}')
        front = front or made[view]
        x += 620
    return made


def build_stitch(slug, number, parts_dir=None):
    """comfy/<slug>/resume/<song>-stitch.json: only stitches the finished segments in NN-parts (and the whole song)
    into NN-FILM, for a run that filmed every segment but stopped before the film was saved. Films nothing."""
    plist = json.loads((ROOT / 'data' / 'lists' / f'{slug}.json').read_text())
    track = plist['tracks'][number - 1]
    plan = load_plan(slug)
    film = plan['songs'][track['id']]
    fname = film.get('file') or song_slug(track['title'])
    a = json.loads((ROOT / 'data' / 'analysis.json').read_text()).get(track['id'], {})
    length = track.get('ms', 0) / 1000 or a['length']
    segs, _ = segments(length, film.get('bpm') or a['bpm'], film.get('downbeat', a.get('downbeat', 0)), film.get('bars'))
    num = f'{number:02d}' + film.get('cut', '')   # "cut": "b" keeps a re-filmed song's files apart from its first film's
    found = scan_parts(parts_dir, num) if parts_dir else {}
    seed = json.loads(SEED.read_text())
    proto = {n['properties']['sc']: n for n in seed['nodes'] if n['properties'].get('sc')}
    proto_cat = next(n for n in seed['nodes'] if n['properties'].get('sc') == 'seg.cat')
    g = Graph(seed)
    mp3 = film.get('mp3') or f"soundcolor_{slug}_{fname}.mp3"
    song = g.add(proto['song'], title=f'THE SONG: {mp3} (the whole mp3)', pos=[-500, 0])
    widget(song, 'audio', mp3)
    running = None
    for k in range(len(segs)):
        name = f'{num}-{k + 1:02d}'
        if parts_dir and name not in found:
            raise SystemExit(f'{parts_dir} has no {name}_NNNNN_.mp4: that segment was not finished')
        load = g.add(load_video(f'sound-color/{slug}/{num}-parts/{found.get(name, name + "_00001_.mp4")} [output]'),
                     title=f'Segment {k + 1:02d}', pos=[(k % 6) * 480, (k // 6) * 520])
        if running is None:
            running = load
            continue
        cat = g.add(proto_cat, title=f'Stitch segment {k + 1:02d} on', pos=[(k % 6) * 480, (k // 6) * 520 + 200])
        g.wire(running, 0, cat, 'videos.video0')
        g.wire(load, 0, cat, 'videos.video1')
        running = cat
    g.wire(song, 0, running, 'complete_audio')
    fin = g.add(proto['final'], title=f'THE FILM: saves as {num}-FILM', pos=[6 * 480, 0])
    widget(fin, 'filename_prefix', f'sound-color/{slug}/{num}-FILM')
    g.wire(running, 0, fin, 'video')
    note = g.add(proto['note'], title='Sound+Color: stitch only (read me)', size=[600, 360], pos=[-1200, 0])
    widget(note, list(note['widgets_values_named'])[0], (
        f"## {track['title']}: stitch the finished segments into the film\n\n"
        f"This films nothing. It loads the {len(segs)} segments from `output/sound-color/{slug}/{num}-parts`, joins them "
        f"with the whole song and saves `output/sound-color/{slug}/{num}-FILM`. Press **Run** (a minute or two).\n\n"
        f"A **Segment** box in red means that file name isn't there (a later run saved `_00002_` and so on): click the "
        f"box's file name and pick the newest copy of that segment."))
    links = g.finish()
    wf = {k: v for k, v in seed.items() if k not in ('nodes', 'links', 'groups')}
    wf.update({'id': str(uuid.uuid5(uuid.NAMESPACE_URL, f'sound-color/{slug}/{num}/stitch')), 'revision': 0,
               'last_node_id': g.next_id - 1, 'last_link_id': len(links), 'nodes': g.nodes, 'links': links, 'groups': []})
    wf['extra'] = {'ds': {'scale': 0.5, 'offset': [1400, 200]}}
    dest = ROOT / 'comfy' / slug / 'resume' / f'{fname}-stitch.json'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(wf, indent=1, ensure_ascii=False))
    print(f'{dest.relative_to(ROOT)}: {track["title"]}, stitches {len(segs)} segments')
    return dest


if __name__ == '__main__':
    args, opts = [], {}
    it = iter(sys.argv[1:])
    for a in it:
        if a == '--stitch':
            opts['stitch'] = True
        elif a in ('--resume', '--parts', '--seam'):
            opts[a[2:]] = next(it, None)
        else:
            args.append(a)
    if len(args) != 2 or None in opts.values() or opts.get('seam', 'png') not in ('png', 'last') \
            or ('resume' in opts and (args[1] == 'all' or not opts['resume'].isdigit())):
        sys.exit(__doc__)
    slug, which = args
    if opts.get('stitch'):   # only stitch the finished segments into the film
        plist = json.loads((ROOT / 'data' / 'lists' / f'{slug}.json').read_text())
        songs = json.loads((ROOT / 'data' / 'comfy' / f'{slug}.json').read_text())['songs']
        for i in ([int(which)] if which != 'all' else [i for i, t in enumerate(plist['tracks'], 1) if t['id'] in songs]):
            build_stitch(slug, i, opts.get('parts'))
        sys.exit()
    if 'resume' in opts:
        build(slug, int(which), int(opts['resume']), opts.get('parts'), opts.get('seam'))
        sys.exit()
    if which == 'all':
        plist = json.loads((ROOT / 'data' / 'lists' / f'{slug}.json').read_text())
        film = json.loads((ROOT / 'data' / 'comfy' / f'{slug}.json').read_text())['songs']
        for i, t in enumerate(plist['tracks'], 1):
            if t['id'] in film:
                build(slug, i)
    else:
        build(slug, int(which))
