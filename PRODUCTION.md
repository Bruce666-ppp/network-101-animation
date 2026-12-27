# Reproducing Network 101

## 1. Verify the approved film

Get the MP4 from [v1.0.0](https://github.com/Bruce666-ppp/network-101-animation/releases/tag/v1.0.0) and put it at `output/Network101_Final.mp4` in a clean checkout. With Node.js 22+ and FFprobe on PATH, run `npm run verify`. It compares the entire file with the recorded SHA-256 and checks streams, duration, chapter count and captions. A different path works with `node scripts/archive.mjs verify path/to/film.mp4`.

The source release uses 30 fps. Values in [timeline.json](src/data/timeline.json) are frame indices. Ranges include the first frame and exclude the last. The [narration alignment](production/narration_timeline.json) uses seconds for speech and keyword times and source samples for the cut ranges. The [voice recipe](production/voice.json) maps cue IDs to generation groups.

## 2. Preview or render the visuals

Run `npm ci`, `npm run check` and `npm start`. The Remotion composition loads its optional mix from `public/audio/Network101.m4a`. Use a locally installed Chinese font such as Microsoft YaHei or Noto Sans CJK SC. The production setup used Windows and Blender 4.5. The supplied PNG models let you skip Blender. Running `blender -b -P models/workshop.py` generates any missing components.

With FFmpeg and libx264 available, `npm run render -- 1 1` renders the first chapter. `npm run render` renders the full program. Chapter files and their receipts live under `output/cache`. Set FFMPEG and FFPROBE to executable paths if necessary. Keep the downloaded master separate from rebuilds.

To assemble the archived visuals with the approved timing, set MIX_SOURCE to the absolute path of the official MP4, then run `npm run assemble`. FFmpeg copies the existing audio stream during assembly. Without that variable the script uses the local M4A mix. The output is written to `output/Network101_Final.mp4`. Never point MIX_SOURCE at that output path. New rendering environments can produce different pixels, timing or compressed bytes.

## 3. Optional local speech and music reconstruction

Use a separate working copy for retiming. The original production used Python 3.12. Install the dependencies in [requirements.txt](models/requirements.txt). Provide a CUDA-capable PyTorch environment for speech synthesis. The reference used PyTorch 2.8.0+cu128, Transformers 4.57.3 and qwen-tts 0.1.1. Install model files independently and review their licenses.

1. Place [Qwen3-TTS CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) in `weights/qwen`. Place the SenseVoice model and tokens from [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases/tag/asr-models) in `weights/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17`. NETWORK101_MODELS can point to an alternative model root.
2. Run `python scripts/voice.py plan` to inspect the groups. Run `python scripts/voice.py` to generate missing takes locally. For a single group, for example, run `python scripts/voice.py 01.01`. The original production reused a raw take in chapter 9. A public checkout will synthesize it from text. Audio inference can differ across software and hardware.
3. Run `python scripts/recognize.py` and check the transcript differences before running `python scripts/cut.py`. This regenerates the working timing files, caption exports and local narration. If you change the script, update the group boundaries and keyword list as needed. The archive checks describe v1.0.0 and will flag deliberate changes.
4. Obtain [the original Pixabay track](https://pixabay.com/music/old-school-hip-hop-happy-advertising-hip-hop-magic-moments-628139/) directly under its own terms. Use the original filename in [ASSETS.md](ASSETS.md) under `inputs/`. Run `python scripts/measure.py` to prepare a local 44.1 kHz stereo buffer with the first 5.70 seconds omitted. A private 118.8-second edit named `inputs/Happy_HipHop_No_Intro.mp3` takes priority if present. The archived edit used a separate MP3 encode. A fresh trim can differ slightly.
5. Run `python scripts/master.py`. The script uses the 94 BPM grid, phrase joins, sidechain envelope, equalization and limiter documented in [audio_analysis.json](production/audio_analysis.json). It writes local WAV files and the M4A mix. Render and assemble with this new timing and the corresponding mix.

All recorded takes, imported tracks, local mixes, model weights and render caches belong outside Git. Retain the original credits and review the terms before sharing any derivative film.

## 4. Stage the website

Run `node scripts/archive.mjs site path/to/Network101_Final.mp4` with the approved file. Serve `output/site` over HTTP with a static server that supports byte ranges. GitHub Actions runs the same packaging step for the published release. The player streams a same-origin copy. The download button points directly to the release asset. The deployment workflow can also be run manually on the default branch.
