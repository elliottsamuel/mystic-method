# The river sequence's own soundtrack: a bouncy oom-pah with plucks, bells, bubbles, a slide whistle and a honk,
# that stops dead on "But River isn't you", then a soft bell and a warm chord into Lake.
import numpy as np, wave, sys
SR = 44100; D = 41.2
N = int(SR * D); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
def at(t): return int(t * SR)
def add(sig, t, pan=0.0, g=1.0):
    i = at(t); j = min(N, i + len(sig)); s = sig[:j - i] * g
    L[i:j] += s * (1 - max(0, pan)); R[i:j] += s * (1 + min(0, pan))
def hz(n): return 440 * 2 ** ((n - 69) / 12)
def env(n, a=.005, d=.3):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / d)
def pluck(f, dur=.6, bright=.5):   # Karplus-Strong
    n = int(SR * dur); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p)
    for _ in range(int(3 + 4 * (1 - bright))): buf = .5 * (buf + np.roll(buf, 1))
    buf -= buf.mean(); buf /= (np.abs(buf).max() + 1e-9); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = .5 * (buf[i % p] + buf[(i + 1) % p]) * .994
    return out * env(n, .004, dur * .5)
def marimba(f, dur=.45, vib=0.0):
    n = int(SR * dur); t = np.arange(n) / SR; ph = 2 * np.pi * f * t + (vib * np.sin(2 * np.pi * 6 * t) * t * 8)
    return (np.sin(ph) + .3 * np.sin(4 * ph) * np.exp(-t / .03)) * env(n, .002, .18)
def tuba(f, dur=.35):
    n = int(SR * dur); t = np.arange(n) / SR; ph = 2 * np.pi * f * t
    s = np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph) + .12 * np.sin(4 * ph)
    return s * np.minimum(1, t / .03) * np.exp(-t / .22) * .5
def bell(f, dur=1.6):
    n = int(SR * dur); t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (dur * dd)) for m, a, dd in [(1, 1, .5), (2.76, .5, .25), (5.4, .25, .12), (8.93, .12, .06)]) * np.minimum(1, t / .002)
def glide(f0, f1, dur, shape='sine', g=1):
    n = int(SR * dur); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) if shape == 'sine' else np.sign(np.sin(ph)) * .5
    return s * np.minimum(1, t / .02) * np.minimum(1, (dur - t) / .05) * g
def bubble(f=600, dur=.12):
    n = int(SR * dur); t = np.arange(n) / SR; f_ = f * (1 + 2.2 * t / dur); ph = 2 * np.pi * np.cumsum(f_) / SR
    return np.sin(ph) * np.exp(-t / (dur * .35)) * np.minimum(1, t / .003)
def noise(dur, lo=200, hi=4000):
    n = int(SR * dur); x = rng.normal(0, 1, n); X = np.fft.rfft(x); fr = np.fft.rfftfreq(n, 1 / SR)
    X[(fr < lo) | (fr > hi)] = 0; return np.fft.irfft(X, n) / 3
def honk(dur=.18, f=330):
    n = int(SR * dur); t = np.arange(n) / SR; ph = 2 * np.pi * f * t
    s = np.tanh(3 * (np.sin(ph) + .6 * np.sin(2.01 * ph))) * np.minimum(1, t / .01) * np.minimum(1, (dur - t) / .03)
    return s * .35

# 0.0 the page tears; a slide whistle climbs into the other dimension; pop
rip = noise(.5, 900, 7000) * np.exp(-np.arange(at(.5)) / SR / .18) * (1 + rng.uniform(-.6, .6, at(.5)) * (rng.uniform(0, 1, at(.5)) > .97) * 6)
add(rip, 0.02, g=.9)
add(glide(500, 1900, 1.0, g=.38), .6)
add(bubble(900, .1), 1.75, g=.6); add(bubble(1300, .09), 1.95, g=.5)

