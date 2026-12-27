from recognize import *
from scipy.ndimage import uniform_filter1d
import pyloudnorm as pl

pilot = "pilot" in sys.argv
partial = int(sys.argv[-1]) if "partial" in sys.argv else 0
M = pl.Meter(SR)
spf = SR // 30


def align(g):
    a = read("cache/asr/" + Path(g["file"]).stem + ".json")
    x, _ = sf.read(g["file"])
    duration = len(x) / SR
    y = ""
    time = []
    for tok, t in zip(a["tokens"], a["times"]):
        chars = clean(tok)
        y += chars
        time.extend([t] * len(chars))
    ref = clean(g["text"])
    aligner = difflib.SequenceMatcher(None, ref, y, autojunk=False)
    z = np.full(len(ref), np.nan)
    for op, i, j, b, e in aligner.get_opcodes():
        if op == "equal":
            z[i:j] = time[b:e]
        elif op == "replace":
            z[i:j] = np.linspace(time[b], time[e - 1], j - i)
    assert aligner.ratio() > 0.68, (g["id"], ref, y)
    good = np.flatnonzero(np.isfinite(z))
    z = np.interp(np.arange(len(z)), good, z[good]).clip(0, duration - 0.035)
    # Find a quiet cut between two measured CTC emissions. Silence is left in the performance.
    rms = np.sqrt(np.maximum(0, uniform_filter1d(x**2, 720)))[::120]
    act = np.flatnonzero(rms > rms.max() * 0.032)
    onset = max(0, act[0] * 0.005 - 0.012)
    tail = min(duration, act[-1] * 0.005 + 0.032)
    edges = [0]
    k = 0
    for c in g["rows"][:-1]:
        k += len(clean(c["zh"]))
        last, nex = z[k - 1 : k + 1]
        t0 = last + 0.065
        t1 = nex - 0.015
        time2 = np.arange(max(edges[-1] + 0.08, t0), t1, 0.005)
        if len(time2):
            s = int(
                np.argmin(
                    rms[np.round(time2 * 200).astype(int)]
                    + 0.003 * ((time2 - (t0 + t1) * 0.5) / (t1 - t0)) ** 2
                )
            )
            edges.append(float(time2[s]))
        else:
            edges.append((last + nex) * 0.5)
    edges.append(duration)
    return x, z, edges, onset, tail, float(aligner.ratio())


def stamp(n):
    ms = round(1000 * n / 30)
    return "%02d:%02d:%02d.%03d" % (
        ms // 3600000,
        ms // 60000 % 60,
        ms // 1000 % 60,
        ms % 1000,
    )


