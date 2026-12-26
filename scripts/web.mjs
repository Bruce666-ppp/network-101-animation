import { spawnSync } from "node:child_process";
import fs from "node:fs";
const video = "docs/video/network-101.mp4",
  master = "output/Network101.mp4";
fs.mkdirSync("docs/video", { recursive: true });
fs.mkdirSync("docs/subtitles", { recursive: true });
for (const name of fs
  .readdirSync("subtitles")
  .filter((x) => /\.(srt|vtt)$/.test(x)))
  fs.copyFileSync("subtitles/" + name, "docs/subtitles/" + name);
const run = (args) => {
  const res = spawnSync(
    process.env.FFMPEG || "ffmpeg",
    ["-y", "-hide_banner", "-loglevel", "error", "-i", master, "-an", ...args],
    { stdio: "inherit" },
  );
  if (res.status !== 0) throw Error("MP4 encoding failed. Check FFmpeg.");
};
const { frame } = JSON.parse(fs.readFileSync("src/data/timeline.json"));
const kbps = Math.floor((47500000 * 8 * 30) / frame / 1000);
const flags = [
  "-c:v",
  "libx264",
  "-b:v",
  kbps + "k",
  "-pix_fmt",
  "yuv420p",
  "-preset",
  "fast",
  "-threads",
  "10",
  "-passlogfile",
  "output/web",
];
if (fs.statSync(master).size <= 50000000)
  run(["-c", "copy", "-movflags", "+faststart", video]);
else {
  run([...flags, "-pass", "1", "-an", "-f", "null", "-"]);
  run([...flags, "-pass", "2", "-movflags", "+faststart", video]);
}
const bytes = fs.statSync(video).size;
console.log(video, bytes);
if (bytes > 50000000)
  throw Error("Over 50 MB. Check quality and size before staging.");
