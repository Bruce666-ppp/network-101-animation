import fs from "node:fs";
const write = (f, s) => fs.writeFileSync(f, s);
const read = (p) => fs.readFileSync(p, "utf8").trim();
const pad = (n) => String(n).padStart(2, "0");
const clock = (f) =>
  new Date(Math.round((f * 1000) / 30)).toISOString().slice(11, 23);
const scenes = read("src/data/film.txt").split(/^# /m).slice(1);
let frame = 0,
  cues = [],
  tracks = [],
  script = [],
  transcript = "# Network 101 · 互联网究竟是如何运作的？\n";
for (const [i, s] of scenes.entries()) {
  const [head, ...lines] = s.trim().split(/\r?\n/),
    [title, english] = head.split("|");
  const start = frame,
    n = i + 1;
  const ends = JSON.parse(read("src/data/markers.json"))[i];
  const length = ends.at(-1);
  if (ends.length !== lines.length) throw Error("Check chapter " + n);
  const arr = lines.map((s) => s.split("|"));
  const pairs = arr.map(([, z, e]) => [z, e]);
  script.push(pairs);
  tracks.push({ start, n, length, title, english });
  transcript +=
    "\n## " +
    pad(n) +
    "　" +
    title +
    " · " +
    english +
    "　" +
    clock(start) +
    "\n\n" +
    pairs.map((x) => x[0]).join("") +
    "\n\n" +
    pairs.map((x) => x[1]).join(" ") +
    "\n";
  arr.forEach(([shot, zh, en], j) => {
    let l = j,
      r = j;
    while (l > 0 && arr[l - 1][0] === shot) l--;
    while (r + 1 < arr.length && arr[r + 1][0] === shot) r++;
    const end = start + ends[j];
    if (end <= frame || !en) throw Error("Check " + zh);
    cues.push({
      n,
      j,
      shot,
      zh,
      en,
      start: frame,
      end,
      inFrame: start + (ends[l - 1] || 0),
      outFrame: start + ends[r],
      step: j - l,
    });
    frame = end;
  });
}
write("src/data/script.json", JSON.stringify(script, null, 2));
write(
  "src/data/timeline.json",
  JSON.stringify({ frame, cues, tracks }, null, 2),
);
write("subtitles/transcript.md", transcript);
for (const lang of ["zh", "en"])
  for (const ext of ["srt", "vtt"]) {
    const v = ext === "vtt",
      stamp = (f) => clock(f).replace(".", v ? "." : ",");
    write(
      "subtitles/" + (lang === "zh" ? "zh-CN" : "en-US") + "." + ext,
      (v ? "WEBVTT\n\n" : "") +
        cues
          .map(
            (c, i) =>
              (v ? "" : i + 1 + "\n") +
              stamp(c.start) +
              " --> " +
              stamp(c.end) +
              "\n" +
              c[lang] +
              "\n",
          )
          .join("\n"),
    );
  }
console.log(frame, cues.length, clock(frame));
