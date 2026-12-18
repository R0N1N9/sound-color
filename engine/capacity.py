"""How hard the engine may work right now.

sample() reads CPU, RAM, GPU and what else is running, on Windows, Linux and macOS, with
built-in Python only (psutil is used if it happens to be installed). plan() turns a sample and
the "How hard" setting into a number of workers and a rest time. plan() is a pure function, so
the tests drive it with made-up samples.
"""
import os
import platform
import shutil
import subprocess
import sys
import time
from dataclasses import dataclass, field

HOW_HARD = ('25', '50', '100', 'auto')

# Programs that mean "the user is busy, leave the machine alone". Lower-case, without .exe.
# Add your own in settings (capacity.busy_apps).
BUSY_APPS = {
    # video and audio work
    'premiere', 'adobe premiere pro', 'afterfx', 'resolve', 'davinci resolve', 'handbrake', 'obs64', 'obs',
    'vegas', 'capcut', 'shotcut', 'kdenlive', 'blender', 'mediaencoder', 'adobe media encoder', 'ableton live',
    'fl64', 'reaper',
    # game launchers' game processes are named per game; these catch the common engines and stores
    'unrealengine', 'unityplayer', 'ue4editor', 'ue5editor', 'unreal', 'steamwebhelper_gameoverlay',
    'eldenring', 'cyberpunk2077', 'gta5', 'valorant', 'valorant-win64-shipping', 'fortniteclient-win64-shipping',
    'cs2', 'dota2', 'rocketleague', 'overwatch', 'minecraft', 'javaw',
}


@dataclass
class Sample:
    cpu: float = 0.0            # 0..1, whole machine
    ram: float = 0.0            # 0..1 used
    gpu: float = None           # 0..1 utilisation, None if unknown
    vram: float = None          # 0..1 used
    vram_free_mb: int = None
    user_idle_s: float = None   # seconds since the last keyboard/mouse input, None if unknown
    busy_apps: list = field(default_factory=list)
    own_running: int = 0        # engine tasks running while this was taken
    ts: float = 0.0

    def external(self):
        """The load that isn't ours, as one number (only meaningful when own_running == 0)."""
        vals = [self.cpu, self.gpu or 0.0, max(0.0, (self.ram - 0.5) * 2)]
        return max(vals)


@dataclass
class Capacity:
    fraction: float             # 0..1 of the machine the engine may use
    workers: int                # tasks at once
    rest_s: float               # pause after each task
    allow_heavy: bool           # may start a render
    reason: str


def plan(sample, how_hard, max_workers, prev_fraction=None, base_rest=5.0, heavy_vram_mb=9000):
    """Turn a sample + setting into a Capacity. Pure: no I/O.

    Fixed settings (25/50/100) are a ceiling. Auto follows the machine: it backs off fast and
    ramps up slowly. Either way the user always wins: a busy app or a loaded machine lowers it.
    """
    how_hard = str(how_hard)
    if how_hard not in HOW_HARD:
        raise ValueError(f'how hard must be one of {HOW_HARD}')
    ext = sample.external()
    reasons = []
    if how_hard == 'auto':
        if sample.busy_apps:
            target = 0.25
            reasons.append(f'you are using {", ".join(sample.busy_apps[:3])}')
        elif ext >= 0.85:
            target = 0.0
            reasons.append(f'the machine is {ext:.0%} busy')
        elif sample.user_idle_s is not None and sample.user_idle_s < 60:
            target = 0.5 if ext < 0.5 else 0.25
            reasons.append('you are at the computer')
        elif ext >= 0.5:
            target = 0.25
            reasons.append(f'the machine is {ext:.0%} busy')
        elif sample.user_idle_s is not None and sample.user_idle_s >= 600 and ext < 0.2:
            target = 1.0
            reasons.append('the machine is idle')
        else:
            target = 0.5
            reasons.append('light load')
        if prev_fraction is None:
            fraction = target
        elif target < prev_fraction:
            fraction = target                                   # back off at once
        else:
            fraction = min(target, prev_fraction + 0.25)        # ramp up a step at a time
            if fraction < target:
                reasons.append('ramping up')
    else:
        fraction = int(how_hard) / 100
        reasons.append(f'set to {how_hard}%')
        if sample.busy_apps:
            fraction = min(fraction, 0.25)
            reasons.append(f'held back: you are using {", ".join(sample.busy_apps[:3])}')
        elif ext >= 0.9:
            fraction = min(fraction, 0.25)
            reasons.append(f'held back: the machine is {ext:.0%} busy')
    fraction = round(max(0.0, min(1.0, fraction)), 2)
    if fraction <= 0:
        return Capacity(0.0, 0, max(60.0, base_rest * 12), False, '; '.join(reasons) or 'paused')
    workers = max(1, round(fraction * max_workers))
    rest = min(300.0, base_rest / fraction)
    vram_ok = sample.vram_free_mb is None or sample.vram_free_mb >= heavy_vram_mb
    away = how_hard != 'auto' or sample.user_idle_s is None or sample.user_idle_s >= 300
    allow_heavy = fraction >= 0.5 and not sample.busy_apps and vram_ok and (sample.gpu or 0) < 0.3 and away
    if fraction >= 0.5 and not allow_heavy:
        if not away:
            reasons.append('no render while you are at the computer')
        elif not vram_ok:
            reasons.append(f'no render: only {sample.vram_free_mb} MB of VRAM free')
        elif (sample.gpu or 0) >= 0.3:
            reasons.append('no render: the GPU is in use')
    return Capacity(fraction, workers, rest, allow_heavy, '; '.join(reasons))


