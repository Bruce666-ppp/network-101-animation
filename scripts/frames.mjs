import { createHash } from "node:crypto";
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
    const version = createHash("sha256");
    for (const file of [
      "src/film/draw.ts",
      "scripts/frames.mjs",
      ...models.map((m) => "public/models/" + m + ".png"),
    ])
      version.update(fs.readFileSync(file));
    version.update(
      JSON.stringify([
        tr,
        data.cues.filter((c) => c.n === tr.n),
        data.bpm,
        data.beat0,
      ]),
    );
    const hash = version.digest("hex").slice(0, 12);
    const file = "output/cache/" + tr.n + "-" + hash + ".mp4";
    const receipt = "output/cache/" + tr.n + ".json";
    if (mode === "render" && fs.existsSync(file) && fs.existsSync(receipt)) {
      let prior = JSON.parse(fs.readFileSync(receipt));
      if (prior.hash === hash && prior.bytes === fs.statSync(file).size) {
        console.log("cached", tr.n, hash);
        continue;
      }
    }
    const now = Date.now();
    const count = mode === "test" ? Math.min(150, tr.length) : tr.length;
    const ff = spawn(
      ffmpeg,
      [
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-video_size",
        "1920x1080",
        "-pixel_format",
        "rgba",
        "-framerate",
        "30",
        "-filter_threads",
        "3",
        "-i",
        "pipe:0",
        "-an",
        "-vf",
        "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p",
        "-color_range",
        "tv",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-g",
        "60",
        "-x264-params",
        "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv",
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
        mode === "test" ? "cache/codec.mp4" : file,
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    const done = once(ff, "exit");
    let ctx = createCanvas(1920, 1080).getContext("2d");
    for (let i = 0; i < count; i++) {
      if (i % 120 === 0) {
        console.log(tr.n, i, tr.length);
        ctx = createCanvas(1920, 1080).getContext("2d");
      }
      draw(ctx, art, tr.start + i, false);
      const buf = ctx.canvas.data();
      await new Promise((yes, no) =>
        ff.stdin.write(buf, (e) => (e ? no(e) : yes())),
      );
    }
    ff.stdin.end();
    if ((await done)[0] !== 0) throw Error("Encoder failed");
    const seconds = (Date.now() - now) / 1000;
    if (mode === "render")
      fs.writeFileSync(
        receipt,
        JSON.stringify(
          { ...tr, hash, file, bytes: fs.statSync(file).size, seconds },
          null,
          2,
        ),
      );
    console.log("finished", tr.n, seconds, count / seconds);
  }
}
