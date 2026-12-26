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
    track = data.tracks[n - 1];
  const t = clamp((f - c.start) / (c.end - c.start)),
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
    if (kind) model(kind, mix(x, X, r), mix(y, Y, r) - 6, scale, "", false);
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
      const a = -765 + 1530 * p;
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
    line(232, 57, 232, 112, gold, 5);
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
  const alpha = Math.min(1, (f - inFrame + 1) / 7, (outFrame - f) / 6);
  g.save();
  g.globalAlpha = alpha;
  g.translate(0, 14 * (1 - first));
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
      brand(904, 341, 147);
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
        const zoom = E((f - 105) / 90),
          arrive = E((f - 117) / 54),
          ping = E((f - 111) / 27);
        layer(zoom, () => city(1.18 - 0.39 * zoom, 0));
        for (let i = 0; i < 2; i++) {
          const appear = i ? E((f - 60) / 48) : 1;
          layer(appear * (1 - E((f - 191) / 40)), () => {
            g.save();
            g.translate(i ? 1570 : 960 - 610 * E((f - 60) / 48), 452);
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
            if (!i && f > 103 && f < 132) {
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
        if (f > 114 && f < 186)
          layer(E((f - 114) / 9) * (1 - E((f - 171) / 15)), () => {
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
      if (shot === "world") pill("互联网   /   Internet", 960, 209);
      break;
    case "packet":
      sub("从一封信到许多小包", "数据包   /   Packet");
      for (let i = 0; i < 5; i++) {
        const s = E((u - 0.055 * i) * 2.5);
        model(
          "mail",
          960 + (i - 2) * 311 * s,
          505 + 22 * Math.sin(i + f * 0.05) * s,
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
      pill(step ? "192.168.1.10" : "10 号", 959, 213);
      break;
    case "interface":
      sub(
        "网络接口",
        "Network Interface   ·   Internet Protocol Address (IP Address)",
      );
      model("computer", 559, 484, 407);
      for (let i = 0; i < 2; i++) {
        const y = 414 + i * 167;
        path(765, 493, 1125, y, p, i ? mint : blue, "", 0);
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
          pill(String(7999 + i), 459 + i * 501, 713, i === 1 ? blue : muted);
        });
      }
      model(
        "mail",
        382 + 573 * E(u * 1.6),
        529 - 130 * Math.sin(u * 3.14),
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
    case "route":
      sub("下一跳，往哪儿走？", "Routing Table   /   路由表");
      model("router", 320, 480, 266, "当前节点");
      for (let i = 0; i < 3; i++) {
        const y = 360 + i * 135,
          active = i === 1 && step >= 1;
        rect(564, y - 54, 542, 107, 21, active ? blue : white);
        text(
          ["橙色园区", "蓝色园区", "绿色园区"][i],
          721,
          y,
          33,
          active ? white : navy,
        );
        text("→　" + ["甲", "乙", "丙"][i], 981, y, 36, active ? white : muted);
        path(
          1106,
          y,
          1472,
          y,
          p,
          active ? mint : "#c3ccd6",
          active ? "mail" : "",
        );
        model("router", 1540, y, 139, "", false);
      }
      break;
    case "space":
      sub("第四版网际协议", "Internet Protocol Version 4 (IPv4)");
      for (let i = 0; i < 32; i++) {
        const x = 195 + i * 48;
        rect(x - 19, 367, 39, 85, 10, i % 8 === 0 ? gold : blue);
        text((i % 3 === 0 ? 1 : 0).toString(), x, 411, 32, white);
        if (i > Math.floor(32 * q) && step < 2)
          rect(x - 19, 367, 39, 85, 10, "#ecedefb8");
      }
      text("2³²", 592, 584, 119);
      text("≈", 812, 584, 83, gold);
      text("43 亿", 1129, 584, 102, blue);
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
      const row = step % 3;
      ["内部地址与端口", "唯一的公网地址", "对外端口"].forEach((v, i) =>
        text(v, [525, 1115, 1510][i], 339, 28, muted),
      );
      for (let i = 0; i < 3; i++) {
        const y = 427 + 105 * i,
          col = [blue, mint, "#ac5719"][i];
        rect(220, y - 45, 1480, 91, 18, i === row ? "#e4ebfa" : white);
        text("192.168.1." + (10 + i) + ":8000", 518, y, 37, col);
        text("198.51.100.10", 1115, y, 37);
        pill(":" + (41001 + i), 1510, y, col);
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
      const fail = shot === "fail" || shot === "wall",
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
            (i && shot === "relay") || shot === "discover" ? 1 - p : p,
          );
        model(
          "server",
          960,
          396,
          207,
          shot === "discover"
            ? "STUN"
            : shot === "coord"
              ? "协调服务"
              : "中继服务器",
        );
        if (shot === "discover") {
          pill("192.0.2.9 : 41001", 490, 323);
          pill("198.51.100.8 : 41008", 1430, 323);
        }
        note(
          shot === "relay"
            ? "由中继转送数据"
            : "地址发现、连接协调与中继转发是不同的职责",
        );
      } else if (direct) {
        path(438, 505, 1492, 505, p, mint, "mail", 98);
        model("router", 960, 501, 203, "普通路由器");
        if (shot === "hole") {
          pill("映射 A", 620, 379);
          pill("映射 B", 1300, 379);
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
        const col =
          shot === "paint"
            ? base
            : shot === "mix"
              ? map(base, own, E(2 * u - 0.5))
              : shot === "swap"
                ? own
                : shot === "remix"
                  ? map(other, shared, E(2 * u - 0.5))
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
              ? 24 - 32 * q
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
          layer(1 - E(u * 2 - 0.7), () =>
            oval(10, -155 + 163 * E(u * 2), 25, 30, secret),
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
                  : "相同的混合色"),
            x,
            706,
            34,
          );
      }
      if (shot === "observer") model("person", 960, 473, 196, "旁观者");
      else if (shot !== "swap")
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
    case "tamper":
      sub("中间人攻击", "Man-in-the-Middle (MITM)");
      chain(
        "person other guest",
        "A|冒充双方的 C|B",
        shot === "tamper" ? "mail" : "lock",
        red,
      );
      pill(shot === "tamper" ? "09:00" : "连接一", 646, 370, blue);
      pill(shot === "tamper" ? "11:00" : "连接二", 1274, 370, red);
      note("两条独立的加密连接，缺少对端身份验证");
      break;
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
            i === step - 1 ? 331 : 264,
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
        shot === "keys" ? "公钥" : shot === "cert" ? "证书与公钥" : "验证签名",
        879,
        594,
        shot === "proof" ? mint : blue,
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
        office = shot === "office";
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
        path(
          508,
          484,
          1107,
          484,
          bad ? 0.65 * E(2 * t) : p,
          bad ? red : blue,
          bad || on ? "mail" : "safe",
          104,
          bad || on ? "" : "tunnel",
        );
        if (bad) text("×", 978, 481, 107, red);
        else path(1230, 484, 1512, 484, p, mint, "mail", 82);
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
      sub("数据包的层次", "封装   /   Encapsulation");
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
        layer(a, () => text(tags[i], x, 703, 35, navy));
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
      model("school", 960, 302, 287);
      text("在中国内地，未经许可使用非法定信道进行国际联网，", 960, 522, 46);
      text("可能违反相关法律法规。", 960, 607, 46);
      text("请遵守所在地适用的法律法规。", 960, 723, 36, blue);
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
            shot === "lost" ||
            (shot === "retry" && !step && t < 0.53));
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
          568 + 200 * E(2 * t),
          341 + 118 * E(2 * t),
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
          shot === "browser" ? Math.ceil(21 * E(2 * u)) : 21,
        ),
        714,
        366,
        32,
        blue,
        600,
        "left",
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
      const back = shot === "response" || (shot === "connect" && step === 1);
      path(
        505,
        490,
        1415,
        490,
        back ? 1 - p : p,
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
            ? "连接握手"
            : shot === "tls"
              ? "确认身份"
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
          text(s, x, y, 35, k === 3 ? navy : white);
        }),
      );
      note("HTTP/3 通过 QUIC 提供可靠的数据流");
      break;
    default:
      throw new Error("Unknown shot " + shot);
  }
  g.restore();
  line(119, 798, 1801, 798, "#d9d9ce", 2);
  text(zh, 960, 866, 48, ink, 700);
  text(en, 960, 937, 31, "#465161", 400);
  g.restore();
}
