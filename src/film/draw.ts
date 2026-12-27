import data from "../data/timeline.json";
type Ink = CanvasRenderingContext2D;
export type Art = Record<string, CanvasImageSource>;
export const models =
  "hotel computer server school house office room router clerk truck mail box lock safe person guest other".split(
    " ",
  );
const navy = "#16253c",
  ink = "#212737",
  muted = "#52637a",
  blue = "#2053ce",
  gold = "#eb882a",
  white = "#fffefa",
  mint = "#208264",
  red = "#c14542",
  pale = "#dce8ff",
  paper = "#F6F3EB";
const clamp = (v: number) => Math.min(1, Math.max(v, 0));
const E = (v: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const map = (a: string, b: string, t: number) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(
        mix(
          parseInt(a.slice(i, i + 2), 16),
          parseInt(b.slice(i, i + 2), 16),
          t,
        ),
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const pad = (v: number) => String(v).padStart(2, "0");
export function draw(g: Ink, img: Art, f: number, poster = false) {
  const c = data.cues.find((c) => c.end > f) ?? data.cues.at(-1)!;
  const { n, j, shot, zh, en, inFrame, outFrame, step } = c,
    track = data.tracks.find((tr) => tr.n === n)!;
  const on = (word: string) => {
    const loc = zh.indexOf(word);
    return loc < 0
      ? c.at
      : (c.units[(zh.slice(0, loc).match(/[a-zA-Z0-9一-龥]/g) || []).length] ??
          c.at);
  };
  const speech = (id: string) => data.cues.find((v) => v.id === id) ?? c;
  const pop =
    E((f - c.at + 3) / 8) *
    (1 - E((f - c.till - 4) / 11)) *
    (0.94 + 0.06 * (1 - E(Math.abs(f - c.accent) / 9)));
  const beatPhase = (((f / 30 - data.beat0) * data.bpm) / 60 + 1) % 1;
  const beat = 1 - E(beatPhase * 2.6);
  const lead = Math.max(c.start, Math.round(c.spokenIn * 30) - 3);
  const stop = Math.min(c.end, Math.round(c.spokenOut * 30) + 3);
  const pivot = Math.max(lead + 3, Math.min(stop - 3, (c.at + c.till) * 0.5));
  const base = clamp((f - lead) / Math.max(1, stop - lead));
  const t = clamp(
      0.56 * base +
        0.44 *
          (f <= pivot
            ? 0.5 * clamp((f - lead) / (pivot - lead))
            : 0.5 + 0.5 * clamp((f - pivot) / (stop - pivot))),
    ),
    p = E(t),
    u = clamp((f - inFrame) / (outFrame - inFrame)),
    q = E(u),
    first = E((f - inFrame + 1) / 12);
  const wave = Math.sin(f * 0.077);
  g.save();
  g.lineJoin = "round";
  g.lineCap = "round";
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    col: string,
    border = "",
    lw = 2,
  ) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = col;
    g.fill();
    if (border) {
      g.lineWidth = lw;
      g.strokeStyle = border;
      g.stroke();
    }
  }
  function line(
    x: number,
    y: number,
    X: number,
    Y: number,
    color = blue,
    width = 5,
    dash: number[] = [],
  ) {
    g.beginPath();
    g.setLineDash(dash);
    g.lineWidth = width;
    g.strokeStyle = color;
    g.moveTo(x, y);
    g.lineTo(X, Y);
    g.stroke();
    g.setLineDash([]);
  }
  function oval(x: number, y: number, w: number, h: number, col: string) {
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
  }
  function text(
    s: string,
    x: number,
    y: number,
    size = 34,
    col = ink,
    weight = 700,
    align: CanvasTextAlign = "center",
    max = 1720,
  ) {
    g.font =
      weight +
      " " +
      size +
      'px Arial, "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
    g.textAlign = align;
    g.textBaseline = "middle";
    g.fillStyle = col;
    g.fillText(s, x, y, max);
  }
  function pill(
    s: string,
    x: number,
    y: number,
    bg = blue,
    fg = white,
    size = 29,
  ) {
    const w = [...s].reduce(
      (v, h) => v + (h.charCodeAt(0) < 128 ? 0.6 : 1) * size,
      46,
    );
    rect(x - w / 2, y - size * 0.91, w, size * 1.82, size * 0.91, bg);
    text(s, x, y + 1, size, fg, 700, "center", w - 20);
  }
  function layer(alpha: number, fn: () => void) {
    if (alpha <= 0) return;
    g.save();
    g.globalAlpha *= clamp(alpha);
    fn();
    g.restore();
  }
  function shadow(x: number, y: number, s: number) {
    g.save();
    g.translate(x, y);
    g.scale(1, 0.235);
    const gradient = g.createRadialGradient(0, 0, 0, 0, 0, s / 2);
    gradient.addColorStop(0, "rgba(32,46,67,.24)");
    gradient.addColorStop(0.6, "rgba(52,59,74,.095)");
    gradient.addColorStop(1, "rgba(45,51,69,0)");
    g.fillStyle = gradient;
    g.fillRect(-s / 2, -s / 2, s, s);
    g.restore();
  }
  function model(
    name: string,
    x: number,
    y: number,
    size: number,
    label = "",
    sh = true,
  ) {
    if (size < 1) return;
    if (
      !poster &&
      sh &&
      size >= 178 &&
      [
        "pair",
        "plain",
        "cipher",
        "goals",
        "keys",
        "meta",
        "law",
        "uses",
        "secret",
        "cert",
        "derive",
        "os",
        "interface",
        "school",
        "home",
        "office",
        "space",
        "rooms",
        "mitm",
        "observer",
      ].includes(shot)
    )
      size *= 0.966 + 0.045 * q;
    if (sh)
      shadow(
        x + size * 0.045,
        y +
          size *
            (name === "school" || name === "router" || name === "truck"
              ? 0.33
              : 0.405),
        size * 1.14,
      );
    g.drawImage(img[name], x - size / 2, y - size / 2, size, size);
    if (label)
      text(label, x, y + size * 0.5 + 48, 33, navy, 700, "center", 440);
  }
  function path(
    x: number,
    y: number,
    X: number,
    Y: number,
    r = p,
    color = blue,
    kind = "mail",
    scale = 95,
    mode = "",
  ) {
    if (mode === "tunnel") {
      line(x, y, X, Y, "#99beff", 117);
      line(x, y, X, Y, "#d8e7ff", 110);
      line(x, y - 39, X, Y - 39, "#f2f8ff", 10);
    }
    line(
      x,
      y,
      X,
      Y,
      color === "none" ? pale : color,
      mode === "tunnel" ? 3 : 5,
      color === red ? [12, 16] : [],
    );
    if (kind) {
      const cur = mix(x, X, r),
        cy = mix(y, Y, r);
      const halo = 0.16 * Math.sin(Math.PI * r);
      layer(halo, () => oval(cur, cy, scale * 0.56, scale * 0.56, color));
      model(kind, cur, cy - 6, scale * (1 + 0.055 * pop), "", false);
    }
  }
  function chain(
    ids: string,
    labels: string,
    kind = "mail",
    color = blue,
    mode = "",
    r = p,
  ) {
    const names = ids.split(" "),
      ls = labels.split("|"),
      gap = 1280 / (names.length - 1),
      s =
        names.length === 2
          ? 338
          : names.length === 3
            ? 292
            : names.length === 4
              ? 244
              : 194;
    for (let i = 1; i < names.length; i++) {
      const a = 320 + (i - 1) * gap,
        b = a + gap,
        k = r * (names.length - 1) - i + 1;
      path(
        a + s * 0.41,
        482,
        b - s * 0.41,
        482,
        clamp(k),
        color,
        k >= 0 && k <= 1 ? kind : "",
        88,
        mode,
      );
    }
    names.forEach((name, i) =>
      model(
        name,
        320 + gap * i,
        471 - 8 * E((f - inFrame - i * 3) / 18),
        s,
        ls[i],
      ),
    );
  }
  function sub(s: string, en: string) {
    text(s, 960, 198, 54, navy);
    text(en, 960, 259, 29, blue, 600);
  }
  function note(s: string) {
    text(s, 960, 738, 31, muted, 600);
  }
  function zone(x: number, y: number, w: number, h: number) {
    rect(x, y, w, h, 56, "#e8edf3", "#c8d4df", 2);
  }
  function city(zoom: number, offset: number, hero = false) {
    g.save();
    g.translate(960 + offset, hero ? 589 : 504);
    g.scale(zoom, zoom);
    const road = (x: number, y: number, X: number, Y: number) => {
      line(x, y + 9, X, Y + 9, "#bcc4cc", 62);
      line(x, y, X, Y, white, 60);
      line(x, y, X, Y, "#d5dce4", 50);
      line(x, y, X, Y, white, 3, [18, 20]);
    };
    for (let i = -1; i <= 1; i++)
      road(-820, -115 + 127 * i, 820, 115 + 127 * i);
    for (let i = -2; i <= 2; i++)
      road(i * 324 - 192, 244 + i * 45, i * 324 + 192, -244 + i * 45);
    const pts: [string, number, number, number][] = [
      ["server", -590, -177, 161],
      ["office", -238, -151, 232],
      ["school", 143, -120, 265],
      ["house", 520, -63, 193],
      ["hotel", -682, 8, 226],
      ["house", -354, 22, 172],
      ["hotel", -15, 5, 252],
      ["router", 340, 49, 197],
      ["office", 686, 67, 263],
      ["school", -486, 168, 253],
      ["computer", -145, 194, 166],
      ["truck", 147, 169, 126],
      ["server", 484, 209, 203],
    ];
    for (const [id, x, y, s] of pts) model(id, x, y, s);
    if (!hero) {
      const a = -710 + 1420 * u;
      model("truck", a, a * 0.14 + 105, 89);
      model("mail", -a, -a * 0.14 - 131, 102, "", false);
    }
    g.restore();
  }
  function brand(x: number, y: number, s: number) {
    model("mail", x - 2.85 * s, y, s * 1.09, "", false);
    text("Network", x - 0.08 * s, y, s, navy);
    text("101", x + 2.85 * s, y, s, blue);
  }
  rect(0, 0, 1920, 1080, 0, paper);
  if (poster) {
    brand(940, 102, 45);
    text("互联网究竟是如何运作的？", 960, 238, 100, navy);
    text("How Does the Internet Actually Work?", 960, 330, 44, blue);
    for (let i = 0; i < 3; i++) {
      line(168, 676 + i * 36, 1752, 676 + i * 36, "#d6d9d7", 2, [6, 16]);
    }
    path(490, 632, 1430, 632, 0.23);
    model("mail", 1202, 621, 120, "", false);
    model("school", 542, 523, 231);
    model("hotel", 1356, 486, 241);
    model("computer", 312, 650, 426);
    model("router", 960, 642, 405);
    model("server", 1576, 608, 447);
    text("从一个数据包开始，理解互联网。", 960, 963, 43, navy);
    g.restore();
    return;
  }
  const clean = shot === "intro" || shot === "end";
  if (!clean) {
    text(pad(n), 160, 85, 62, blue);
    line(232, 57 - 5 * beat, 232, 112 + 5 * beat, gold, 5);
    text(track.title, 267, 76, 38, navy, 700, "left");
    text(track.english, 268, 119, 24, muted, 400, "left");
    brand(1651, 87, 35);
    for (let i = 0; i < 13; i++)
      rect(118 + i * 130, 1009, 115, 5, 2, i < n - 1 ? blue : "#d5d8da");
    rect(
      118 + (n - 1) * 130,
      1009,
      Math.max(2, (115 * (f - track.start)) / track.length),
      5,
      2,
      blue,
    );
  }
  const alpha =
    shot === "end"
      ? 1
      : Math.min(1, 0.46 + (f - inFrame + 1) / 8, 0.48 + (outFrame - f) / 7);
  g.save();
  g.globalAlpha = alpha;
  g.translate(0, 17 * (1 - first));
  g.beginPath();
  g.rect(0, 143, 1920, 647);
  g.clip();
  switch (shot) {
    case "intro":
    case "end":
      g.save();
      g.translate(960, 468);
      g.scale(0.96 + 0.04 * q, 0.96 + 0.04 * q);
      g.translate(-960, -468);
      brand(937, 341, 147);
      text(
        shot === "intro"
          ? "互联网究竟是如何运作的？"
          : "从一个数据包开始，理解互联网。",
        960,
        537,
        70,
      );
      text(
        shot === "intro"
          ? "How Does the Internet Actually Work?"
          : "Understand the Internet, One Packet at a Time.",
        960,
        645,
        46,
        blue,
      );
      g.restore();
      break;
    case "city":
    case "world":
    case "recap":
      if (n === 1 && shot === "city") {
        const send = speech("01.02"),
          hit = send.units[2],
          receive = send.units[9];
        const zoom = E((f - hit) / (outFrame - hit - 5)),
          arrive = E((f - hit) / Math.max(18, receive - hit)),
          ping = E((f - hit + 5) / 11),
          spread = E((f - send.start + 23) / 22);
        layer(zoom, () => city(1.18 - 0.39 * zoom, 0));
        for (let i = 0; i < 2; i++) {
          const appear = i ? spread : 1;
          layer(appear * (1 - E((f - receive - 3) / 23)), () => {
            g.save();
            g.translate(i ? 1570 : 960 - 610 * spread, 452);
            const sc = (1 - 0.57 * zoom) * (0.86 + 0.14 * E(f / 23));
            g.scale(sc, sc);
            shadow(0, 288, 422);
            rect(-154, -280, 323, 578, 57, "#8098b1");
            rect(-162, -292, 322, 579, 57, navy);
            rect(-146, -275, 290, 544, 46, white);
            rect(-48, -262, 96, 18, 9, navy);
            rect(-96, 231, 192, 9, 5, navy);
            oval(-87, -171, 25, 25, i ? mint : gold);
            rect(-42, -184, 121, 21, 11, "#c7d7eb");
            model("mail", 0, -18, 184, "", false);
            const active = i ? arrive : 1 - ping;
            rect(
              -111,
              129,
              222,
              66,
              33,
              active > 0.6 ? (i ? mint : blue) : muted,
            );
            text(
              i
                ? arrive > 0.85
                  ? "已收到"
                  : "等待中"
                : ping > 0.45
                  ? "已发出"
                  : "发送",
              0,
              162,
              31,
              white,
            );
            if (!i && f > hit - 6 && f < hit + 9) {
              layer(1 - ping, () => {
                g.beginPath();
                g.arc(69, 159, 10 + ping * 61, 0, Math.PI * 2);
                g.strokeStyle = gold;
                g.lineWidth = 9;
                g.stroke();
              });
            }
            g.restore();
          });
        }
        if (f > hit - 3 && f < receive + 7)
          layer(E((f - hit + 3) / 6) * (1 - E((f - receive) / 7)), () => {
            model(
              "mail",
              444 + 1030 * arrive,
              452 - 149 * Math.sin(arrive * Math.PI),
              149,
              "",
              false,
            );
          });
      } else if (n === 1) {
        city(0.78 + 0.032 * q, 0);
      } else city(0.89 + 0.09 * q, -45 + 90 * q);
      if (shot === "recap")
        pill(
          ["地址与端口", "地址转换", "下一跳", "加密与身份验证"][step],
          960,
          209,
        );
      if (shot === "world") {
        pill("互联网   /   Internet", 960, 209);
        const points = [
          [416, 497],
          [782, 353],
          [1229, 534],
          [1354, 650],
          [1510, 430],
        ];
        for (let i = 1; i < points.length; i++) {
          const [x, y] = points[i - 1],
            [X, Y] = points[i],
            r = E(5 * u - i + 1);
          layer(0.8 * r, () => {
            line(x, y, mix(x, X, r), mix(y, Y, r), white, 10);
            line(x, y, mix(x, X, r), mix(y, Y, r), blue, 4);
            oval(X, Y, 11, 11, blue);
            oval(X, Y, 5 + beat * 2, 5 + beat * 2, white);
          });
        }
      }
      break;
    case "packet":
      sub("从一封信到许多小包", "数据包   /   Packet");
      for (let i = 0; i < 5; i++) {
        const s = E((f - speech("01.08").at + 11 - i * 3) / 21);
        model(
          "mail",
          960 + (i - 2) * 311 * s,
          505 +
            22 * Math.sin(i + f * 0.05) * s -
            (step > 0
              ? 44 * Math.pow(Math.sin(Math.PI * clamp(1.9 * t - i * 0.21)), 2)
              : 0),
          340 - 123 * s,
        );
        layer(s, () => text(pad(i + 1), 960 + (i - 2) * 311, 696, 28, blue));
      }
      break;
    case "client":
      sub("一次请求，一次响应", "Client   /   Server");
      chain(
        "computer server",
        "客户端|服务器",
        "mail",
        step === 1 ? mint : blue,
        "",
        step === 1 ? 1 - p : p,
      );
      pill(
        step === 1 ? "←  响应" : "请求  →",
        960,
        391,
        step === 1 ? mint : blue,
      );
      break;
    case "hotel":
      city(1.06 + 0.2 * q, 0);
      layer(0.62 * q, () => rect(0, 140, 1920, 660, 0, paper));
      model("hotel", 947, 482, 285 + 223 * q);
      {
        const r = step ? E((f - c.at + 10) / 15) : 0;
        layer(1 - r, () => pill("10 号", 959, 213 - 26 * r));
        layer(r, () => pill("192.168.1.10", 959, 240 - 27 * r));
      }
      break;
    case "interface":
      sub(
        "网络接口",
        "Network Interface   ·   Internet Protocol Address (IP Address)",
      );
      model("computer", 559, 484, 407);
      for (let i = 0; i < 2; i++) {
        const y = 414 + i * 167;
        path(
          765,
          493,
          1125,
          y,
          step === 1 ? E((f - on(i ? "无线" : "网线") + 4) / 15) : p,
          i ? mint : blue,
          "mail",
          70,
        );
        rect(1110, y - 54, 516, 106, 24, white);
        text(i ? "无线接口" : "有线接口", 1234, y, 32);
        text(i ? "192.168.2.7" : "192.168.1.10", 1468, y, 33, blue);
      }
      break;
    case "rooms":
      sub("把包裹交给哪间房？", "房间号   /   Port");
      for (let i = 0; i < 3; i++) {
        layer(i === 1 ? 1 : 1 - 0.65 * q, () => {
          model("room", 459 + i * 501, 478, 332 + (i === 1 ? 80 * q : 0));
          pill(
            (i === 1 && step === 2 && f >= c.at ? "端口 " : "") +
              String(7999 + i),
            459 + i * 501,
            713,
            i === 1 ? blue : muted,
          );
        });
      }
      model(
        "mail",
        382 +
          573 *
            E(
              (f - speech("02.09").start) /
                Math.max(15, speech("02.09").till - speech("02.09").start + 8),
            ),
        529 -
          130 *
            Math.sin(
              Math.PI *
                E(
                  (f - speech("02.09").start) /
                    Math.max(
                      15,
                      speech("02.09").till - speech("02.09").start + 8,
                    ),
                ),
            ),
        106,
        "",
        false,
      );
      break;
    case "ports":
      sub("来源与目标", "Source IP & Port    /    Destination IP & Port");
      for (let i = 0; i < 2; i++) {
        const x = 492 + i * 936;
        model(i ? "server" : "computer", x, 438, 255);
        text(i ? "192.168.1.10" : "192.168.1.18", x - 54, 641, 43);
        if (i === 1 - step)
          layer(pop, () => rect(x + 96, 599, 170, 80, 20, "#d9e6ff"));
        text(i ? ":8000" : ":52130", x + 175, 641, 43, blue);
        pill(
          (step === 2 ? 1 - i : i) ? "目标地址与端口" : "源地址与端口",
          x,
          733,
          (step === 2 ? 1 - i : i) ? blue : navy,
        );
      }
      path(648, 446, 1272, 446, step === 2 ? 1 - p : p);
      break;
    case "os":
      sub("操作系统如何分发数据", "Operating System (OS)");
      chain("computer clerk server", "网络接口|操作系统|服务或连接");
      note("协议　+　地址　+　端口");
      if (step === 1)
        pill(
          f < on("地址") ? "协议" : f < on("端口") ? "地址" : "端口",
          960,
          315,
          navy,
        );
      break;
    case "local":
    case "natcity":
    case "gate":
      sub(
        shot === "local"
          ? "局域网"
          : shot === "gate"
            ? "园区出口"
            : "园区内外的地址",
        shot === "local"
          ? "Local Area Network (LAN)"
          : shot === "gate"
            ? "网关   /   Gateway"
            : "私网 IP   /   Private IP       ·       公网 IP   /   Public IP",
      );
      zone(162, 311, 1111, 407);
      path(
        359,
        510,
        shot === "local" ? 889 : 1569,
        shot === "local" ? 510 : 498,
        p,
        blue,
        "truck",
        129,
      );
      model("hotel", 352, 484, 302, "A");
      model("hotel", 875, 484, 302, "B");
      model(
        shot === "natcity" ? "clerk" : "router",
        1260,
        488,
        210,
        shot === "natcity" ? "前台" : "网关",
      );
      model("server", 1615, 485, 273, "外部网络");
      if (shot === "natcity") pill("198.51.100.10", 1500, 328);
      break;
    case "road":
      sub("从道路到网络", "路由器   /   Router");
      layer(1 - q, () =>
        chain(
          "hotel truck truck office",
          "园区|物流站甲|物流站乙|公司",
          "mail",
        ),
      );
      layer(q, () =>
        chain("computer router router server", "电脑|路由器甲|路由器乙|服务器"),
      );
      break;
    case "route": {
      sub("下一跳，往哪儿走？", "Routing Table   /   路由表");
      const hit = speech("03.10").at;
      if (step < 3) {
        model("router", 312, 492, 277, "当前节点");
        for (let i = 0; i < 3; i++) {
          const y = 363 + 124 * i,
            active = i === 1 && f >= hit - 3;
          rect(526, y - 49, 641, 98, 22, active ? blue : white);
          text(
            ["10.0.0.0/8", "10.8.0.0/16", "10.9.0.0/16"][i],
            704,
            y,
            35,
            active ? white : navy,
          );
          text(
            ["橙", "蓝", "绿"][i] + "　→　" + ["甲", "乙", "丙"][i],
            1000,
            y,
            35,
            active ? white : muted,
          );
          path(
            1167,
            y,
            1486,
            y,
            p,
            active ? mint : "#c3ccd6",
            active && step === 2 ? "mail" : "",
          );
          model("router", 1560, y, 143, "", false);
        }
        note("目标 10.8.2.6　·　选取匹配位数最多的路线");
      } else {
        chain(
          "router router server",
          "当前节点|路由器乙|蓝色园区",
          "mail",
          blue,
          "",
          step === 3 ? p * 0.5 : 0.5 + 0.5 * p,
        );
        note("每一跳独立查询自己的路由表");
      }
      break;
    }
    case "space":
      sub("第四版网际协议", "Internet Protocol Version 4 (IPv4)");
      for (let i = 0; i < 32; i++) {
        const x = 195 + i * 48;
        rect(x - 19, 367, 39, 85, 10, i % 8 === 0 ? gold : blue);
        text((i % 3 === 0 ? 1 : 0).toString(), x, 411, 32, white);
        if (i > Math.floor(32 * (step ? p : 0)) && step < 2)
          rect(x - 19, 367, 39, 85, 10, "#ecedefb8");
      }
      text("2³²", 592, 584, 119);
      text("≈", 812, 584, 83, gold);
      text("43 亿", 1129, 584, 102 + 9 * (step === 2 ? pop : 0), blue);
      note("32 位地址　·　部分地址保留给特殊用途");
      break;
    case "desk":
      sub("同一个出口，三份记录", "公共地址   /   Public IP");
      model("clerk", 960, 469, 399, "园区前台");
      for (let i = 0; i < 3; i++) {
        model("hotel", 338, 358 + 144 * i, 143, "", false);
        path(425, 358 + 144 * i, 735, 470 + i * 28, E(t * 1.44 - i * 0.2));
      }
      path(1155, 488, 1509, 488, p);
      model("server", 1637, 490, 259);
      break;
    case "mapping":
    case "return":
    case "nat": {
      const back = shot === "return";
      sub(
        "网络地址转换",
        "Network Address Translation (NAT)   ·   Port Mapping",
      );
      const row = back ? Math.min(2, Math.floor(t * 3)) : step % 3;
      ["内部地址与端口", "唯一的公网地址", "对外端口"].forEach((v, i) =>
        text(v, [525, 1115, 1510][i], 339, 28, muted),
      );
      for (let i = 0; i < 3; i++) {
        const y = 427 + 105 * i,
          col = [blue, mint, "#ac5719"][i];
        rect(220, y - 45, 1480, 91, 18, i === row ? "#e4ebfa" : white);
        text("192.168.1." + (10 + i) + ":8000", 518, y, 37, col);
        text("198.51.100.10", 1115, y, 37);
        pill(
          ":" + (41001 + i),
          1510,
          y,
          col,
          white,
          29 + (step === 2 ? 4 * pop : 0),
        );
        path(
          768,
          y,
          942,
          y,
          back ? 1 - E(t * 1.5 - i * 0.25) : E(t * 1.5 - i * 0.25),
          col,
          "mail",
          71,
        );
      }
      note(
        shot === "nat"
          ? "本例为网络地址与端口转换  /  Network Address Port Translation (NAPT)"
          : back
            ? "←　响应返回　·　查找已有记录"
            : "请求发出　·　分配外部编号　→",
      );
      break;
    }
    case "pair":
    case "fail":
    case "wall":
    case "direct":
    case "discover":
    case "relay":
    case "coord":
    case "hole":
    case "udpHole": {
      const describe = shot === "relay" && n === 5 && step < 2,
        fail = shot === "fail" || shot === "wall",
        direct = ["direct", "hole", "udpHole"].includes(shot),
        svc = ["discover", "relay", "coord"].includes(shot);
      const names: Record<string, string[]> = {
        pair: ["两个独立的私人网络", "Private Networks"],
        fail: ["没有匹配记录", "Network Address Translation"],
        wall: ["防火墙", "Firewall"],
        direct: ["点对点通信", "Peer-to-Peer (P2P)"],
        discover: [
          "发现外部地址与端口",
          "Session Traversal Utilities for NAT (STUN)",
        ],
        coord: ["交换连接信息", "Coordination Service"],
        relay: ["公共服务与中继", "Relay Server"],
        hole: ["两侧形成映射", "NAT Traversal"],
        udpHole: [
          "用户数据报协议打洞",
          "User Datagram Protocol (UDP) Hole Punching",
        ],
      };
      sub(names[shot][0], names[shot][1]);
      zone(142, 366, 439, 339);
      zone(1339, 366, 439, 339);
      if (svc) {
        for (let i = 0; i < 2; i++)
          path(
            i ? 1455 : 465,
            487,
            i ? 1071 : 849,
            399,
            describe
              ? p
              : (i && shot === "relay") || shot === "discover"
                ? 1 - p
                : p,
          );
        model(
          "server",
          960,
          396,
          207,
          shot === "discover"
            ? "STUN"
            : shot === "coord" || describe
              ? "协调服务"
              : "中继服务器",
        );
        if (shot === "discover") {
          pill("192.0.2.9 : 41001", 490, 323);
          pill("198.51.100.8 : 41008", 1430, 323);
        }
        note(
          shot === "relay"
            ? describe
              ? "交换联络信息，不转发业务数据"
              : "由中继转送数据"
            : "地址发现、连接协调与中继转发是不同的职责",
        );
      } else if (direct) {
        path(438, 505, 1492, 505, p, mint, "mail", 98);
        model("router", 960, 501, 203, "普通路由器");
        if (shot === "hole") {
          layer(step ? 1 : E(t * 2), () => pill("映射 A", 620, 379));
          layer(step ? 1 : E(t * 2 - 1), () => pill("映射 B", 1300, 379));
        } else note("不需要应用层中继持续转发　·　网络条件仍可能限制直连");
      } else if (fail) {
        path(455, 505, 1465, 505, 0.36 * E(t * 1.7), red);
        if (shot === "wall") {
          line(893, 616, 893, 402, navy, 34);
          line(1030, 616, 1030, 402, navy, 34);
          line(893, 402, 1030, 402, navy, 34);
          text("×", 960, 506, 109, red);
        } else model("clerk", 960, 490, 243, "无对应记录");
      }
      model(
        shot === "pair" ? "house" : "computer",
        348,
        507,
        218,
        "私人网络 A",
      );
      model(
        shot === "pair" ? "hotel" : "computer",
        1572,
        507,
        218,
        "私人网络 B",
      );
      break;
    }
    case "plain":
    case "safe":
    case "cipher":
    case "unlock":
    case "meta": {
      const open = shot === "plain" || shot === "unlock",
        lock = shot === "safe" ? q : shot === "unlock" ? 1 - q : open ? 0 : 1;
      sub(
        shot === "meta"
          ? "内容与元数据"
          : open
            ? "看得懂的消息"
            : "保护旅途中的内容",
        shot === "meta"
          ? "Metadata"
          : open
            ? "明文   /   Plaintext"
            : "加密   /   Encryption",
      );
      if (shot === "meta") {
        chain("computer safe server", "发出时间|密文|流量大小", "safe");
        note("内容受到保护，部分通信特征仍可能可见");
      } else {
        layer(1 - lock, () => model("mail", 960, 495, 348));
        layer(lock, () => model("safe", 960, 495, 350));
        if (shot === "safe" || shot === "unlock") {
          g.save();
          g.translate(948, 494);
          g.rotate(lock * 2.5);
          line(-27, 0, 32, 0, navy, 11);
          g.restore();
          model(
            "lock",
            1418,
            470 - 33 * lock,
            183,
            shot === "safe" ? "加密" : "解密",
          );
          path(407, 497, 718, 497, p, blue, "mail");
        } else {
          model("person", 441, 486, 209, "发送方");
          model("other", 1463, 486, 209, "旁观者");
        }
        pill(
          lock > 0.6 ? "密文   /   Ciphertext" : "明天  09:00  见",
          960,
          708,
          lock > 0.6 ? navy : blue,
        );
      }
      break;
    }
    case "secret":
      sub("从哪里得到钥匙？", "密钥   /   Key");
      chain("person lock guest", "A|共同的秘密|B", "", blue);
      break;
    case "paint":
    case "mix":
    case "swap":
    case "remix":
    case "equal":
    case "observer": {
      sub("两杯颜料，一个秘密", "颜料混合仅为类比   /   A paint analogy");
      const up = shot === "swap" ? q : 0;
      for (let i = 0; i < 2; i++) {
        const secret = i ? "#da5968" : "#2053ce",
          own = i ? "#ec8a40" : "#529b81",
          other = i ? "#529b81" : "#ec8a40",
          shared = "#835781";
        const base = "#f3c245";
        const drop =
          shot === "mix"
            ? E((f - on(i ? "红色" : "蓝色") + 10) / 14)
            : E(u * 2);
        const col =
          shot === "paint"
            ? base
            : shot === "mix"
              ? map(base, own, E(drop * 1.5 - 0.5))
              : shot === "swap"
                ? own
                : shot === "remix"
                  ? map(other, shared, E(2 * u - 0.5))
                  : shot === "observer"
                    ? own
                    : shared;
        const x = mix(i ? 1410 : 510, i ? 510 : 1410, up),
          y = 502 + (i ? 126 : -126) * Math.sin(Math.PI * up);
        shadow(x, y + 130, 358);
        g.save();
        g.translate(x, y);
        g.scale(
          1 - 0.34 * Math.sin(Math.PI * up),
          1 - 0.34 * Math.sin(Math.PI * up),
        );
        const surf =
          shot === "paint"
            ? 24
            : shot === "mix"
              ? 24 - 32 * drop
              : shot === "swap"
                ? -8
                : shot === "remix"
                  ? -8 - 33 * q
                  : -41;
        oval(0, -103, 145, 43, "#cddce1");
        oval(0, -103, 137, 36, "#eff8fb");
        rect(-144, -103, 288, 210, 8, "#d8e6eb94");
        oval(0, 106, 144, 42, "#c3d2dc");
        rect(-132, surf, 264, 106 - surf, 3, col);
        oval(0, 106, 132, 34, col);
        oval(0, surf, 132, 37, map(col, "#ffffff", 0.28));
        const sheen = g.createLinearGradient(-145, 0, 145, 0);
        [
          [0, "#7892a960"],
          [0.15, "#ffffffbd"],
          [0.22, "#ffffff33"],
          [0.7, "#ffffff00"],
          [0.96, "#39536c58"],
          [1, "#ffffffaa"],
        ].forEach(([p, c]) => sheen.addColorStop(+p, String(c)));
        g.fillStyle = sheen;
        g.fillRect(-144, -102, 288, 207);
        line(-111, -89, -111, 90, "#ffffffa8", 8);
        if (shot === "mix" || shot === "remix")
          layer((1 - E(drop * 3 - 2)) * E(drop * 6), () =>
            oval(10, -155 + 163 * drop, 25, 30, secret),
          );
        g.restore();
        if (shot !== "swap")
          text(
            (i ? "B" : "A") +
              "　" +
              (shot === "paint"
                ? "公开色"
                : shot === "mix" || shot === "remix"
                  ? "加入秘密色"
                  : shot === "observer"
                    ? "公开交换色"
                    : "相同的混合色"),
            x,
            706,
            34,
          );
      }
      if (shot === "observer") {
        model("person", 960, 473, 196, "旁观者");
        pill("公开色", 960, 330, "#f3c245", navy);
      } else if (shot !== "swap")
        text(shot === "equal" ? "=" : "+", 960, 515, 116, blue);
      break;
    }
    case "math":
      sub("密钥交换", "Diffie–Hellman Key Exchange (DH)");
      text("秘密指数  a", 409, 498, 57);
      text("公开值  A", 1513, 498, 57);
      path(636, 439, 1282, 439, p, mint, "mail", 80);
      text("正向计算　 A = gᵃ mod p", 960, 361, 40, mint);
      line(636, 552, 1282, 552, red, 5, [11, 16]);
      text("‹", 631, 548, 73, red);
      text("只给定公开信息，反求 a 很困难", 960, 632, 36);
      note("示意为有限域版本　·　需选用合适的群和参数");
      break;
    case "derive":
      sub("从共享秘密派生密钥", "Shared Secret   /   Key Derivation");
      chain("lock router safe", "共享秘密|密钥派生函数|会话密钥", "lock");
      break;
    case "mitm":
    case "split":
    case "tamper": {
      const intro = shot === "mitm",
        swap = shot === "tamper";
      const mid = intro ? (step ? E((f - on("有人") + 4) / 12) : 0) : 1;
      const two = intro
        ? 0
        : shot === "split" && !step
          ? E((f - on("右边") + 4) / 10)
          : 1;
      sub(
        intro ? "你在跟谁通信？" : swap ? "中间人攻击" : "两把锁，两条连接",
        intro
          ? "Peer identity"
          : swap
            ? "Man-in-the-Middle (MITM)"
            : "Two independent encrypted connections",
      );
      if (mid < 1)
        layer(1 - mid, () => {
          line(452, 482, 1468, 482, "#9aa9bf", 5, [8, 14]);
          pill("？", 960, 482, navy, white, 48);
        });
      const change = !swap ? 0 : step ? 1 : E((f - on("十一点") + 3) / 8);
      layer(mid, () => {
        const travel = swap
          ? step
            ? 1
            : change * 0.5 + 0.5 * E((f - on("再递") - 1) / 13)
          : p;
        if (intro) {
          line(468, 482, 803, 482, muted, 4, [8, 12]);
          line(1117, 482, 1452, 482, muted, 4, [8, 12]);
        } else
          path(
            468,
            482,
            803,
            482,
            swap ? E(t * 2.3) : shot === "split" && !step ? E(t * 1.8) : travel,
            blue,
            swap ? (step || change > 0.6 ? "" : "mail") : "lock",
            102,
          );
        layer(two, () =>
          path(
            1117,
            482,
            1452,
            482,
            swap ? travel : 1 - travel,
            red,
            swap ? (change < 0.6 ? "" : "mail") : "lock",
            102,
          ),
        );
        model("other", 960, 468 + 54 * (1 - mid), 286, "冒充双方的 C");
        if (!intro) pill(swap ? "09:00" : "连接一", 636, 364, blue);
        layer(two, () =>
          pill(
            swap ? (change < 0.51 ? "09:00" : "11:00") : "连接二",
            1284,
            364,
            change > 0.5 || !swap ? red : muted,
          ),
        );
      });
      model("person", 320, 468, 286, "A");
      model("guest", 1600, 468, 286, "B");
      note(
        intro
          ? "双方还没有核实对方的身份"
          : swap
            ? "收件人看到的时间变了"
            : "每一段都加密，中间人却能看到明文",
      );
      break;
    }
    case "goals":
      sub(
        "安全通信的三个问题",
        "Confidentiality   /   Integrity   /   Authentication",
      );
      ["机密性", "完整性", "身份验证"].forEach((s, i) => {
        layer(i === step - 1 || !step ? 1 : 0.38, () =>
          model(
            ["safe", "mail", "person"][i],
            415 + i * 545,
            477,
            i === step - 1 ? 302 + 24 * pop : 264,
            s,
          ),
        );
      });
      break;
    case "keys":
    case "cert":
    case "proof":
      sub(
        shot === "keys"
          ? "公钥与私钥"
          : shot === "cert"
            ? "公钥属于谁？"
            : "证明持有私钥",
        shot === "keys"
          ? "Public Key   /   Private Key"
          : shot === "cert"
            ? "证书   /   Certificate"
            : "数字签名   /   Digital Signature",
      );
      zone(1220, 311, 544, 387);
      model("server", 1580, 483, 227, "服务器");
      model("computer", 366, 464, 293, "浏览器");
      model("lock", 1320, 470, 144, "私钥");
      path(
        580,
        452,
        1136,
        452,
        1 - p,
        blue,
        shot === "proof" ? "mail" : "lock",
        116,
      );
      pill(
        shot === "keys"
          ? "公钥"
          : shot === "cert"
            ? "证书与公钥"
            : step === 2
              ? "验证失败"
              : step
                ? "验证签名"
                : "生成签名",
        879,
        594,
        shot === "proof" ? (step === 2 ? red : mint) : blue,
      );
      note("私钥留在设备内　·　通过可信机制核验公钥归属");
      break;
    case "vpn":
      text("虚拟私人网络", 960, 252, 58);
      text("Virtual Private Network (VPN)", 960, 327, 35, blue);
      text("VPN", 592, 501, 150, navy);
      text("翻墙", 1328, 501, 138, navy);
      line(879, 467, 1041, 467, gold, 20);
      line(879, 532, 1041, 532, gold, 20);
      line(
        900,
        604,
        900 + 120 * E((f - inFrame) / 24),
        604 - 207 * E((f - inFrame) / 24),
        gold,
        21,
      );
      note("技术与用途需要区分");
      break;
    case "overlay":
    case "school":
    case "home":
    case "tunnel":
    case "office":
    case "exit":
    case "uses": {
      const bad = shot === "home",
        on = shot === "school",
        office = shot === "office",
        campus = shot === "tunnel",
        ready = step >= 2,
        opened = step === 2 ? E((f - c.at + 14) / 20) : step > 2 ? 1 : 0;
      sub(
        office
          ? "经过验证的企业远程访问"
          : shot === "uses"
            ? "常见用途"
            : shot === "exit"
              ? "网络出口"
              : on
                ? "校园内访问"
                : bad
                  ? "离开校园之后"
                  : shot === "overlay"
                    ? "逻辑上的私人网络"
                    : campus && !ready
                      ? "校园 VPN · 身份验证"
                      : "经过验证的加密隧道",
        shot === "exit"
          ? "Network Egress"
          : shot === "tunnel"
            ? "Tunnel   /   Authorized Access"
            : "Remote Access",
      );
      if (shot === "uses")
        chain("school office lock", "校园资源|远程办公|安全通信", "safe", mint);
      else {
        zone(on ? 135 : 987, 304, on ? 1650 : 793, 405);
        const start = shot === "exit" ? "computer" : on ? "computer" : "house",
          end = office ? "office" : shot === "exit" ? "router" : "school";
        model(start, 357, 483, 327, on ? "校内电脑" : "家庭电脑");

        if (campus) {
          line(508, 484, 1085, 484, "#abbacf", 5, [9, 14]);
          if (!ready) {
            const auth = step === 1 && f >= c.till - 3;
            pill(
              auth ? "已通过" : step ? "核验身份" : "等待授权",
              788,
              356,
              auth ? mint : navy,
            );
            model(
              step ? "lock" : "person",
              535 + 450 * (step ? p : 0.44),
              479,
              126,
              "",
              false,
            );
          } else {
            if (opened > 0.01)
              path(
                508,
                484,
                508 + 599 * opened,
                484,
                step === 2 ? opened : p,
                blue,
                "safe",
                104,
                "tunnel",
              );
            pill("已授权", 787, 356, mint);
            if (step === 3)
              path(1230, 484, 1512, 484, E(1.9 * t - 0.9), mint, "mail", 82);
          }
        } else {
          path(
            508,
            484,
            1107,
            484,
            bad ? 0.65 * E(2 * t) : p,
            bad ? red : blue,
            bad || on || shot === "overlay" ? "mail" : "safe",
            104,
            bad || on || shot === "overlay" ? "" : "tunnel",
          );
          if (bad) text("×", 978, 481, 107, red);
          else path(1230, 484, 1512, 484, p, mint, "mail", 82);
        }
        model(
          end,
          1153,
          475,
          278,
          office ? "公司" : shot === "exit" ? "出口节点" : "校园网关",
        );
        model(
          "server",
          1610,
          471,
          231,
          shot === "exit" ? "其他网络" : "内部资源",
        );
      }
      break;
    }
    case "inside":
    case "wrap":
    case "unwrap": {
      const a = shot === "inside" ? q : shot === "unwrap" ? 1 - q : 1;
      sub(
        "数据包的层次",
        shot === "unwrap"
          ? "解封装   /   Decapsulation"
          : "封装   /   Encapsulation",
      );
      const tags = ["原始数据", "内层地址", "加密保护", "外层地址"];
      for (let i = 0; i < 4; i++) {
        const x = 960 + (i - 1.5) * (178 + 222 * a),
          y = 497 + (i - 1.5) * 12;
        const w = 181 + i * 29;
        if (i === 0) model("mail", x, y, 203);
        if (i === 1) {
          rect(x - w / 2, y - 79, w, 158, 18, white, blue, 5);
          text("10.0.0.8", x, y, 37, blue);
        }
        if (i === 2) model("safe", x, y, w);
        if (i === 3) {
          model("box", x, y, w);
          pill("192.0.2.8", x, y + 13, navy, white, 23);
        }
        const active =
          shot === "inside"
            ? i <= 1
            : shot === "wrap"
              ? i === 2 + Math.min(1, step)
              : i === (step ? 2 : 3);
        if (active)
          layer(a, () => pill(tags[i], x, 703, blue, white, 29 + 4 * pop));
        else layer(a, () => text(tags[i], x, 703, 33, muted));
      }
      break;
    }
    case "outer":
      sub("外层地址指向隧道端点", "Tunnel endpoint   ·   192.0.2.8");
      chain(
        "computer router router school",
        "发送端|普通路由器|普通路由器|校园网关",
        "box",
        blue,
        "tunnel",
      );
      break;
    case "law":
      sub("使用边界", "适用地区   /   中国内地");
      model("school", 960, 431, 300 + 10 * pop);
      text(
        "《中华人民共和国计算机信息网络国际联网管理暂行规定》",
        960,
        644,
        40,
        navy,
      );
      pill("第六条", 960, 734, blue);
      break;
    case "file":
    case "tcp":
    case "lost":
    case "retry":
    case "udp":
    case "compare": {
      const unreliable = shot === "udp";
      sub(
        unreliable
          ? "用户数据报协议"
          : shot === "compare"
            ? "按需要选择传输方式"
            : "传输控制协议",
        unreliable
          ? "User Datagram Protocol (UDP)"
          : shot === "compare"
            ? "TCP   /   UDP"
            : "Transmission Control Protocol (TCP)",
      );
      model("computer", 306, 488, 262, unreliable ? "说话的一端" : "发送方");
      model("server", 1612, 488, 247, unreliable ? "听话的一端" : "接收方");
      for (let i = 0; i < 5; i++) {
        const missing =
          i === 1 &&
          (unreliable ||
            (shot === "lost" && (step > 0 || f >= on("丢了"))) ||
            (shot === "retry" && !step && f < on("重传") + 5));
        const x = 576 + i * 192,
          y = 470;
        rect(
          x - 72,
          y - 69,
          144,
          141,
          22,
          missing ? "#f5dbd5" : i === 1 && shot === "retry" ? mint : blue,
        );
        text(missing ? "×" : String(i + 1), x, y, 57, white);
        if (missing) text("丢失", x, 604, 28, red);
      }
      if (shot === "retry" && !step)
        model(
          "mail",
          568 + 200 * E((f - on("重传") + 16) / 21),
          341 + 118 * E((f - on("重传") + 16) / 21),
          102,
          "",
          false,
        );
      else model("mail", 489 + 925 * p, 337, 90, "", false);
      note(
        unreliable
          ? "尽力交付　·　不保证顺序或送达"
          : shot === "compare"
            ? "可靠、有序的字节流　 /　 保留数据报边界"
            : "编号　→　确认　→　必要时重传",
      );
      break;
    }
    case "browser":
    case "draw": {
      sub(
        shot === "browser" ? "输入一个网址" : "浏览器绘制页面",
        shot === "browser" ? "A first visit" : "Rendering the page",
      );
      rect(485, 310, 950, 409, 27, white, navy, 5);
      for (let i = 0; i < 3; i++)
        oval(533 + 34 * i, 363, 10, 10, [red, gold, mint][i]);
      rect(668, 334, 705, 60, 22, "#e7ecf6");
      text(
        "https://city.example/".slice(
          0,
          shot === "browser"
            ? Math.ceil(
                21 *
                  E(
                    (f - speech("12.02").start + 2) /
                      (speech("12.02").end - speech("12.02").start - 8),
                  ),
              )
            : 21,
        ),
        714,
        366,
        32,
        blue,
        600,
        "left",
      );
      if (shot === "browser" && step === 1)
        layer(E((f - on("回车") + 5) / 8), () =>
          pill("↵", 1298, 363, mint, white, 24),
        );
      if (shot === "draw") {
        model("school", 784, 550, 296);
        text("Network 101", 1157, 510, 48);
        rect(1009, 568, 302 * q, 15, 7, blue);
        rect(1009, 617, 246 * q, 15, 7, gold);
      } else model("mail", 960, 551, 177 + 18 * wave);
      break;
    }
    case "dns":
    case "resolve":
      sub("域名系统", "Domain Name System (DNS)");
      chain(
        "computer server",
        "浏览器|解析器",
        "mail",
        shot === "dns" ? blue : mint,
        "",
        shot === "dns" ? p : 1 - p,
      );
      pill("city.example", 960, 379);
      pill(shot === "resolve" ? "192.0.2.24" : "？", 960, 600, navy);
      break;
    case "connect":
    case "tls":
    case "http":
    case "https":
    case "response": {
      const captions: Record<string, string[]> = {
        connect: ["建立连接", "Transmission Control Protocol (TCP)"],
        tls: ["身份验证与会话密钥", "Transport Layer Security (TLS)"],
        http: ["超文本传输协议", "Hypertext Transfer Protocol (HTTP)"],
        https: ["受保护的请求", "Hypertext Transfer Protocol Secure (HTTPS)"],
        response: ["返回网页内容", "HTTP Response"],
      };
      const [a, b] = captions[shot];
      sub(a, b);
      const leg = shot === "connect" ? (step === 0 ? 0 : t < 0.53 ? 1 : 2) : 0;
      const back = shot === "response" || leg === 1;
      const trans =
        leg === 1 ? E(t / 0.53) : leg === 2 ? E((t - 0.53) / 0.47) : p;
      path(
        505,
        490,
        1415,
        490,
        back ? 1 - trans : trans,
        back ? mint : blue,
        shot === "tls" ? "lock" : "mail",
        120,
        shot === "connect" ? "" : "tunnel",
      );
      model("computer", 343, 476, 321, "客户端");
      model("server", 1577, 473, 320, "服务器");
      pill(
        shot === "response"
          ? "←  200 OK"
          : shot === "connect"
            ? ["SYN   →", "←   SYN + ACK", "ACK   →"][leg]
            : shot === "tls"
              ? ["安全握手", "验证身份 · 协商密钥", "保密 · 完整性"][step]
              : "请求首页  →",
        960,
        353,
        back ? mint : navy,
      );
      break;
    }
    case "journey":
      sub("沿着路线到达服务器", "Request  /  发送请求");
      chain(
        "computer router router router server",
        "浏览器|家庭网关 · NAT|路由器|路由器|服务器",
        "safe",
        blue,
        "",
        q,
      );
      break;
    case "h3":
      sub("同样的网页，不同的传输方式", "HTTP/2  &  HTTP/3");
      [
        ["HTTP/2", "TLS", "TCP", "IP"],
        ["HTTP/3", "QUIC + TLS 1.3", "UDP", "IP"],
      ].forEach((row, i) =>
        row.forEach((s, k) => {
          const x = 635 + i * 650,
            y = 373 + 91 * k;
          rect(
            x - 257,
            y - 38,
            514,
            76,
            14,
            i === 1 && step < 1
              ? "#8395ab"
              : k === 0
                ? navy
                : k === 3
                  ? "#d3dce3"
                  : i === 1
                    ? blue
                    : "#416f9b",
          );
          text(
            s,
            x,
            y,
            35 + (i === 1 && k === step ? 4 * pop : 0),
            k === 3 ? navy : white,
          );
        }),
      );
      note("HTTP/3 通过 QUIC 提供可靠的数据流");
      break;
    default:
      throw new Error("Unknown shot " + shot);
  }
  g.restore();
  line(119, 798, 1801, 798, "#d9d9ce", 2);
  const visible = f >= c.subIn && f < c.subOut;
  if (visible && shot !== "end") {
    text(zh, 960, 866, 48, ink, 700);
    if (zh.includes(c.key) && pop > 0) {
      const w = g.measureText(zh).width,
        sx = 960 - w / 2 + g.measureText(zh.slice(0, zh.indexOf(c.key))).width,
        sw = g.measureText(c.key).width;
      layer(pop, () => rect(sx, 897, sw, 5, 2, gold));
    }
    text(en, 960, 937, 31, "#465161", 400);
  }
  g.restore();
}
