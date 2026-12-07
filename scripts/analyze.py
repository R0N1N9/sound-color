"""Measures each track's 30-second Spotify preview and its cover art.

Writes data/analysis.json: per track id
  bpm         estimated tempo (may be half or double the felt tempo)
  energy      0..1 loudness of the clip
  bright      0..1 how much of the sound sits in high frequencies
  punch       0..1 how strongly it hits on its beats
  palette     six colours taken from the cover, most common first

Only tracks missing from the file are analysed. Needs ffmpeg, numpy, Pillow.
  python3 scripts/analyze.py
"""
import io, json, pathlib, subprocess, sys, tempfile, urllib.request
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'data' / 'analysis.json'
SR = 11025


def get(url):
    req = urllib.request.Request(url, headers={'user-agent': 'Mozilla/5.0 (playlist-sync)'})
    return urllib.request.urlopen(req, timeout=30).read()


def audio(mp3):
    with tempfile.NamedTemporaryFile(suffix='.mp3') as f:
        f.write(mp3)
        f.flush()
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f.name, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                             capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    n, hop = 1024, 256
    frames = np.lib.stride_tricks.sliding_window_view(x, n)[::hop] * np.hanning(n)
    mag = np.abs(np.fft.rfft(frames, axis=1))
    freqs = np.fft.rfftfreq(n, 1 / SR)
    centroid = float((mag * freqs).sum() / max(mag.sum(), 1e-9))
    flux = np.maximum(np.diff(np.log1p(mag * 50), axis=0), 0).sum(axis=1)
    flux = flux - np.convolve(flux, np.ones(43) / 43, mode='same')
    flux = np.maximum(flux, 0)
    ac = np.correlate(flux, flux, mode='full')[len(flux) - 1:]
    fps = SR / hop
    best, score = 100.0, -1.0
    for bpm in np.arange(60, 181, 0.5):
        lag = 60 * fps / bpm
        v = sum(np.interp(lag * k, np.arange(len(ac)), ac) / k for k in (1, 2, 4))
        v *= np.exp(-0.5 * (np.log2(bpm / 105) / 0.9) ** 2)
        if v > score:
            best, score = float(bpm), v
    rms = float(np.sqrt((x ** 2).mean()))
    punch = float(ac[int(round(60 * fps / best))] / max(ac[0], 1e-9))
    return {
        'bpm': round(best, 1),
        'energy': round(min(1.0, rms / 0.3), 2),
        'bright': round(min(1.0, centroid / 2500), 2),
        'punch': round(max(0.0, min(1.0, punch * 2.5)), 2),
    }


def palette(jpg):
    im = Image.open(io.BytesIO(jpg)).convert('RGB').resize((64, 64))
    q = im.quantize(6, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()
    order = sorted(q.getcolors(), reverse=True)
    return ['#%02x%02x%02x' % tuple(pal[i * 3:i * 3 + 3]) for _, i in order]


def main():
    # the main playlist and every side playlist share one analysis file
    files = [ROOT / 'data' / 'playlist.json', *sorted((ROOT / 'data' / 'lists').glob('*.json'))]
    tracks = [t for f in files if f.exists() for t in json.loads(f.read_text())['tracks']]
    done = json.loads(OUT.read_text()) if OUT.exists() else {}
    keep = {}
    for t in tracks:
        if t['id'] in keep:
            continue
        if t['id'] in done:
            keep[t['id']] = done[t['id']]
            continue
        entry = {}
        try:
            if t.get('preview'):
                entry.update(audio(get(t['preview'])))
            if t.get('cover'):
                entry['palette'] = palette(get(t['cover']))
        except Exception as e:  # a failed track is retried on the next run
            print('skipped', t['title'], e, file=sys.stderr)
            continue
        keep[t['id']] = entry
        print(t['title'], entry)
    OUT.write_text(json.dumps(keep, indent=1) + '\n')


main()
