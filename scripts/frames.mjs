import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import { buildSync } from "esbuild";
import fs from "node:fs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const data = JSON.parse(fs.readFileSync("src/data/timeline.json"));
fs.mkdirSync("output/cache", { recursive: true });
buildSync({
  entryPoints: ["src/film/draw.ts"],
  bundle: true,
  platform: "node",
  outfile: "output/cache/draw.cjs",
});
const { draw, models } = require("../output/cache/draw.cjs");
const art = {};
await Promise.all(
  models.map(
    async (name) =>
      (art[name] = await loadImage("public/models/" + name + ".png")),
  ),
);
const render = (frame, scale = 1, poster = false) => {
  const canvas = createCanvas(1920 * scale, 1080 * scale),
    g = canvas.getContext("2d");
  g.scale(scale, scale);
  draw(g, art, frame, poster);
  return canvas;
};
const [mode, begin, end] = process.argv.slice(2);
if (mode === "stills") {
  for (const c of data.cues.filter((c) => c.step === 0))
    fs.writeFileSync(
      "output/cache/" + c.shot + ".png",
      render(
        c.inFrame + Math.floor((c.outFrame - c.inFrame) * 0.48),
        0.25,
      ).toBuffer("image/png"),
    );
  fs.writeFileSync("docs/poster.png", render(0, 1, true).toBuffer("image/png"));
} else {
  const ffmpeg = process.env.FFMPEG || "ffmpeg";
  for (const tr of data.tracks.filter(
    (t) => t.n >= Number(begin || 1) && t.n <= Number(end || 13),
  )) {
    const file = "output/cache/" + tr.n + ".mp4";
    const ff = spawn(
      ffmpeg,
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        "30",
        "-vcodec",
        "mjpeg",
        "-i",
        "pipe:0",
        "-an",
        "-pix_fmt",
        "yuv420p",
        "-c:v",
        "libx264",
        "-threads",
        "5",
        "-preset",
        "veryfast",
        "-crf",
        "15",
        "-video_track_timescale",
        "90000",
        file,
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    const done = once(ff, "exit");
    let ctx = createCanvas(1920, 1080).getContext("2d");
    for (let i = 0; i < tr.length; i++) {
      if (i % 120 === 0) {
        console.log(tr.n, i, tr.length);
        ctx = createCanvas(1920, 1080).getContext("2d");
      }
      draw(ctx, art, tr.start + i, false);
      const buf = ctx.canvas.toBuffer("image/jpeg", 97);
      if (!ff.stdin.write(buf)) await once(ff.stdin, "drain");
    }
    ff.stdin.end();
    if ((await done)[0] !== 0) throw Error("Encoder failed");
    console.log("finished", tr.n);
  }
}
