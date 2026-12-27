"""Timestamp and compare the rendered voice, not an estimated reading speed."""

from voice import *
import scipy.signal as sig
import sherpa_onnx, re, difflib


def clean(s):
    return "".join(re.findall("[a-zA-Z0-9\u4e00-\u9fff]", s)).upper()


def inspect(groups):
    asr = None
    folder = next(WORK.glob("sherpa-onnx-sense-voice-*"))
    for g in groups:
        name = g["file"]
        if not Path(name).exists():
            continue
        fn = "cache/asr/" + Path(name).stem + ".json"
        if Path(fn).exists():
            a = read(fn)
        else:
            if asr is None:
                asr = sherpa_onnx.OfflineRecognizer.from_sense_voice(
                    model=str(folder / "model.int8.onnx"),
                    tokens=str(folder / "tokens.txt"),
                    language="zh",
                    num_threads=4,
                    use_itn=False,
                )
            x, sr = sf.read(name)
            s = asr.create_stream()
            s.accept_waveform(
                16000, np.pad(sig.resample_poly(x, 2, 3), (3200, 5600)).astype("f")
            )
            asr.decode_stream(s)
            r = s.result
            a = dict(
                text=r.text,
                tokens=r.tokens,
                times=[round(v - 0.2, 3) for v in r.timestamps],
                duration=len(x) / sr,
            )
            dump(fn, a)
        ref = clean(g["text"])
        heard = clean(a["text"])
        diff = difflib.SequenceMatcher(None, ref, heard, autojunk=False)
        print(
            g["id"],
            round(a["duration"], 2),
            round(diff.ratio(), 3),
            " ".join(
                ref[i:j] + ">" + heard[k:l]
                for op, i, j, k, l in diff.get_opcodes()
                if op != "equal"
            ),
        )


if __name__ == "__main__":
    inspect(plan()[1])
