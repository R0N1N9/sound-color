"""Imports video clips for the films and rebuilds data/clips.json.

Drop videos into incoming/<playlist>/ and run this (the "Import clips"
workflow runs it on GitHub whenever something lands in incoming/):

  incoming/jaga-jaga/06.mp4      one video for song 6: replaces all its clips
  incoming/jaga-jaga/06-03.mp4   shot 3 of song 6: replaces that shot only
  incoming/ronin/12-01.mov       Rōnin works the same way
  01-05_00002_.mp4               ComfyUI's numbered takes of shot 5 are kept
                                 side by side and play in take order

The first number is the song's place in the playlist (as the Playlists menu
and the shot list number them); the second is the shot's place in the song.
Shots play in that order, stretched over the whole song and cut on the bar.
Spotify ids work in place of the song number too.

Each clip is made small for the web (no sound, at most 1280 wide, 24 fps,
H.264) and stored as media/<spotify id>/<shot>.mp4, so a song in two
playlists shares its clips. To take a clip away, delete it from media/ and
run this again. Needs ffmpeg.

  python3 scripts/clips.py
"""
import json, pathlib, re, shutil, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
INCOMING, MEDIA = ROOT / 'incoming', ROOT / 'media'
VIDEO = {'.mp4', '.mov', '.webm', '.mkv', '.m4v', '.avi'}


def playlist(slug):
    f = ROOT / 'data' / ('playlist.json' if slug in ('ronin', 'rōnin', 'main') else f'lists/{slug}.json')
    if not f.exists():
        return None
    return json.loads(f.read_text())['tracks']


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(path)],
                         capture_output=True, text=True).stdout.strip()
    return round(float(out), 2) if out else None


def transcode(src, dst):
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.with_suffix('.part.mp4')
    long = (duration(src) or 0) > 60
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-an',
                    '-vf', "scale='min(1280,iw)':-2,fps=24",
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '28' if long else '25',
                    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(tmp)], check=True)
    tmp.replace(dst)


def ingest():
    done, failed = [], []
    for folder in sorted(p for p in INCOMING.glob('*') if p.is_dir()):
        tracks = playlist(folder.name)
        for f in sorted(folder.iterdir()):
            if f.suffix.lower() not in VIDEO:
                continue
            if tracks is None:
                failed.append(f'{f.name}: there is no playlist called "{folder.name}"')
                continue
            ids = {t['id'] for t in tracks}
            m = re.match(r'^\s*(\d+)(?:[^\d_]+(\d+))?', f.stem)
            tid = next((i for i in ids if i in f.stem), None)
            if tid:
                shot = re.search(r'(\d+)\s*$', f.stem.replace(tid, ''))
                shot = int(shot.group(1)) if shot else None
            elif m and 1 <= int(m.group(1)) <= len(tracks):
                tid = tracks[int(m.group(1)) - 1]['id']
                shot = int(m.group(2)) if m.group(2) else None
            else:
                failed.append(f'{f.name}: the name should start with the song number, like 06.mp4 or 06-03.mp4')
                continue
            title = next(t['title'] for t in tracks if t['id'] == tid)
            home = MEDIA / tid
            if shot is None and home.exists():
                shutil.rmtree(home)  # one video for the whole song replaces its shots
            # ComfyUI numbers repeat runs (01-05_00002_.mp4): keep each take as its own clip
            take = re.search(r'_(\d{5})_?$', f.stem)
            name = f'{shot or 1:02d}' + (f'-{int(take.group(1)):02d}' if take and shot else '')
            try:
                transcode(f, home / f'{name}.mp4')
            except subprocess.CalledProcessError as e:
                failed.append(f'{f.name}: ffmpeg could not read it ({e})')
                continue
            f.unlink()
            done.append(f'{title}: ' + (f'shot {shot}' if shot else 'one video for the whole song'))
        if folder.exists() and not any(folder.iterdir()):
            folder.rmdir()
    return done, failed


def manifest():
    out = {}
    for d in sorted(p for p in MEDIA.glob('*') if p.is_dir()):
        clips = [{'src': f'media/{d.name}/{f.name}', 'dur': duration(f)} for f in sorted(d.glob('*.mp4')) if '.part' not in f.name]
        if clips:
            out[d.name] = clips
    (ROOT / 'data' / 'clips.json').write_text(json.dumps(out, indent=1) + '\n')
    return out


if __name__ == '__main__':
    done, failed = ingest() if INCOMING.exists() else ([], [])
    clips = manifest()
    for line in done:
        print('imported', line)
    for line in failed:
        print('skipped', line, file=sys.stderr)
    print(f'{sum(len(v) for v in clips.values())} clips across {len(clips)} songs.')
    sys.exit(1 if failed and not done else 0)
