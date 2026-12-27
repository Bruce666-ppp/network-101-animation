from voice import *
import scipy.signal as sig
import pyloudnorm as pl

rate = 44100


def db(x):
    return float(np.round(20 * np.log10(max(abs(x), 1e-8)), 3))


if __name__ == "__main__":
    original = Path(
        "inputs/bombinsound-happy-advertising-hip-hop-magic-moments-628139.mp3"
    )
    edit = Path("inputs/Happy_HipHop_No_Intro.mp3")
    if edit.exists():
        cmd = ["-i", str(edit)]
    elif original.exists():
        cmd = ["-i", str(original), "-ss", "5.70"]
    else:
        raise FileNotFoundError(
            "Obtain the track from the artist on Pixabay, then follow PRODUCTION.md."
        )
    raw = subprocess.check_output(
        [str(ff), "-v", "error", *cmd, "-f", "f32le", "-ar", "44100", "-ac", "2", "-"]
    )
    music = np.frombuffer(raw, dtype="<f4").reshape(-1, 2)
    if abs(len(music) / rate - 118.8) > 0.06:
        raise ValueError("Wrong version or duration. Expected the 118.8 second edit.")
    np.save("cache/bg.npy", music)
    print("Local music prepared", len(music) / rate)
