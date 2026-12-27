# Asset manifest

See [Credits and licensing](CREDITS.md) for authorship and use conditions. The production master is the only audiovisual asset attached to the release.

| Material | Origin | Location |
| --- | --- | --- |
| 17 miniature renders | Project Blender scene generator | [Models](public/models/) and [generator](models/workshop.py) |
| Chapter content and captions | Project script and translation | [Script](src/data/film.txt) and [timed captions](docs/subtitles/) |
| Narration | Local Qwen3-TTS, Dylan B-7 | [Recipe](production/voice.json) and [timing](production/narration_timeline.json) |
| Music | BombinSound, Pixabay item 628139 | [Original track](https://pixabay.com/music/old-school-hip-hop-happy-advertising-hip-hop-magic-moments-628139/) |
| Mix | Voice-driven automation and beat-aligned edits | [Mix analysis](production/audio_analysis.json) and [mastering script](scripts/master.py) |
| Finished film | Network 101 | [SHA-256](production/Network101_Final.sha256) |

The local source file was named `bombinsound-happy-advertising-hip-hop-magic-moments-628139.mp3`. Its SHA-256 is `dd2b6639d770803187b99e441ba7e528d6fb57d1fe6b67104b12bf79d5bacfa6`. The local download record dates to 27 December 2026. This date is based on local file creation time and the recorded Pixabay download origin. No separate download certificate was found. The working edit, `Happy_HipHop_No_Intro.mp3`, starts approximately 5.70 seconds into the original. Both files remain outside Git. The final mix uses seven phrase-aligned joins, a 160 ms crossfade before the downbeat and the original ending once.

The reference voice audition was `R1798302831219.wav`. The recorded audition used a longer pause setting. The master uses 1.00× pauses, including the original, pre-pause take for the opening of chapter 9. No sample, speaker recording, model weights or isolated track is included.
