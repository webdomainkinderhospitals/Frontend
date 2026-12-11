# An original calm ambient piece for the Kinder Hospitals website:
# soft pads, a gentle Rhodes-like arpeggio and melody, warm bass, in D major,
# ~60 bpm, with a long reverb. Renders a seamless loop.
import numpy as np, sys, wave
SR = 44100
rng = np.random.default_rng(7)
BEAT = 1.0                 # 60 bpm
CHORD_BEATS = 5            # each chord lasts 5 s
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
# chords as MIDI notes (pad voicing), root for bass
D,E,Fs,G,A,B,Cs = 62,64,66,67,69,71,73
PROG = [
  ('Dmaj9', 50, [62, 66, 69, 73, 76]),
  ('Bm7',   47, [59, 62, 66, 69, 74]),
  ('Gmaj7', 43, [59, 62, 66, 67, 71]),
  ('A6/9',  45, [57, 61, 64, 66, 71]),
  ('Dmaj7/F#', 42, [57, 62, 66, 69, 73]),
  ('Em9',   40, [59, 62, 66, 67, 71]),
  ('Gmaj9', 43, [59, 62, 66, 69, 74]),
  ('Asus4', 45, [57, 62, 64, 69, 71]),
]
# melody (MIDI, start beat within the 40-beat cycle, length beats); two passes, second varied
MEL1 = [(78,0,2),(76,2,1),(74,3,2),(73,5,2),(74,7,1),(76,8,2),(74,10,3),(71,13,2),(74,15,2),(73,17,1),(71,18,2),
        (69,20,3),(71,23,2),(73,25,2),(74,27,3),(76,30,2),(74,32,1),(73,33,2),(71,35,2),(69,37,3)]
MEL2 = [(81,0,2),(78,2,1),(76,3,2),(78,5,2),(76,7,1),(74,8,3),(73,11,2),(74,13,2),(76,15,2),(78,17,3),
        (79,20,2),(78,22,1),(76,23,2),(74,25,2),(76,27,3),(74,30,2),(73,32,1),(71,33,2),(73,35,2),(69,37,3)]
CYCLE = len(PROG) * CHORD_BEATS * BEAT       # 40 s
TOTAL = 2 * CYCLE                            # 80 s loop
N = int(TOTAL * SR); TAIL = int(6 * SR)
L = np.zeros(N + TAIL); R = np.zeros(N + TAIL)

def add(sig, start, pan):
    s = int(start * SR); e = s + len(sig)
    gl = np.cos((pan + 1) * np.pi / 4); gr = np.sin((pan + 1) * np.pi / 4)
    if e > len(L): sig = sig[:len(L) - s]; e = len(L)
    L[s:e] += sig * gl; R[s:e] += sig * gr

def pad_note(m, dur, amp):
    n = int((dur + 2.5) * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for det in (-0.06, 0.0, 0.055):           # cents/10, gentle chorus
        f = hz(m) * 2 ** (det / 12)
        for h, a in ((1, 1), (2, .32), (3, .1), (4, .04)):
            out += a * np.sin(2 * np.pi * f * h * t + rng.uniform(0, 2 * np.pi))
    att = np.clip(t / 1.6, 0, 1) ** 2
    rel = np.clip((dur + 2.5 - t) / 2.5, 0, 1) ** 1.5
    trem = 1 + 0.06 * np.sin(2 * np.pi * 0.18 * t + rng.uniform(0, 6))
    return out * att * rel * trem * amp / 3

def keys_note(m, amp, decay=1.6, length=4.0):
    n = int(length * SR); t = np.arange(n) / SR; f = hz(m)
    env = np.exp(-t / decay) * np.clip(t / 0.006, 0, 1)
    tone = (np.sin(2*np.pi*f*t) + .42*np.sin(2*np.pi*2*f*t)*np.exp(-t/0.7)
            + .16*np.sin(2*np.pi*3.003*f*t)*np.exp(-t/0.35) + .05*np.sin(2*np.pi*4.01*f*t)*np.exp(-t/0.2))
    trem = 1 + 0.04 * np.sin(2 * np.pi * 4.2 * t)
    return tone * env * trem * amp

def bass_note(m, dur, amp):
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR; f = hz(m)
    env = np.clip(t / 0.08, 0, 1) * np.exp(-t / 3.5) * np.clip((dur + 1.5 - t) / 1.5, 0, 1)
    return (np.sin(2*np.pi*f*t) + .25*np.sin(2*np.pi*2*f*t)) * env * amp

for cyc in range(2):
    for i, (_, root, notes) in enumerate(PROG):
        t0 = cyc * CYCLE + i * CHORD_BEATS * BEAT
        for k, m in enumerate(notes):
            add(pad_note(m, CHORD_BEATS * BEAT + 0.6, 0.055), t0, (-0.5 + k * 0.25))
        add(bass_note(root, CHORD_BEATS * BEAT, 0.075), t0, 0)
        # arpeggio: chord tones an octave up, soft, on beats 1.5, 2.5, 3.5
        arp = [notes[1] + 12, notes[2] + 12, notes[3] + 12]
        for j, b in enumerate((1.5, 2.5, 3.5)):
            add(keys_note(arp[j], 0.045, decay=1.2), t0 + b * BEAT, 0.35 if j % 2 else -0.35)
    for (m, b, ln) in (MEL1 if cyc == 0 else MEL2):
        add(keys_note(m, 0.11, decay=1.1 + 0.35 * ln, length=4.5), cyc * CYCLE + b * BEAT + rng.uniform(0, 0.02), 0.08)

# reverb: decorrelated exponentially decaying noise, darkened
ir_len = int(3.6 * SR); t = np.arange(ir_len) / SR
def ir():
    x = rng.standard_normal(ir_len) * np.exp(-t / 0.9)
    k = 24; x = np.convolve(x, np.ones(k) / k, mode='same')   # darken
    x[:int(0.02 * SR)] = 0
    return x / np.sqrt(np.sum(x ** 2))
def conv(a, h):
    n = len(a) + len(h); size = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(a, size) * np.fft.rfft(h, size), size)[:n]
wetL = conv(L, ir()); wetR = conv(R, ir())
outL = np.zeros(len(wetL)); outR = np.zeros(len(wetR))
outL[:len(L)] += L * 0.72; outR[:len(R)] += R * 0.72
outL += wetL * 0.55; outR += wetR * 0.55
# wrap everything after the loop end back onto its start: a seamless loop
loopL = outL[:N].copy(); loopR = outR[:N].copy()
rest = outL[N:]; loopL[:len(rest)] += rest; rest = outR[N:]; loopR[:len(rest)] += rest
st = np.stack([loopL, loopR], axis=1)
st /= np.max(np.abs(st)) / 0.9
st = np.tanh(st * 1.1) / np.tanh(1.1) * 0.89
pcm = (st * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('seconds', N / SR, 'rms', float(np.sqrt(np.mean(st ** 2))))
