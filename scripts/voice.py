"""Project-local revival of the B-7 lab recipe. No remote APIs."""

from pathlib import Path
import json, os, sys, hashlib, time, subprocess

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
WORK = Path(os.getenv("NETWORK101_MODELS", ROOT / "weights")).resolve()
for directory in (
    "inputs",
    "public/audio",
    "cache/voice",
    "cache/asr",
    "cache/cues",
    "output",
):
    Path(directory).mkdir(parents=True, exist_ok=True)
os.environ.update(
    HF_HUB_OFFLINE="1",
    TRANSFORMERS_OFFLINE="1",
    HF_HOME=str(WORK / "hf"),
    NUMBA_CACHE_DIR=str(WORK / "numba"),
    TRANSFORMERS_VERBOSITY="error",
    TOKENIZERS_PARALLELISM="false",
    DO_NOT_TRACK="1",
    GRADIO_ANALYTICS_ENABLED="False",
)
import numpy as np, soundfile as sf

SR = 24000
ff = os.getenv("FFMPEG", "ffmpeg")
prompt = "年轻男生，亲切清晰，像面对面给好朋友讲一个有意思的网络知识。有思考感，提问自然上扬，后半段略快，结论短促清楚。标准普通话，清楚完整地读出原文，不要加字，保持适中的讲解速度。像真实的人在说话，有自然呼吸和轻重变化，连贯不机械。情绪饱满，提问和反转拉开强弱对比。"
profile = dict(
    model="Qwen3-TTS-12Hz-1.7B-CustomVoice",
    speaker="Dylan",
    speed=1.20,
    emotion=81,
    natural=100,
    rest=1.0,
    instruct=prompt,
)


def read(p):
    return json.loads(Path(p).read_text(encoding="utf-8-sig"))


def dump(p, x):
    Path(p).write_text(json.dumps(x, ensure_ascii=False, indent=2), encoding="utf-8")


def plan():
    ends = [
        [5, 10, 13],
        [4, 7, 10, 13, 16],
        [6, 9, 13],
        [5, 10, 15, 19],
        [5, 10],
        [6, 10, 15],
        [5, 11],
        [5, 9, 13, 17],
        [6, 10, 14, 17],
        [5, 9, 13, 18, 22, 25, 28, 32],
        [4, 8, 11, 15, 17],
        [6, 10, 13, 16, 20, 22, 27],
        [5, 8],
    ]
    chapters = []
    groups = []
    rows = []
    fixes = (
        read("src/data/direction.json")
        if Path("src/data/direction.json").exists()
        else {}
    )
    for line in Path("src/data/film.txt").read_text(encoding="utf-8-sig").splitlines():
        if line.startswith("#"):
            title, en = line[1:].strip().split("|")
            n = len(chapters) + 1
            j = 0
            chapters.append(dict(n=n, title=title, english=en))
            continue
        if not line.strip():
            continue
        shot, zh, en = line.split("|")
        j += 1
        cid = f"{n:02d}.{j:02d}"
        rows.append(dict(n=n, j=j - 1, id=cid, zh=zh, en=en, shot=shot))
        if j not in ends[n - 1]:
            continue
        gid = rows[0]["id"]
        fix = fixes.get(gid, {})
        full = "".join(r["zh"] for r in rows)
        spoken = fix.get("read", full)
        seed = fix.get("seed", 1400056274)
        tag = hashlib.sha256(json.dumps([profile, spoken, seed]).encode()).hexdigest()[
            :12
        ]
        groups.append(
            dict(
                id=gid,
                n=n,
                rows=rows,
                text=full,
                read=spoken,
                seed=seed,
                tag=tag,
                file=f"cache/voice/{gid}-{tag}.wav",
            )
        )
        rows = []
    assert (
        len(chapters) == 13 and sum(len(g["rows"]) for g in groups) == 215 and not rows
    )
    return chapters, groups


def voice(groups):
    import torch

    model = None
    for gr in groups:
        path = Path(gr["file"])
        if path.exists() and sf.info(path).duration > 1:
            continue
        print("Recording", gr["id"], gr["read"], flush=True)
        start = time.time()
        if (
            gr["id"] == "09.01"
            and gr["tag"] == "55d344a629c3"
            and Path("inputs/take-B-1400056274.wav").is_file()
        ):
            x, sr = sf.read("inputs/take-B-1400056274.wav")
        else:
            if model is None:
                from qwen_tts import Qwen3TTSModel

                assert torch.cuda.is_available()
                model = Qwen3TTSModel.from_pretrained(
                    str(WORK / "qwen"),
                    device_map="cuda:0",
                    dtype=torch.bfloat16,
                    attn_implementation="sdpa",
                    local_files_only=True,
                )
            torch.manual_seed(gr["seed"])
            with torch.inference_mode():
                waves, sr = model.generate_custom_voice(
                    text=gr["read"],
                    language="Chinese",
                    speaker="Dylan",
                    instruct=prompt,
                    non_streaming_mode=True,
                    max_new_tokens=480,
                    temperature=0.88,
                    top_p=0.92,
                    top_k=40,
                    repetition_penalty=1.06,
                )
            x = np.asarray(waves[0], dtype=float)
            x -= np.mean(x)
            non = np.flatnonzero(abs(x) > 0.006)
            x = x[max(0, non[0] - 3600) : non[-1] + 6000]
            x[:300] *= np.linspace(0, 1, 300)
            x[-500:] *= np.linspace(1, 0, 500)
            sf.write(path.with_suffix(".raw.wav"), x, sr, "FLOAT")
        assert sr == SR and np.isfinite(x).all()
        cmd = [
            str(ff),
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "f32le",
            "-ar",
            "24000",
            "-ac",
            "1",
            "-i",
            "pipe:0",
            "-af",
            "atempo=1.2000",
            "-f",
            "f32le",
            "pipe:1",
        ]
        y = np.frombuffer(
            subprocess.run(
                cmd, input=x.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True
            ).stdout,
            dtype="<f4",
        ).astype(float)
        sf.write(path, y, SR, subtype="FLOAT")
        print(
            gr["id"],
            round(len(y) / SR, 3),
            "elapsed",
            round(time.time() - start, 1),
            flush=True,
        )


if __name__ == "__main__":
    chapters, groups = plan()
    dump(
        "cache/voice_plan.json", dict(profile=profile, chapters=chapters, groups=groups)
    )
    if "plan" not in sys.argv:
        voice(
            [
                g
                for g in groups
                if len(sys.argv) == 1 or str(g["n"]) in sys.argv or g["id"] in sys.argv
            ]
        )
