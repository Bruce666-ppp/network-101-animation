from measure import *
from scipy.ndimage import maximum_filter1d, gaussian_filter1d
from scipy.signal import sosfilt, resample_poly

pilot = "pilot" in sys.argv
timeline = read("src/data/timeline.json")
base = "cache/Pilot" if pilot else "output/Network101_Final"
ref = read("production/audio_analysis.json")["reference"]
music = np.load("cache/bg.npy")
beat = 60 / 94
bar = beat * 4
zero = 0.060
total = timeline["frame"] * 1470
duration = total / rate
vo, s = sf.read(base + "_Narration.wav")
vo = resample_poly(vo, 147, 80).astype("f")
assert len(vo) == total


def grid(b):
    return round((zero + b * bar) * rate)


def energy(a):
    return db(np.sqrt(np.mean(a**2)))


levels = [energy(music[grid(n) : grid(n + 1)]) for n in range(47)]
plan = []
if pilot:
    bed = music[:total].copy()
else:
    # The 4-bar groove repeats to sample precision. Keep one breakdown per pass,
    # join before the first kick, and use the real record stop exactly once.
    cycles = round((duration - zero - 3.85) / (4 * bar))
    assert cycles >= 11 and 2.95 < duration - zero - cycles * 4 * bar < 5.6
    extra = cycles - 11
    bed = np.empty((total, 2), dtype="f")
    at = 0
    phase = 0
    idx = 0
    while extra > 0:
        amount = min(extra, 9)
        if extra > 9 and extra - amount < 4:
            amount = extra - 4
        entry = 40 - amount * 4
        dest = grid(phase + 40)
        source = grid(entry)
        width = round(0.16 * rate)
        pre = round(0.028 * rate)
        l = dest - pre - width
        r = dest - pre
        bed[at:r] = music[idx : idx + (r - at)]
        preimage = music[source - width - pre : source - pre]
        rho = np.corrcoef(bed[l:r].flatten(), preimage.flatten())[0, 1]
        w = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, width)))[:, None]
        bed[l:r] = bed[l:r] * (1 - w) + preimage * w
        plan.append(
            dict(
                outputBar=phase + 40,
                sourceOutBar=40,
                sourceInBar=entry,
                time=dest / rate,
                outSec=grid(40) / rate,
                inSec=source / rate,
                fadeStart=l / rate,
                fadeEnd=r / rate,
                corr=float(rho),
            )
        )
        at = r
        idx = source - pre
        extra -= amount
        phase += amount * 4
    bed[at:] = music[idx : idx + total - at]
# Slow-envelope ducking. Voice in centre at the approved preview level.
spb = 441
en = np.sqrt(np.mean(np.pad(vo, (0, (-total) % spb)).reshape(-1, spb) ** 2, 1))
talk = np.clip((20 * np.log10(en + 1e-6) + 44) / 23, 0, 1)
hold = maximum_filter1d(talk, size=54, origin=-6, mode="constant")
gain = -18.55 - 0.8 + 4.7 * (1 - gaussian_filter1d(hold, 12, mode="constant"))
gain += np.clip((np.arange(len(gain)) / 100 - duration + 3) / 1.35, 0, 1) * 1.7
# A gentle presence notch leaves room for consonants
band = sig.butter(2, [1450, 4300], btype="bandpass", fs=rate, output="sos")
bed -= 0.125 * sig.sosfiltfilt(band, bed, axis=0).astype("f")
bed *= np.repeat(10 ** (gain / 20), spb)[:total, None]
fade = round((0.75 if pilot else 1.28) * rate)
bed[:675] *= np.sin(np.linspace(0, np.pi / 2, 675))[:, None]
bed[-fade:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, fade)))[:, None]
sf.write(base + "_BGM.wav", bed, rate, "PCM_24")
mix = bed + vo[:, None] * (2**-0.5)
meter = pl.Meter(rate)


def loud(x):
    # use ffmpeg ebur128 for long deliverables
    cmd = [
        str(ff),
        "-nostats",
        "-hide_banner",
        "-i",
        x,
        "-af",
        "ebur128=peak=true:framelog=verbose",
        "-f",
        "null",
        "-",
    ]
    out = subprocess.run(cmd, capture_output=True).stderr.decode(errors="replace")
    import re

    return dict(
        lufs=float(re.findall(r"I:\s+(-?[.0-9]+) LUFS", out)[-1]),
        peakDBTP=float(re.findall(r"Peak:\s+(-?[.0-9]+) dBFS", out)[-1]),
    )


masterDb = 1.65
mix *= 10 ** (masterDb / 20)
lim = np.minimum(
    1,
    0.819
    / (
        maximum_filter1d(
            abs(mix).max(1), int(0.051 * rate), origin=-210, mode="nearest"
        )
        + 1e-6
    ),
)
mix *= __import__("scipy").ndimage.uniform_filter1d(lim, 660)[:, None]
assert np.max(abs(mix)) < 0.83
sf.write(base + "_Mix.wav", mix, rate, "PCM_24")
levelsMix = {
    kind: loud(base + "_" + kind + ".wav") for kind in ("Narration", "BGM", "Mix")
}
print(base, duration, levelsMix, flush=True)
data = dict(
    reference=ref,
    sourceMusic="Happy_HipHop_No_Intro.mp3",
    BPM=94,
    beatSec=beat,
    beatsPerBar=4,
    downbeatSec=zero,
    sourceBeatTimes=[round(zero + b * beat, 6) for b in range(184)],
    sourceBarDBFS=levels,
    sections={
        "opening": [0, grid(4) / rate],
        "main": [grid(4) / rate, grid(24) / rate],
        "break": [grid(24) / rate, grid(28) / rate],
        "return": [grid(28) / rate, grid(44) / rate],
        "stopAndDecay": [grid(44) / rate, len(music) / rate],
    },
    loopEdits=plan,
    musicRate=rate,
    videoSeconds=duration,
    musicSamples=total,
    beatTimes=[
        round(zero + b * beat, 6) for b in range(int((duration - zero) / beat) + 1)
    ],
    musicAutomationDB=[round(float(v), 2) for v in gain[::10]],
    automationStep=0.1,
    masterDb=masterDb,
    maxLimiterReductionDb=db(lim.min()),
    levels=levelsMix,
)
dump("cache/pilot_analysis.json" if pilot else "output/audio_analysis.json", data)
subprocess.run(
    [
        str(ff),
        "-v",
        "error",
        "-y",
        "-i",
        base + "_Mix.wav",
        "-ar",
        "44100",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "-movflags",
        "+faststart",
        "cache/Pilot.m4a" if pilot else "public/audio/Network101.m4a",
    ],
    check=True,
)
