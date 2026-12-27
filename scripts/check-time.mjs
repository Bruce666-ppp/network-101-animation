import { createCanvas } from "@napi-rs/canvas";
import assert from "node:assert/strict";
import fs from "node:fs";
const read = (x) => JSON.parse(fs.readFileSync(x));
const { frame, cues, tracks } = read("src/data/timeline.json");
const ctx = createCanvas(1900, 1080).getContext("2d");
let frame0 = 0,
  widest = [0, 0],
  shortest = 1e10,
  fast = [],
  anomalies = [];
for (let i = 0; i < cues.length; i++) {
  const c = cues[i];
  assert.equal(c.start, frame0);
  assert(c.end > c.start && c.inFrame <= c.start && c.outFrame >= c.end);
  assert(c.start <= c.subIn && c.subOut <= c.end && c.subOut > c.subIn, c.id);
  if (
    c.at < c.start ||
    c.at >= c.end ||
    !c.zh.includes(c.key) ||
    c.units.some(
      (a, j) => a < c.start - 1 || a > c.end + 1 || a < c.units[j - 1],
    )
  )
    anomalies.push(c.id);
  assert(c.spokenIn <= c.spokenOut);
  const len = (c.subOut - c.subIn) / 30;
  shortest = Math.min(len, shortest);
  if (c.zh.replace(/[^一-龥A-Za-z0-9]/g, "").length / len > 7.8 || len < 1.18)
    fast.push([c.id, c.zh, len]);
  for (const [j, k, size] of [
    [0, "zh", "700 48px"],
    [1, "en", "400 31px"],
  ]) {
    ctx.font =
      size +
      ' Arial, "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
    const w = ctx.measureText(c[k]).width;
    widest[j] = Math.max(widest[j], w);
    assert(w <= 1720, c.id + " " + c[k]);
  }
  frame0 = c.end;
}
assert.equal(frame, frame0);
for (const t of tracks) {
  const a = cues.filter((c) => c.n === t.n);
  assert.equal(a[0].start, t.start);
  assert.equal(a.at(-1).end, t.start + t.length);
}
console.log({
  chapters: tracks.length,
  cues: cues.length,
  frame,
  seconds: frame / 30,
  widest,
  shortest,
  fast,
  anomalies,
});
if (anomalies.length) process.exitCode = 1;
