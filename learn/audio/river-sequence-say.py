import sys, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('kokoro.onnx', 'voices.bin')
voice = sys.argv[1]; speed = float(sys.argv[2])
L = ['Meanwhile, in another dimension…', 'River is always changing,', 'always something,', 'always racing.', 'It squeezed through mountains of ice,', 'and splashed its way past the stars.',
     'It’s in every whale, and every fern,', 'and every thought in your head:', 'every story, every worry, every what-if.', 'River is life, in motion.', 'But River isn’t you.', 'You’re the one watching it flow.']
for i, t in enumerate(L):
    a, sr = k.create(t, voice=voice, speed=speed, lang='en-us' if voice[0] == 'a' else 'en-gb')
    # trim silence
    idx = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, idx[0] - 200): idx[-1] + 2000]
    sf.write(f'{voice}_{i:02d}.wav', a, sr); print(i, round(len(a) / sr, 2), t)
