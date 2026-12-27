# Network 101 · Credits and licensing

## Project concept and creative direction

Wan conceived Network 101 and directed the editorial and visual development of this independent educational film. The project follows one packet through a miniature city, using familiar places to explain what happens between a browser and a server. The creator selected the final narration style, music edit and mix reference and approved the finished cut.

## Educational content and script

The Network 101 project developed the explanations, the hotel and delivery analogies, the technical examples and the bilingual script with AI assistance. The [Mandarin script](production/script.zh.md) is the spoken text. The [English script](production/script.en.md) is the reading edition of the English captions. Both follow the same 13 chapters.

## Visual design and animation

The city, hotel rooms, campus buildings, characters, transport, devices and diagrams were built for this project. The [Blender generator](models/workshop.py) creates the miniature models. The [frame renderer](src/film/draw.ts) combines those renders with animated labels, paths and diagrams. Timing follows the recorded speech.

## AI-assisted development

OpenAI Codex assisted with script editing, translation, programmatic modeling, TypeScript animation, timing, audio tooling, quality checks and release engineering. Creative direction and final selection remained with the project creator.

## AI-generated narration

The Mandarin narration is synthetic. It was generated locally with the [Qwen team's Qwen3-TTS-12Hz-1.7B-CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) through the [Qwen3-TTS implementation](https://github.com/QwenLM/Qwen3-TTS). Dylan is a built-in voice. The production did not clone a speaker from the audition sample.

| Production setting | Value |
| --- | --- |
| Voice and take | Dylan · B-7 |
| Direction | Young male educational content creator |
| Speaking speed | 1.20× with FFmpeg tempo processing |
| Emotion / naturalness | 81 / 100 |
| Pause multiplier | 1.00× |
| Audition reference | `R1798302831219.wav` |

The two scores are controls from the project's audition tool. They inform the style prompt and sampling parameters. The exact prompt, synthesis settings and group boundaries appear in the [voice recipe](production/voice.json). Speech alignment used [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) with SenseVoice.

The model card identifies Apache-2.0 as the model license. The project has not established separate redistribution clearance for the isolated Dylan performance. The release contains the narration within the finished film. The audition, raw takes, separate voice track and model weights are excluded.

## Background music

| Credit | Details |
| --- | --- |
| Track | Happy Advertising Hip-Hop (Magic Moments) |
| Artist | BombinSound |
| Source | Pixabay |
| Original track | [Pixabay item 628139](https://pixabay.com/music/old-school-hip-hop-happy-advertising-hip-hop-magic-moments-628139/) |
| License | [Pixabay Content License](https://pixabay.com/service/license-summary/) · [Full terms](https://pixabay.com/service/terms/) |

The film uses an edited, looped and mixed version under the narration. The original recording belongs to its respective rights holder. The project distributes no separate copy of the recording, edited music or soundtrack stems. To work with the music, obtain the track directly from the artist's Pixabay page and review the applicable terms. The [asset manifest](ASSETS.md) documents the source evidence and edit.

## Third-party assets

Remotion, React, TypeScript, Blender, FFmpeg, Canvas bindings, audio libraries and models are subject to their respective terms. See the [JavaScript dependency lock](package-lock.json), [audio requirements](models/requirements.txt) and [Remotion license](https://www.remotion.dev/license). The renderer uses locally installed fonts. This repository supplies no font files.

## Licensing and attribution

The [MIT license](LICENSE) covers the project's original software, including its animation and procedural modeling code. Rights in the film, script, translations, rendered illustrations, poster and audio are reserved by their respective holders. The software license grants no additional rights in those materials, third-party music, synthetic voice performances, model weights, fonts or third-party software. Linking to the official viewing page preserves the film and its credits together.
