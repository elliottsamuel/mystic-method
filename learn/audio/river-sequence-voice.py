import numpy as np, soundfile as sf, sys
V = sys.argv[1]
w, sr = sf.read('whimsy.wav'); secs = [2.4, 3.2, 2.8, 3.0, 3.8, 3.6, 3.8, 3.4, 4.4, 3.2, 3.4, 4.2]
starts = np.cumsum([0] + secs[:-1]); voice = np.zeros(len(w)); out = []
for i, t0 in enumerate(starts):
    a, vsr = sf.read(f'tts/{V}_{i:02d}.wav'); assert vsr == 24000
    a = np.interp(np.arange(0, len(a), vsr / sr), np.arange(len(a)), a)   # 24k → 44.1k
    a *= .17 / np.sqrt(np.mean(a[np.abs(a) > .02] ** 2))
    j = int((t0 + .25) * sr); voice[j:j + len(a)] += a[:len(voice) - j]; out.append(round(len(a) / sr, 2))
# duck the music under the voice, smoothly
env = np.convolve((np.abs(voice) > .01).astype(float), np.ones(int(.25 * sr)) / int(.25 * sr), 'same'); env = np.minimum(1, env * 4)
duck = 1 - .45 * np.convolve(env, np.ones(int(.15 * sr)) / int(.15 * sr), 'same')
m = w * duck[:, None] + voice[:, None]
m = np.tanh(m * 1.05) / 1.05
sf.write('whimsy_v.wav', m, sr, subtype='PCM_16'); print(out)
