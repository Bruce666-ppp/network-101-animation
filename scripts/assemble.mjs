import { resolve } from "node:path";
import fs from "node:fs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
const read = (file) => JSON.parse(fs.readFileSync(file));
const timeline = read("src/data/timeline.json");
const { frame, cues, tracks } = timeline;
const sound = process.env.MIX_SOURCE || "public/audio/Network101.m4a";
assert.notEqual(
  resolve(sound),
  resolve("output/Network101_Final.mp4"),
  "Choose a separate input for MIX_SOURCE",
);
if (!fs.existsSync(sound))
  throw Error(
    "Provide an aligned local mix or set MIX_SOURCE to the official film. See PRODUCTION.md.",
  );
assert.equal(tracks.length, 13);
assert.equal(cues.length, 215);
let time = 0;
const list = [],
  info = [
    ";FFMETADATA1",
    "title=Network 101 — 互联网究竟是如何运作的？",
    "comment=从一个数据包开始，理解互联网。",
  ];
for (const t of tracks) {
  const r = read("output/cache/" + t.n + ".json");
  assert.equal(time, t.start);
  assert.equal(t.length, r.length);
  assert.equal(t.start, r.start);
  assert.equal(r.bytes, fs.statSync(r.file).size);
  list.push(
    "file '" + r.file.replace(/^output\//, "") + "'",
    "duration " + (t.length / 30).toFixed(6),
  );
  time += r.length;
  info.push(
    "[CHAPTER]",
    "TIMEBASE=1/30",
    "START=" + t.start,
    "END=" + time,
    "title=" + String(t.n).padStart(2, "0") + "  " + t.title,
  );
}
assert.equal(time, frame);
fs.writeFileSync("output/list.txt", list.join("\n") + "\n");
fs.writeFileSync("output/film.ffmeta", info.join("\n") + "\n");
const run = spawnSync(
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
    "-i",
    sound,
    "-f",
    "ffmetadata",
    "-i",
    "output/film.ffmeta",
    "-map",
    "0:v:0",
    "-map",
    "1:a:0",
    "-map_metadata",
    "2",
    "-map_chapters",
    "2",
    "-metadata:s:a:0",
    "language=zho",
    "-c",
    "copy",
    "-video_track_timescale",
    "90000",
    "-movflags",
    "+faststart",
    "output/Network101_Final.mp4",
  ],
  { stdio: "inherit" },
);
if (run.status !== 0) throw Error("Mux failed");
console.log(
  "Final MP4",
  frame,
  "frames;",
  fs.statSync("output/Network101_Final.mp4").size,
  "bytes",
);
