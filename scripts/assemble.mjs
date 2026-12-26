import fs from "node:fs";
import { spawnSync } from "node:child_process";
const timeline = JSON.parse(fs.readFileSync("src/data/timeline.json"));
const list = timeline.tracks
  .map((t) => {
    if (!fs.existsSync("output/cache/" + t.n + ".mp4"))
      throw Error("Missing chapter " + t.n);
    return (
      "file 'cache/" + t.n + ".mp4'\nduration " + (t.length / 30).toFixed(6)
    );
  })
  .join("\n");
fs.writeFileSync("output/list.txt", list + "\n");
const result = spawnSync(
  process.env.FFMPEG || "ffmpeg",
  [
    "-v",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    "output/list.txt",

    "-map",
    "0:v:0",
    "-an",
    "-c",
    "copy",
    "-video_track_timescale",
    "90000",
    "-movflags",
    "+faststart",
    "output/Network101.mp4",
  ],
  { stdio: "inherit" },
);
if (result.status !== 0)
  throw Error("Assembly failed. Check FFmpeg and chapter files.");