# the groove: C F G C, oom-pah at 126 bpm from 2.4 to 33.6
BPM = 126; B = 60 / BPM; t0 = 2.4; stop = 33.6
prog = [(48, [60, 64, 67]), (53, [60, 65, 69]), (55, [59, 62, 67]), (48, [60, 64, 67])]
mel = [72, 76, 79, 76, 77, 74, 72, None, 74, 77, 81, 79, 76, 72, 74, None]   # one 4-bar phrase in eighths? quarter-ish
beat = 0; t = t0
while t < stop - .05:
    bar = (beat // 4) % 4; root, ch = prog[bar]
    if beat % 2 == 0: add(tuba(hz(root - 12 + (7 if beat % 4 == 2 else 0)), .32), t, g=.75)
    else:
        for k, n_ in enumerate(ch): add(pluck(hz(n_), .35), t + k * .008, pan=(k - 1) * .3, g=.33)
    m = mel[beat % 16]
    racing = 8.4 <= t < 11.4; changing = 2.4 <= t < 5.6
    if m and not (11.4 <= t < 18.8):   # in ice and stars the bells carry the tune
        add(marimba(hz(m), .4, vib=.9 if changing else 0), t, pan=.2, g=.42)
        if racing: add(marimba(hz(m + 12), .2), t + B / 2, pan=-.2, g=.3)
    beat += 1; t += B

# changing: the tune wobbles (vibrato above), plus a boing per shape change
for tt in (3.0, 4.0, 4.9): add(glide(220, 520, .22, g=.3), tt); add(glide(520, 260, .18, g=.25), tt + .22)
# something: a bloop as each thing appears (teapot, cloud, tear, fishbowl)
for k, tt in enumerate((5.75, 6.3, 6.85, 7.4)):
    for j in range(3): add(bubble(500 + 180 * k + 90 * j, .1), tt + j * .07, pan=(k - 1.5) * .3, g=.55)
# racing: a run up, a slide whistle zip, a honk as the snail is passed
run = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79]
for k, n_ in enumerate(run): add(marimba(hz(n_), .14), 8.5 + k * .055, pan=-.4 + k * .07, g=.35)
add(glide(700, 2600, .45, g=.32), 9.3); add(honk(), 10.15); add(honk(.22, 262), 10.38)
# ice: glassy bells, an arpeggio over the groove, with a crackle of ice
for k, n_ in enumerate([84, 88, 91, 95, 91, 88, 84, 79, 84, 88, 91, 96]):
    add(bell(hz(n_), 1.0), 11.5 + k * B / 2 * 1.0, pan=(-1) ** k * .35, g=.11)
for tt in (12.2, 13.4, 14.3):
    c = noise(.25, 2500, 9000) * (rng.uniform(0, 1, at(.25)) > .9) * 2.2; add(c, tt, g=.12)
# stars: a whoosh for the comet, a shimmering arpeggio with echoes
w = noise(1.4, 300, 6000) * np.sin(np.linspace(0, np.pi, at(1.4))) ** 2; add(w, 15.3, pan=-.5, g=.5)
for k, n_ in enumerate([79, 83, 86, 91, 86, 83, 88, 91, 95, 98]):
    for e in range(3): add(bell(hz(n_), .9), 15.4 + k * .3 + e * .19, pan=(.4 if e % 2 else -.4), g=.10 * (.55 ** e))
# life: a whale sings, low and long; a fern unfurls (a soft rising pluck)
add(glide(140, 220, 1.1, g=.22) * np.hanning(at(1.1)), 19.0); add(glide(220, 160, .9, g=.18) * np.hanning(at(.9)), 20.1)
for k in range(5): add(pluck(hz(76 + k * 2), .3), 21.2 + k * .09, g=.22)
# head: a pop for each little boat of thought
for k, tt in enumerate((23.6, 24.4, 25.2, 26.0, 27.2, 27.9, 28.6, 29.3)):
    add(bubble(700 + (k % 4) * 140, .09), tt, pan=(k % 3 - 1) * .4, g=.6); add(pluck(hz(84 + (k % 4) * 3), .25), tt + .04, g=.2)
# life in motion: two heartbeats
for tt in (30.5, 31.4):
    for dt, f in ((0, 62), (.18, 55)): add(glide(f * 1.6, f, .16, g=.9) * np.hanning(at(.16)), tt + dt)

# 33.6 the music stops: a tape-stop sag on one last chord, then nothing
n = at(.6); tt = np.arange(n) / SR; f = (1 - tt / .6) ** 1.5
for k, n_ in enumerate([60, 64, 67, 72]):
    ph = 2 * np.pi * np.cumsum(hz(n_) * f) / SR; add(np.sign(np.sin(ph)) * .18 * (1 - tt / .6) + np.sin(ph) * .2, stop, pan=(k - 1.5) * .2, g=.5)
for i in (L, R): i[at(stop + .6):] *= 0
# a single soft bell in the quiet
add(bell(hz(76), 2.6), 34.6, g=.22)
# 37.0 → 41.2 a warm chord, breathing in, handing over to Lake
n = at(D - 37.0); tt = np.arange(n) / SR
pad = sum(np.sin(2 * np.pi * hz(m) * tt + .3 * np.sin(2 * np.pi * .25 * tt + m)) * a for m, a in [(48, .5), (55, .35), (60, .3), (64, .25), (67, .2), (74, .12)])
pad *= np.minimum(1, tt / 1.6) * np.minimum(1, (tt[-1] - tt) / 1.2 + .25)
add(pad, 37.0, g=.4)

mx = np.stack([L, R], 1); target = float(sys.argv[1]) if len(sys.argv) > 1 else .08
rms = np.sqrt(np.mean(mx[at(2.4):at(33.6)] ** 2)); mx *= target / rms
mx = np.tanh(mx * 1.1) / 1.1
with wave.open(sys.argv[2] if len(sys.argv) > 2 else 'whimsy.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mx, -1, 1) * 32767).astype('<i2').tobytes())
print('rms set to', target)
