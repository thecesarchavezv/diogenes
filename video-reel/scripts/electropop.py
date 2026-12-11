"""Kids electro-pop instrumental, 130 BPM, F major, synthesized with numpy/scipy."""
import numpy as np
from scipy.signal import butter, sosfilt
import wave, sys

SR = 44100
BPM = 130.0
BEAT = 60 / BPM
DUR = 20.1
N = int(SR * DUR)
rng = np.random.default_rng(3)


def lp(x, f, o=2):
    return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, o=2):
    return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, o=2):
    return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def env(n, a=0.003, d=0.2, s=0.0, r=0.05, hold=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * (s + (1 - s) * np.exp(-t / d))
    if hold is not None:
        rel = np.clip((t - hold) / r, 0, 1)
        e *= 1 - rel
    return e


def add(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


L = np.zeros(N); R = np.zeros(N)
drums = np.zeros(N); bass = np.zeros(N); chordsL = np.zeros(N); chordsR = np.zeros(N); lead = np.zeros(N); padL = np.zeros(N); padR = np.zeros(N)

# ---------- sounds
def kick():
    n = int(0.32 * SR); t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / 0.16)
    click = lp(rng.standard_normal(n), 3000) * np.exp(-t / 0.004) * 0.3
    return np.tanh(1.6 * (s + click))


def clap():
    n = int(0.25 * SR); t = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 900, 4500)
    e = np.zeros(n)
    for k, off in enumerate([0, 0.009, 0.018]):
        e += np.where(t >= off, np.exp(-(t - off) / (0.006 if k < 2 else 0.09)), 0)
    return nz * e * 0.5


def hat(open_=False):
    n = int((0.12 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t / (0.05 if open_ else 0.012)) * 0.25


def saw(f, n, detune=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for d in ([0] if detune == 0 else [-detune, detune]):
        ff = f * (1 + d)
        out += 2 * ((t * ff) % 1) - 1
    return out / (1 if detune == 0 else 2)


def square(f, n, duty=0.5):
    t = np.arange(n) / SR
    return np.where((t * f) % 1 < duty, 1.0, -1.0)


def bass_note(m, length):
    n = int(length * SR)
    s = saw(midi(m), n) * 0.6 + np.sin(2 * np.pi * midi(m) * np.arange(n) / SR) * 0.8
    s = lp(s, 700)
    return s * env(n, 0.004, 0.18, 0.55, 0.03, hold=length - 0.03)


def stab(ms, length):
    n = int(length * SR)
    s = sum(saw(midi(m), n, 0.006) for m in ms) / len(ms)
    s = lp(s, 2600)
    return s * env(n, 0.003, 0.09, 0.15, 0.03, hold=length - 0.03)


def pluck(m, length):
    """marimba/bell-ish pluck, warm (mid range)"""
    n = int(length * SR); t = np.arange(n) / SR
    f = midi(m)
    s = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.08)
         + 0.25 * square(f, n, 0.25) * np.exp(-t / 0.05))
    s = lp(s, 5500)
    return s * env(n, 0.002, 0.22, 0.12, 0.04, hold=length - 0.04)


# ---------- arrangement
# F  C  Dm  Bb  (I V vi IV), one bar each; 4 beats per bar
prog = [
    (41, [65, 69, 72]),   # F
    (36, [64, 67, 72]),   # C  (E G C)
    (38, [65, 69, 74]),   # Dm (F A D)
    (34, [65, 70, 74]),   # Bb (F Bb D)
]
BAR = 4 * BEAT
nbars = int(np.ceil(DUR / BAR))
K, C = kick(), clap()

# 2-bar catchy hook (beat offset, midi, length in beats) -- F major, stays F4..D5
hookA = [(0, 72, .5), (.5, 72, .5), (1, 69, .5), (1.5, 72, .5), (2.5, 74, .5), (3, 72, 1),
         (4, 70, .5), (4.5, 70, .5), (5, 67, .5), (5.5, 70, .5), (6.5, 72, .5), (7, 69, 1)]
hookB = [(0, 69, .5), (.5, 72, .5), (1, 77, .5), (1.5, 76, .5), (2, 74, .5), (2.5, 72, 1),
         (4, 70, .5), (4.5, 69, .5), (5, 67, .5), (5.5, 69, .5), (6, 72, 1.5)]

