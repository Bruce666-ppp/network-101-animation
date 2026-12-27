# Network 101 — How Does the Internet Actually Work?

**[Watch the full film](https://bruce666-ppp.github.io/network-101-animation/)** · **[Download Video (MP4)](https://github.com/Bruce666-ppp/network-101-animation/releases/download/v1.0.0/Network101_Final.mp4)** · [Release v1.0.0](https://github.com/Bruce666-ppp/network-101-animation/releases/tag/v1.0.0)

[![Network 101 artwork showing a computer, hotel, campus, router and server](docs/poster.png)](https://bruce666-ppp.github.io/network-101-animation/)

## Project Overview

How does a message find the right application on the right device? Network 101 follows a packet through a miniature city. A hotel address leads to an explanation of IP, a room number introduces ports, and a front desk keeps track of replies. The final chapter sequence brings these ideas together in a browser's first visit to a website.

The project pairs each everyday analogy with a technical diagram. As the narration moves from the story to the protocol, the camera moves from buildings to devices, packets and address fields.

## Watch the Full Video

[Open the player](https://bruce666-ppp.github.io/network-101-animation/) to watch the 11-minute, 49-second film in a desktop or mobile browser. The audio is AI-generated Mandarin narration with music. Chinese and English subtitles are visible in the picture. Separate timed captions and reading scripts are also available.

| Language | Script | SubRip | WebVTT |
| --- | --- | --- | --- |
| 中文 · Mandarin | [中文讲稿](production/script.zh.md) | [SRT](docs/subtitles/zh-CN.srt) | [VTT](docs/subtitles/zh-CN.vtt) |
| English · Translation | [English script](production/script.en.md) | [SRT](docs/subtitles/en-US.srt) | [VTT](docs/subtitles/en-US.vtt) |

## Download MP4

**[Network101_Final.mp4](https://github.com/Bruce666-ppp/network-101-animation/releases/download/v1.0.0/Network101_Final.mp4)** is a standalone 100.4 MB film with 13 chapter markers. It contains 1920 × 1080 H.264 video at 30 fps and 44.1 kHz AAC stereo audio. The [SHA-256 file](production/Network101_Final.sha256) identifies the approved master.

## Topics Covered

| Chapters | Question | Concepts |
| --- | --- | --- |
| 01–03 | Where does a packet go? | Clients and servers, IP addresses, network interfaces, ports, LANs and routing |
| 04–06 | How do private networks communicate? | IPv4 address space, NAT, firewalls, peer discovery, STUN and relays |
| 07–09 | Who can read a message, and who sent it? | Encryption, metadata, key agreement, integrity and authentication |
| 10–11 | How do remote access and transport work? | Authorized campus access, VPN encapsulation, TCP reliability and UDP |
| 12–13 | What happens after pressing Enter? | DNS, TCP, TLS, HTTP, HTTPS, HTTP/3, QUIC and page rendering |

## Production Workflow

1. Develop a bilingual script and map each line to a visual event.
2. Generate Mandarin speech in 52 groups with the local Qwen3-TTS Dylan voice. Align the resulting speech to 215 caption cues.
3. Render miniature assets in Blender. Animate packet paths, camera moves and diagrams using the measured cue and keyword timings.
4. Arrange the 94 BPM music around the voice, automate its level and master the stereo mix.
5. Render each chapter, mux the picture and mix with FFmpeg, then verify the completed file and all four subtitle tracks.

AI assisted with the writing, translation, modeling code, animation implementation and quality checks. The project creator directed the work and selected the final cut.

## Technical Implementation

React and Remotion provide the composition and preview. The offline renderer reuses the TypeScript Canvas drawing code and sends RGBA frames to FFmpeg. The final timeline contains 21,266 frames and 88 continuous shot groups. The Pages workflow verifies the release file before packaging it with the player for same-origin streaming. The MP4 lives in GitHub Releases and the deployed site, outside the source tree.

## Repository Structure

| Path | Contents |
| --- | --- |
| [src](src/) | Remotion composition, Canvas drawing code, bilingual cues and timing |
| [models](models/) and [public/models](public/models/) | Procedural Blender generator and 17 rendered components |
| [production](production/) | Scripts, narration recipe, cue alignment, music automation and checksum |
| [scripts](scripts/) | Speech, alignment, mastering, rendering, muxing, validation and site packaging |
| [docs](docs/) | Player, cover art and optional timed captions |
| [Pages workflow](.github/workflows/pages.yml) | Release verification and static-site deployment |

## Reproduction Guide

Use Node.js 22 or newer with npm. From the repository root, run

~~~sh
npm ci
npm run check
npm start
~~~

The preview works with the committed timing and models. It runs silently until a local mix is supplied. The [production guide](PRODUCTION.md) explains chapter rendering, local audio inputs, final assembly, verification and site staging. The distributed MP4 is the reference for the approved timing and sound.

## Credits & Licensing

Read [CREDITS.md](CREDITS.md) and the [asset manifest](ASSETS.md) for the AI voice, BombinSound's music, attribution and reuse conditions. The [MIT license](LICENSE) applies to original project code. Film and third-party media rights are separate.
