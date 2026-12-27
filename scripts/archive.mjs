// Check the archived captions and optionally stage only the public viewing files.
import fs from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
const read = (p) => fs.readFileSync(p, "utf8");
const json = (p) => JSON.parse(read(p));
const [cmd = "check", file = "output/Network101_Final.mp4"] =
  process.argv.slice(2);
assert(["check", "verify", "site"].includes(cmd));
const { tracks, cues, frame, fps } = json("src/data/timeline.json");
const script = json("src/data/script.json").flat();
const { segments } = json("production/narration_timeline.json");
assert.equal(cues.length, 215);
assert.equal(segments.length, cues.length);
assert.equal(tracks.length, 13);
assert.equal(frame, 21266);
const assets = ["index.html", "styles.css", "poster.png"];
const ms = (stamp) => {
  const [h, m, s, f] = stamp.split(/[.:,]/).map(Number);
  return 3600000 * h + 60000 * m + 1000 * s + f;
};
for (const [lang, key] of [
  ["en-US", "en"],
  ["zh-CN", "zh"],
]) {
  for (const type of ["srt", "vtt"]) {
    const asset = "subtitles/" + lang + "." + type;
    assets.push(asset);
    const text = read("docs/" + asset).replaceAll("\r", "");
    const blocks = text.trim().split(/\n\n+/);
    if (type === "vtt") assert.equal(blocks.shift(), "WEBVTT");
    assert.equal(blocks.length, cues.length);
    for (const [i, block] of blocks.entries()) {
      const lines = block.split("\n"),
        c = cues[i];
      if (type === "srt") assert.equal(lines.shift(), String(i + 1));
      const [a, b] = lines.shift().split(" --> ").map(ms);
      assert.equal(c.id, segments[i].id);
      assert.deepEqual(script[i], [c.zh, c.en]);
      assert.equal(a, Math.round((1000 * c.subIn) / fps));
      assert.equal(b, Math.round((1000 * c.subOut) / fps));
      assert(a < b && a >= 0 && b <= Math.ceil((frame * 1000) / fps));
      assert.equal(lines.join("\n"), c[key]);
    }
  }
}
console.log(
  "Verified all four caption files against",
  cues.length,
  "timed cues.",
);
if (cmd !== "check") {
  const expected = read("production/Network101_Final.sha256")
    .trim()
    .split(/\s+/)[0];
  const hash = createHash("sha256");
  for await (const bytes of fs.createReadStream(file)) hash.update(bytes);
  assert.equal(hash.digest("hex"), expected, "Release checksum mismatch");
  if (cmd === "site") {
    fs.mkdirSync("output/site/video", { recursive: true });
    fs.mkdirSync("output/site/subtitles", { recursive: true });
    for (const asset of assets)
      fs.copyFileSync("docs/" + asset, "output/site/" + asset);
    fs.copyFileSync(file, "output/site/video/Network101_Final.mp4");
    console.log("Staged the verified film and website in output/site.");
  } else {
    const probe = spawnSync(
      process.env.FFPROBE || "ffprobe",
      ["-v", "error", "-show_streams", "-show_chapters", "-of", "json", file],
      { encoding: "utf8" },
    );
    if (probe.error) throw probe.error;
    assert.equal(probe.status, 0, probe.stderr);
    const { streams, chapters } = JSON.parse(probe.stdout);
    const [video, audio] = streams;
    assert.deepEqual(
      [
        video.codec_name,
        video.width,
        video.height,
        video.pix_fmt,
        video.r_frame_rate,
        Number(video.nb_frames),
      ],
      ["h264", 1920, 1080, "yuv420p", "30/1", frame],
    );
    assert.equal(audio.codec_name, "aac");
    assert.equal(audio.channels, 2);
    assert.equal(chapters.length, tracks.length);
    for (const stream of [video, audio])
      assert(Math.abs(stream.duration - frame / fps) < 0.001);
    console.log("Release asset verified", expected);
  }
}
