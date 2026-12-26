import { createCanvas } from "@napi-rs/canvas";
import fs from "node:fs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
const json = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const { frame, cues, tracks } = json("src/data/timeline.json");
const script = json("src/data/script.json");
assert.equal(script.length, 13);
assert.equal(cues.length, script.flat().length);
let time = 0;
for (const [index, c] of cues.entries()) {
  assert.equal(c.start, time);
  assert(c.end > time && c.zh && c.en);
  assert.deepEqual([c.zh, c.en], script[c.n - 1][c.j]);
  time = c.end;
}
assert.equal(time, frame);

const ctx = createCanvas(1920, 1080).getContext("2d");
for (const [key, font] of [
  ["zh", "700 48px"],
  ["en", "400 31px"],
]) {
  ctx.font =
    font +
    ' Arial, "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
  for (const c of cues) assert(ctx.measureText(c[key]).width <= 1720, c[key]);
}
for (const t of tracks) {
  const rows = cues.filter((x) => x.n === t.n);

  assert.equal(t.start, rows[0].start);
  assert.equal(t.start + t.length, rows.at(-1).end);
  assert.deepEqual(
    rows.map((x) => x.end - t.start),
    json("src/data/markers.json")[t.n - 1],
  );
}
const dir = "docs/";
for (const m of fs
  .readFileSync(dir + "index.html", "utf8")
  .matchAll(/(?:href|src|poster)="\.\/([^"]+)"/g))
  assert(fs.existsSync(dir + m[1]), m[1]);
for (const name of ["zh-CN.srt", "en-US.srt", "zh-CN.vtt", "en-US.vtt"]) {
  const text = fs.readFileSync("subtitles/" + name, "utf8");
  assert.equal(text, fs.readFileSync(dir + "subtitles/" + name, "utf8"));
  assert.equal(text.split(" --> ").length, cues.length + 1);
}
const poster = fs.readFileSync(dir + "poster.png");
assert.equal(poster.readUInt32BE(16), 1920);
assert.equal(poster.readUInt32BE(20), 1080);
for (const path of ["output/Network101.mp4", dir + "video/network-101.mp4"]) {
  if (!fs.existsSync(path) && path.startsWith("output/")) continue;
  const r = spawnSync(
    process.execPath,
    [
      "node_modules/@remotion/cli/remotion-cli.js",
      "ffprobe",
      "-v",
      "error",
      "-show_streams",
      "-of",
      "json",
      path,
    ],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 0, r.stderr);
  const { streams } = JSON.parse(r.stdout);
  const v = streams.find((s) => s.codec_type === "video"),
    a = streams.find((s) => s.codec_type === "audio");
  assert.equal(v.codec_name, "h264");
  assert.equal(a, undefined);
  assert.equal(streams.length, 1);
  assert.equal(v.width, 1920);
  assert.equal(v.height, 1080);
  assert.equal(v.avg_frame_rate, "30/1");
  assert.equal(+v.nb_frames, frame);
  assert(Math.abs(+v.duration - frame / 30) < 0.01);
  const bytes = fs.statSync(path).size;
  console.log(
    path,
    bytes,
    v.codec_name,
    v.width,
    v.height,
    v.avg_frame_rate,
    v.nb_frames,
    "silent",
    v.duration,
  );
  if (path.startsWith(dir)) {
    assert(bytes <= 50000000);
    const data = fs.readFileSync(path);
    assert(
      data.indexOf("moov") > 0 && data.indexOf("moov") < data.indexOf("mdat"),
    );
  }
}
console.log(
  "Verified",
  script.length,
  "chapters,",
  cues.length,
  "cues and page assets.",
);