def build():
    chapters, gs = plan()
    cues = []
    tracks = []
    details = []
    ch = 0
    parts = []
    frame = 0
    keys = read("src/data/keys.json")
    idx = [g for g in gs if not pilot or g["n"] == 9]
    if partial:
        idx = [g for g in idx if g["n"] <= partial]
    rests = np.array(
        [
            15 if not i else 13 if idx[i - 1]["n"] != g["n"] else 3
            for i, g in enumerate(idx)
        ]
    )
    if not pilot and not partial:
        # settle on the next four-bar downbeat after the narration, without stretching it
        natural = sum((sf.info(g["file"]).frames + spf - 1) // spf for g in idx) + int(
            rests.sum()
        )
        period = 960 / 94
        final = int(
            round((0.06 + np.ceil((natural / 30 - 0.06) / period) * period) * 30)
        )
        spare = final - natural
        # Leave all early chapters at their own pace. Let the technical sections breathe.
        w = np.array(
            [
                0 if g["n"] <= 6 else 1.85 if rests[i] == 13 else 1
                for i, g in enumerate(idx)
            ]
        )
        rests += np.diff(
            np.r_[0, np.rint(w.cumsum() / w.sum() * max(0, spare - 10)).astype(int)]
        )
        print("Music stop", final / 30, "Added spacing", spare / 30)
    for gi, g in enumerate(idx):
        n = g["n"]
        new = ch != n
        x, z, edges, onset, tail, sim = align(g)
        x = sig.sosfilt(sig.butter(2, 65, "highpass", fs=SR, output="sos"), x)
        x *= 10 ** ((-18 - M.integrated_loudness(x)) / 20)
        x = np.where(
            abs(x) > 0.72,
            np.sign(x) * (0.72 + 0.145 * np.tanh((abs(x) - 0.72) / 0.145)),
            x,
        )
        if new:
            if tracks:
                tracks[-1]["length"] = frame - tracks[-1]["start"]
            tracks.append(dict(**chapters[n - 1], start=frame))
            ch = n
        rest = int(rests[gi])
        off = frame + rest
        size = int(np.ceil(len(x) / spf))
        parts.append(np.pad(x, (rest * spf, size * spf - len(x))))
        frame = off + size
        k = 0
        for i, c in enumerate(g["rows"]):
            cid = c["id"]
            zh = c["zh"]
            s = clean(zh)
            l = len(s)
            tz = z[k : k + l]
            k += l
            left, right = edges[i : i + 2]
            start = off + round(left * 30)
            end = off + round(right * 30)
            if cues:
                if new and i == 0:
                    cut = tracks[-1]["start"]
                else:
                    cut = (cues[-1]["end"] + start) // 2
                cues[-1]["end"] = cut
                start = cut
            else:
                start = 0
            assert end - start >= 14, (cid, end - start)
            key = keys.get(cid, "")
            if not key or key not in zh:
                key = max(re.findall("[一-龥a-zA-Z0-9]+", zh), key=len)[:4]
            pos = s.index(clean(key))
            at = off + round(tz[pos] * 30)
            till = off + round((tz[min(pos + len(clean(key)) - 1, l - 1)] + 0.16) * 30)
            chunk = x[round(left * SR) : round(right * SR)]
            target = f"cache/cues/{cid}-{g['tag']}.wav"
            if not Path(target).exists():
                sf.write(target, chunk, SR, "PCM_24")
            energy = np.asarray(
                [
                    np.mean(b * b)
                    for b in np.array_split(chunk, max(2, round(len(chunk) / SR * 20)))
                ]
            )
            strong = round(off + left * 30 + (np.argmax(energy) + 0.5) * 1.5)
            pause = [
                round((t + off / 30), 3) for t, d in zip(tz, np.diff(tz)) if d > 0.34
            ]
            spokenIn = round(max(left, onset if not i else tz[0] - 0.035) + off / 30, 4)
            spokenOut = round(
                min(right, tail if i == len(g["rows"]) - 1 else tz[-1] + 0.22)
                + off / 30,
                4,
            )
            cues.append(
                dict(
                    **c,
                    start=start,
                    end=end,
                    key=key,
                    at=int(at),
                    till=int(till),
                    accent=int(strong),
                    units=[int(off + round(t * 30)) for t in tz],
                    spokenIn=spokenIn,
                    spokenOut=spokenOut,
                )
            )
            details.append(
                dict(
                    id=cid,
                    chapter=n,
                    text=zh,
                    translation=c["en"],
                    source=g["file"],
                    file=target,
                    start=spokenIn,
                    end=spokenOut,
                    cut=[round(left * SR), round(right * SR)],
                    duration=len(chunk) / SR,
                    sourceOffset=off / 30,
                    asrSimilarity=round(sim, 4),
                    keyword=key,
                    keywordAt=at / 30,
                    accentAt=strong / 30,
                    pausesAfter=pause,
                    charTimes=[round(t + off / 30, 3) for t in tz],
                )
            )
    pad = 0 if partial else 30 if pilot else final - frame + 124
    parts.append(np.zeros(spf * pad))
    frame += pad
    cues[-1]["end"] = frame
    tracks[-1]["length"] = frame - tracks[-1]["start"]
    for i, c in enumerate(cues):
        eq = lambda p: p["n"] == c["n"] and p["shot"] == c["shot"]
        b = e = i
        while b and eq(cues[b - 1]):
            b -= 1
        while e + 1 < len(cues) and eq(cues[e + 1]):
            e += 1
        c["subIn"] = max(c["start"], round(30 * c["spokenIn"]) - 3)
        c["subOut"] = min(c["end"], round(30 * c["spokenOut"]) + 5)
        if i and c["subIn"] - cues[i - 1]["subOut"] < 8:
            cues[i - 1]["subOut"] = cues[i - 1]["end"]
            c["subIn"] = c["start"]
        c.update(inFrame=cues[b]["start"], outFrame=cues[e]["end"], step=i - b)
    timeline = dict(frame=frame, cues=cues, tracks=tracks, fps=30, bpm=94, beat0=0.06)
    fname = "cache/Pilot" if pilot else "output/Network101_Final"
    dump("src/data/timeline.json", timeline)
    if partial:
        print(len(cues), "aligned", frame / 30)
        return
    if not pilot:
        dump(
            "src/data/script.json",
            [[[c["zh"], c["en"]] for c in cues if c["n"] == n] for n in range(1, 14)],
        )
        md = ["# Network 101 · 中文旁白与英文字幕", ""]
        for t in tracks:
            md += [f"## {t['n']:02d} · {t['title']} / {t['english']}", ""]
            for c in cues:
                if c["n"] == t["n"]:
                    md += [
                        f"**{c['id']}**  `{stamp(c['subIn'])}`　{c['zh']}  ",
                        c["en"],
                        "",
                    ]
        Path("output/Narration.md").write_text("\n".join(md), encoding="utf-8")
    dump(
        "cache/pilot_timeline.json" if pilot else "output/animation_timeline.json",
        timeline,
    )
    dump(
        "cache/pilot_voice.json" if pilot else "output/narration_timeline.json",
        dict(profile=profile, rate=SR, segments=details),
    )
    sf.write(fname + "_Narration.wav", np.concatenate(parts), SR, "PCM_24")
    for lang, suffix in [("zh", ""), ("en", ".en")]:
        for ext in ["srt", "vtt"]:
            sub = "WEBVTT\n\n" if ext == "vtt" else ""
            for i, c in enumerate(cues):
                a = stamp(c["subIn"])
                b = stamp(c["subOut"])
                if ext == "srt":
                    sub += str(i + 1) + "\n"
                    a = a.replace(".", ",")
                    b = b.replace(".", ",")
                sub += f"{a} --> {b}\n{c[lang]}\n\n"
            Path(fname + suffix + "." + ext).write_text(sub, encoding="utf-8")
    print(len(cues), "lines", frame, "frames", frame / 30, "seconds")


if __name__ == "__main__":
    build()