# ---- sampling --------------------------------------------------------------------------------

def _run(cmd, timeout=5):
    try:
        flags = getattr(subprocess, 'CREATE_NO_WINDOW', 0)
        return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, creationflags=flags).stdout
    except (OSError, subprocess.SubprocessError):
        return ''


def gpu_sample():
    """(util 0..1, vram used 0..1, vram free MB) from nvidia-smi, or Nones."""
    exe = shutil.which('nvidia-smi')
    if not exe:
        return None, None, None
    out = _run([exe, '--query-gpu=utilization.gpu,memory.used,memory.total', '--format=csv,noheader,nounits'])
    try:
        util, used, total = (float(x) for x in out.strip().splitlines()[0].split(','))
        return util / 100, used / total if total else None, int(total - used)
    except (ValueError, IndexError):
        return None, None, None


class Sampler:
    """Reads the machine. One instance keeps the previous CPU counters for a delta."""

    def __init__(self, busy_apps=()):
        self.busy = {a.lower() for a in BUSY_APPS} | {a.lower() for a in busy_apps}
        self._cpu_prev = None
        self.system = platform.system()
        try:
            import psutil  # optional
            self.psutil = psutil
            psutil.cpu_percent(None)
        except ImportError:
            self.psutil = None

    def __call__(self, own_running=0):
        cpu, ram = self.cpu(), self.ram()
        gpu, vram, vram_free = gpu_sample()
        return Sample(cpu=cpu, ram=ram, gpu=gpu, vram=vram, vram_free_mb=vram_free,
                      user_idle_s=self.user_idle(), busy_apps=self.busy_now(),
                      own_running=own_running, ts=time.time())

    # CPU 0..1
    def cpu(self):
        if self.psutil:
            return self.psutil.cpu_percent(None) / 100
        now = self._cpu_times()
        if now is None:
            try:
                return min(1.0, os.getloadavg()[0] / (os.cpu_count() or 1))
            except (OSError, AttributeError):
                return 0.0
        prev, self._cpu_prev = self._cpu_prev, now
        if prev is None:
            time.sleep(0.25)
            return self.cpu()
        idle, total = now[0] - prev[0], now[1] - prev[1]
        return max(0.0, min(1.0, 1 - idle / total)) if total > 0 else 0.0

    def _cpu_times(self):
        """(idle, total) counters."""
        if self.system == 'Linux':
            try:
                with open('/proc/stat') as f:
                    vals = [int(x) for x in f.readline().split()[1:]]
                return vals[3] + (vals[4] if len(vals) > 4 else 0), sum(vals)
            except (OSError, ValueError):
                return None
        if self.system == 'Windows':
            import ctypes
            from ctypes import wintypes
            idle, kernel, user = wintypes.FILETIME(), wintypes.FILETIME(), wintypes.FILETIME()
            if not ctypes.windll.kernel32.GetSystemTimes(ctypes.byref(idle), ctypes.byref(kernel), ctypes.byref(user)):
                return None
            f = lambda t: (t.dwHighDateTime << 32) | t.dwLowDateTime
            return f(idle), f(kernel) + f(user)     # kernel time includes idle time
        return None

    # RAM 0..1
    def ram(self):
        if self.psutil:
            return self.psutil.virtual_memory().percent / 100
        if self.system == 'Linux':
            try:
                info = {}
                with open('/proc/meminfo') as f:
                    for line in f:
                        k, v = line.split(':', 1)
                        info[k] = int(v.split()[0])
                return 1 - info['MemAvailable'] / info['MemTotal']
            except (OSError, KeyError, ValueError):
                return 0.0
        if self.system == 'Windows':
            import ctypes

            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [('dwLength', ctypes.c_ulong), ('dwMemoryLoad', ctypes.c_ulong),
                            ('ullTotalPhys', ctypes.c_ulonglong), ('ullAvailPhys', ctypes.c_ulonglong),
                            ('ullTotalPageFile', ctypes.c_ulonglong), ('ullAvailPageFile', ctypes.c_ulonglong),
                            ('ullTotalVirtual', ctypes.c_ulonglong), ('ullAvailVirtual', ctypes.c_ulonglong),
                            ('ullAvailExtendedVirtual', ctypes.c_ulonglong)]
            m = MEMORYSTATUSEX()
            m.dwLength = ctypes.sizeof(m)
            ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
            return m.dwMemoryLoad / 100
        if self.system == 'Darwin':
            out = _run(['memory_pressure'])
            for line in out.splitlines():
                if 'free percentage' in line:
                    try:
                        return 1 - int(line.rsplit(':', 1)[1].strip().rstrip('%')) / 100
                    except ValueError:
                        pass
        return 0.0

    def user_idle(self):
        """Seconds since the last keyboard or mouse input (Windows and macOS), else None."""
        if self.system == 'Windows':
            import ctypes

            class LASTINPUTINFO(ctypes.Structure):
                _fields_ = [('cbSize', ctypes.c_uint), ('dwTime', ctypes.c_uint)]
            li = LASTINPUTINFO()
            li.cbSize = ctypes.sizeof(li)
            if ctypes.windll.user32.GetLastInputInfo(ctypes.byref(li)):
                return (ctypes.windll.kernel32.GetTickCount() - li.dwTime) / 1000
            return None
        if self.system == 'Darwin':
            out = _run(['ioreg', '-c', 'IOHIDSystem'])
            for line in out.splitlines():
                if 'HIDIdleTime' in line:
                    try:
                        return int(line.rsplit('=', 1)[1]) / 1e9
                    except ValueError:
                        return None
        return None     # Linux: no portable way without X/Wayland libraries

    def processes(self):
        if self.psutil:
            return {(p.info['name'] or '').lower() for p in self.psutil.process_iter(['name'])}
        if self.system == 'Windows':
            out = _run(['tasklist', '/fo', 'csv', '/nh'])
            return {line.split('","')[0].strip('"').lower() for line in out.splitlines() if line}
        out = _run(['ps', '-A', '-o', 'comm='])
        return {os.path.basename(line.strip()).lower() for line in out.splitlines() if line.strip()}

    def busy_now(self):
        names = {n[:-4] if n.endswith('.exe') else n for n in self.processes()}
        return sorted(names & self.busy)


def lower_priority_kwargs():
    """subprocess.Popen kwargs that run a child below normal priority, so the user's apps come first."""
    if sys.platform == 'win32':
        return {'creationflags': getattr(subprocess, 'BELOW_NORMAL_PRIORITY_CLASS', 0x4000)
                | getattr(subprocess, 'CREATE_NO_WINDOW', 0)}
    return {'preexec_fn': lambda: os.nice(10)}