for b in range(nbars):
    t0 = b * BAR
    root, chord = prog[b % 4]
    intro = b == 0
    # drums
    for k in range(4):
        tb = t0 + k * BEAT
        if not intro or k >= 2:
            add(drums, K, tb, 0.95)
        if (k % 2 == 1) and not intro:
            add(drums, C, tb, 0.8)
        add(drums, hat(open_=(k % 2 == 1) and not intro), tb + BEAT / 2, 0.9)
        if not intro:
            add(drums, hat(), tb + BEAT * 0.75, 0.6)
        add(drums, hat(), tb, 0.35)
    # warm sustained pad
    pn = int(BAR * SR)
    add(padL, sum(saw(midi(m), pn, 0.004) for m in chord) / 3 * env(pn, 0.08, 9, 1, 0.1, hold=BAR - 0.1), t0)
    add(padR, sum(saw(midi(m), pn, 0.007) for m in chord) / 3 * env(pn, 0.08, 9, 1, 0.1, hold=BAR - 0.1), t0)
    # bass: bouncy offbeat octave pattern
    for k in range(8):
        tb = t0 + k * BEAT / 2
        if intro and k < 4:
            continue
        m = root + (12 if k % 2 == 1 else 0)
        add(bass, bass_note(m, BEAT / 2 * 0.9), tb, 0.9 if k % 2 else 0.6)
    # chord stabs on the offbeats (+ syncopated 16th)
    for k in range(4):
        add(chordsL, stab(chord, BEAT * 0.3), t0 + k * BEAT + BEAT / 2, 0.5)
        add(chordsR, stab([c + 12 for c in chord[:2]], BEAT * 0.25), t0 + k * BEAT + BEAT / 2 + 0.004, 0.25)
    # hook: bars 1.. (2-bar phrases), alternate A/B, rest in the very last bar
    if b >= 1 and b < nbars - 1:
        ph = hookA if ((b - 1) // 2) % 2 == 0 else hookB
        half = (b - 1) % 2
        for (off, m, ln) in ph:
            if half * 4 <= off < half * 4 + 4:
                add(lead, pluck(m, ln * BEAT * 0.95), t0 + (off - half * 4) * BEAT, 0.55)

# sidechain pump from the kick on bass + chords + lead ("dance" feel)
t = np.arange(N) / SR
phase = (t % BEAT) / BEAT
pump = 0.6 + 0.4 * np.clip(phase / 0.45, 0, 1) ** 0.7
pump[: int(BAR * SR)] = np.where(t[: int(BAR * SR)] < 2 * BEAT, 1, pump[: int(BAR * SR)])

# intro filter sweep on chords
sweep_n = int(BAR * SR)
chords_mix = np.stack([chordsL, chordsR])
intro_part = lp(chords_mix[:, :sweep_n], 900)
chords_mix[:, :sweep_n] = intro_part * np.linspace(0.6, 1, sweep_n)

# simple stereo delay on lead
d = int(BEAT * 0.75 * SR)
leadL = lead.copy(); leadR = lead.copy()
leadR[d:] += 0.28 * lead[:-d]
leadL[2 * d:] += 0.15 * lead[:-2 * d]

pad = lp(padL, 1800)
L = drums * 0.85 + pad * pump * 0.35 + bass * pump * 0.6 + chords_mix[0] * pump * 0.8 + chords_mix[1] * pump * 0.35 + leadL * pump * 1.15
R = drums * 0.85 + lp(padR, 1800) * pump * 0.35 + bass * pump * 0.6 + chords_mix[1] * pump * 0.8 + chords_mix[0] * pump * 0.35 + leadR * pump * 1.15

# ending: last bar -> final hit and fade
fade_start = DUR - 1.4
f = np.clip((t - fade_start) / 1.4, 0, 1)
L *= 1 - f; R *= 1 - f

mix = np.stack([L, R])
mix = np.tanh(mix / np.max(np.abs(mix)) * 1.3) * 0.89
out = sys.argv[1] if len(sys.argv) > 1 else "assets/musica_electropop.wav"
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix.T * 32767).astype(np.int16).tobytes())
print("ok", out)
