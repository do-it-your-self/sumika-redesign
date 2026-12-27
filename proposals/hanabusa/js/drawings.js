// 絵。本物の家の写真を使わないように、家と部屋を SVG で描く。
const Draw = (() => {
  const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const rect = (x, y, w, h, fill, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
  const poly = (points, fill, more = "") => `<polygon points="${points}" fill="${fill}" ${more}/>`;
  const pane = (x, y, w, h) => rect(x, y, w, h, "#fff") + rect(x + 5, y + 5, w - 10, h - 10, "#9db9c4") + poly(`${x + 5},${y + h - 5} ${x + w * 0.55},${y + 5} ${x + w - 5},${y + 5} ${x + w - 5},${y + h * 0.3}`, "#bcd2da");

  const outside = {
    gable: () => poly("90,150 240,62 390,150", "#4a5560") + rect(110, 148, 260, 142, "#d9a760") + poly("110,150 240,76 370,150", "#d9a760") + pane(150, 160, 44, 44) + pane(216, 160, 44, 44) + rect(292, 206, 46, 84, "#6d3f22") + rect(326, 246, 5, 12, "#e8d9b8") + rect(136, 226, 130, 64, "#8a5f3c") + pane(142, 230, 56, 58) + pane(204, 230, 56, 58) + rect(120, 286, 160, 8, "#b98d5a"),
    flat: () => poly("56,176 100,132 402,132 446,176", "#6b4a3a") + rect(80, 176, 342, 114, "#eef0ea") + pane(108, 200, 62, 60) + pane(262, 196, 128, 90) + rect(198, 200, 42, 90, "#3f5a4c") + rect(72, 288, 358, 6, "#aab2ab"),
    block: () => rect(130, 34, 240, 256, "#c9cfd1") + rect(130, 34, 240, 10, "#89949a") + [0, 1, 2, 3].map((floor) => [0, 1, 2].map((unit) => pane(150 + unit * 72, 60 + floor * 58, 52, 32) + rect(146 + unit * 72, 92 + floor * 58, 60, 12, "#aab4b8")).join("")).join("") + rect(232, 262, 38, 28, "#54636b"),
  };
  const tree = (x, y, r) => rect(x - 3, y, 6, 60, "#6b4f38") + `<circle cx="${x}" cy="${y}" r="${r}" fill="#5e8a62"/><circle cx="${x + r * 0.4}" cy="${y - r * 0.3}" r="${r * 0.7}" fill="#74a077"/>`;
  function house(kind, label = "") {
    return `<svg viewBox="0 0 480 320" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label || "家の外観"}">${rect(0, 0, 480, 320, "#cfe0e8")}<ellipse cx="90" cy="300" rx="220" ry="90" fill="#a9c4a6"/><ellipse cx="420" cy="310" rx="200" ry="80" fill="#96b594"/>${rect(0, 288, 480, 32, "#c7c4bb")}${tree(44, 232, 30)}${tree(446, 236, 26)}${outside[kind]()}</svg>`;
  }

  /* ---- 部屋。どれも横 2400、縦 1000 の横長の絵 ---- */
  const spot = (x, y) => `<g class="spot" transform="translate(${x} ${y})"><circle r="26" fill="#17201c" opacity=".32"/><circle r="15" fill="#fff"/><circle r="6" fill="#0a6647"/></g>`;
  const thing = (id, body, x, y) => `<g class="thing" data-act="pick" data-arg="${id}" data-thing="${id}" tabindex="0" role="button" aria-label="${Model.things[id].name}">${body}${spot(x, y)}</g>`;
  function shell(wall, inside) {
    const planks = Array.from({ length: 19 }, (_, i) => `<path d="M${i * 134} 740L${(i * 134 - 1200) * 1.55 + 1200} 1000" stroke="#a87d4f" stroke-width="3"/>`).join("");
    return `${rect(0, 0, 2400, 1000, wall)}${rect(0, 0, 2400, 74, "#f8f9f6")}${rect(0, 74, 2400, 8, "#cfd3cb")}${rect(0, 740, 2400, 260, "#c79c69")}${planks}${rect(0, 722, 2400, 20, "#f3f4f0")}${inside}`;
  }
  function garden(x, y, w, h) {
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 640 500" preserveAspectRatio="none">${rect(0, 0, 640, 500, "#d5e6ee")}<ellipse cx="140" cy="260" rx="300" ry="120" fill="#a8c3a4"/><ellipse cx="560" cy="270" rx="260" ry="110" fill="#8fb08d"/>${rect(0, 270, 640, 130, "#7c5b40")}${[0, 1, 2, 3, 4].map((i) => rect(0, 292 + i * 24, 640, 4, "#5f4430")).join("")}<circle cx="90" cy="300" r="58" fill="#5d8a5f"/><circle cx="160" cy="330" r="44" fill="#6f9d70"/><circle cx="520" cy="310" r="62" fill="#628f64"/>${rect(0, 395, 640, 105, "#b48a5c")}${[0, 1, 2].map((i) => rect(0, 420 + i * 28, 640, 3, "#94704a")).join("")}</svg>`;
  }
  function glass(x, y, w, h, count) {
    const each = w / count;
    const frames = Array.from({ length: count }, (_, i) => `<rect x="${x + i * each}" y="${y}" width="${each}" height="${h}" fill="none" stroke="#f7f8f5" stroke-width="16"/>`).join("");
    return garden(x, y, w, h) + frames + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#8a5f3c" stroke-width="14"/>`;
  }
  const curtain = (x, w) => `<g>${rect(x, 160, w, 566, "#b9c7bd")}${Array.from({ length: Math.floor(w / 22) }, (_, i) => rect(x + 8 + i * 22, 160, 7, 566, "#a3b4a8")).join("")}</g>`;
  const door = (x, y, w, h, fill) => rect(x - 14, y - 14, w + 28, h + 14, "#f7f8f5") + rect(x, y, w, h, fill) + rect(x + 26, y + 40, w - 52, h * 0.36, "#000", 'opacity=".08"') + rect(x + 26, y + h * 0.52, w - 52, h * 0.38, "#000", 'opacity=".08"') + `<circle cx="${x + w - 24}" cy="${y + h * 0.5}" r="10" fill="#e4dfd2"/>`;

  const rooms = {
    LDK: () => shell("#e6e9e2",
      [300, 900, 1500, 2100].map((x) => rect(x, 0, 46, 82, "#8a5f3c")).join("") +
      thing("window", glass(770, 190, 620, 536, 4) + curtain(690, 90) + curtain(1380, 90), 1240, 330) +
      thing("aircon", rect(1530, 128, 230, 78, "#fbfcfa", 'rx="10"') + rect(1546, 182, 198, 10, "#c5cbc5"), 1645, 160) +
      rect(1520, 590, 330, 132, "#7b5636") + rect(1548, 400, 274, 172, "#20262a", 'rx="6"') + rect(1680, 566, 12, 26, "#20262a") +
      thing("door", door(2010, 290, 170, 432, "#a87546"), 2095, 470) +
      thing("table", poly("180,640 560,640 640,706 110,706", "#a9774a") + rect(110, 706, 530, 22, "#8a5f3c") + rect(136, 728, 24, 190, "#7b5636") + rect(592, 728, 24, 190, "#7b5636") + rect(226, 610, 74, 30, "#dfe5e0", 'rx="6"') + rect(420, 596, 46, 44, "#cf6f45", 'rx="6"'), 380, 676) +
      rect(596, 560, 64, 80, "#5f8f86", 'transform="translate(0 88)"') + `<path d="M628 650C560 560 560 500 590 460C610 520 625 560 628 600C632 520 660 470 700 450C700 540 660 600 634 650Z" fill="#4f7f55"/>` +
      thing("sofa", rect(1010, 700, 460, 120, "#3f6f73", 'rx="22"') + rect(990, 780, 500, 110, "#4b8085", 'rx="18"') + rect(968, 740, 56, 160, "#386468", 'rx="18"') + rect(1456, 740, 56, 160, "#386468", 'rx="18"') + rect(1060, 712, 110, 84, "#e0b04c", 'rx="14" transform="rotate(-8 1115 754)"') + rect(1000, 896, 20, 34, "#5b3f29") + rect(1460, 896, 20, 34, "#5b3f29"), 1300, 790)),
    台所: () => shell("#eceeea",
      thing("fridge", rect(330, 250, 280, 474, "#d8dcd5") + rect(344, 264, 252, 460, "#c3c9c1") + `<path d="M344 724V264H596V724" fill="none" stroke="#9aa39b" stroke-width="4" stroke-dasharray="14 12"/>`, 470, 480) +
      rect(760, 170, 330, 200, "#f8f9f6") + rect(1700, 170, 420, 200, "#f8f9f6") + rect(924, 170, 4, 200, "#cfd4cd") + rect(1908, 170, 4, 200, "#cfd4cd") +
      thing("kwindow", glass(1190, 180, 380, 250, 2), 1380, 300) +
      thing("sink", rect(760, 540, 1360, 26, "#6e7671") + rect(760, 566, 1360, 160, "#fbfcfa") + [0, 1, 2, 3, 4].map((i) => rect(760 + i * 272, 566, 4, 160, "#cfd4cd") + rect(860 + i * 272, 586, 72, 8, "#8c9690")).join("") + rect(1230, 536, 280, 18, "#aeb8b3") + `<path d="M1370 540V470H1420V492" fill="none" stroke="#8c9690" stroke-width="14"/>`, 1640, 640) +
      rect(1760, 516, 220, 24, "#2c3331", 'rx="6"') + rect(1800, 370, 150, 60, "#a4ada8") + rect(860, 470, 60, 70, "#cf6f45", 'rx="8"') + rect(940, 446, 30, 94, "#5f8f86", 'rx="8"')),
    玄関: () => shell("#e9ebe5",
      thing("entrance", rect(1020, 196, 330, 530, "#f7f8f5") + rect(1040, 214, 220, 510, "#6d3f22") + Array.from({ length: 5 }, (_, i) => rect(1080 + i * 40, 214, 3, 510, "#55301a")).join("") + rect(1222, 440, 12, 110, "#d9d2bf") + garden(1274, 214, 58, 510), 1150, 460) +
      thing("shoes", rect(1520, 330, 420, 396, "#b98d5a") + [0, 1, 2, 3, 4].map((i) => rect(1536, 346 + i * 76, 388, 62, "#8a6440") + rect(1560, 384 + i * 76, 66, 24, "#3d4a52", 'rx="8"') + rect(1650, 384 + i * 76, 66, 24, "#cf6f45", 'rx="8"')).join(""), 1840, 520) +
      poly("760,780 1660,780 1760,1000 660,1000", "#a9aca6") + rect(560, 330, 180, 280, "#dfe9ec") + `<rect x="560" y="330" width="180" height="280" fill="none" stroke="#8a5f3c" stroke-width="12"/>`),
  };
  const plain = () => shell("#e6e9e2", glass(980, 240, 420, 320, 2) + door(1880, 290, 170, 432, "#a87546") + rect(300, 330, 420, 392, "#d5dad2") + rect(508, 330, 4, 392, "#b4bcb4"));
  const room = (name) => (rooms[name] ?? plain)();
  // メモの絵。書いた線のまわりを切り取る
  function memo(record) {
    const numbers = record.path.match(/-?[\d.]+/g).map(Number);
    const xs = numbers.filter((_, i) => i % 2 === 0), ys = numbers.filter((_, i) => i % 2 === 1);
    const middle = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const height = Math.min(1000, Math.max(560, (Math.max(...ys) - Math.min(...ys)) * 1.3, (Math.max(...xs) - Math.min(...xs)) * 0.95)), width = height * 1.4;
    const left = Math.max(0, Math.min(2400 - width, middle[0] - width / 2)), top = Math.max(0, Math.min(1000 - height, middle[1] - height / 2));
    return `<svg class="still" viewBox="${left} ${top} ${width} ${height}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="手書きのメモ">${quiet(record.room)}<path class="stroke" d="${record.path}"/></svg>`;
  }

  // 部屋の、動かない絵。写真の代わりに使う
  const quiet = (name) => room(name).replace(/ data-act="pick"[^>]*role="button"/g, "");
  const still = (name, label) => `<svg class="still" viewBox="560 0 1500 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${quiet(name)}</svg>`;

  /* ---- 上から見た家 ---- */
  const middle = (outline) => { const xs = outline.map(([x]) => x), ys = outline.map(([, y]) => y); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]; };
  const wall = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#d9c3a2" stroke="#6f6a60" stroke-width="5"/>`;
  const above = [
    () => wall(0, 0, 150, 300) + wall(150, 30, 100, 270) + rect(150, 30, 100, 90, "#c3c6c0") + rect(150, 210, 100, 90, "#dfe5e6") + rect(28, 24, 88, 30, "#4b8085", 'rx="7"') + rect(48, 96, 54, 36, "#a9774a") + rect(6, 262, 112, 30, "#f3f4f0") + rect(120, 262, 26, 32, "#b9beb8") + rect(196, 218, 46, 22, "#fff", 'rx="6"') + rect(154, 60, 14, 52, "#a87546") + rect(40, -3, 70, 6, "#fff"),
    () => wall(0, 60, 130, 110) + wall(130, 150, 120, 150) + rect(12, 74, 42, 70, "#eef0ec", 'rx="5"') + rect(12, 74, 42, 18, "#b9c7bd") + rect(196, 176, 44, 76, "#eef0ec", 'rx="5"') + rect(196, 176, 44, 18, "#e0b04c") + rect(144, 262, 56, 24, "#a9774a"),
  ];
  const overhead = (floor) => above[floor]();
  // 見本の間取り図。紙に線だけで書いたもの
  function paper(floor) {
    const line = (x, y, w, h, name) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#1d3f8f" stroke-width="4"/><text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle" font-size="15" fill="#1d3f8f">${name}</text>`;
    const rooms = [[[0, 0, 150, 190, "リビング"], [0, 190, 150, 110, "キッチン"], [150, 30, 100, 90, "玄関"], [150, 210, 100, 90, "洗面室"]], [[0, 60, 130, 110, "洋室"], [130, 150, 120, 150, "洋室"]]];
    return rect(-2, -2, 254, 304, "#fff") + rooms[floor].map((one) => line(...one)).join("");
  }
  const planImage = ({ image, height }) => (image.url ? `<image href="${image.url}" width="250" height="${height}" preserveAspectRatio="none"/>` : paper(image.plan ?? 0));
  const planPicture = (image) => (image.url ? `<img src="${image.url}" alt="">` : `<svg viewBox="-6 -6 262 312" aria-hidden="true">${paper(image.plan ?? 0)}</svg>`);
  const placedPlan = (plan, more = "") => `<g transform="matrix(${Model.planMatrix(plan).join(" ")})" ${more}>${planImage(plan)}</g>`;
  const outlineOf = (one) => one.map((point) => point.join(",")).join(" ");

  // 内見の地図
  function map(home, floor, here) {
    const plan = Model.planOn(home, floor);
    return `<svg viewBox="-6 -6 262 312" role="group" aria-label="${floor + 1}階の地図">${plan ? placedPlan(plan) : ""}${home.rooms.filter((one) => one.floor === floor).map((one) => { const [x, y] = middle(one.outline); return `<g class="room ${plan ? "thin" : ""}" data-act="enter" data-arg="${esc(one.name)}" tabindex="0" role="button" aria-label="${esc(one.name)}へ移る" ${one.name === here ? 'aria-current="true"' : ""}><polygon points="${outlineOf(one.outline)}"/>${plan ? "" : `<text x="${x}" y="${y + 6}">${esc(one.name)}</text>`}</g>`; }).join("")}</svg>`;
  }

  // 記号は、文字だけでは場所を取りすぎる所にだけ使う
  const icons = { back: "M15 5l-7 7 7 7", close: "M6 6l12 12M18 6L6 18", pen: "M4 20l1-5L16 4l4 4L9 19z", next: "M9 5l7 7-7 7", turn: "M20 12a8 8 0 11-3-6M20 3v5h-5", undo: "M9 7L4 12l5 5M4 12h10a5 5 0 010 10h-3" };
  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
  return { esc, house, room, still, memo, map, middle, overhead, planPicture, placedPlan, outlineOf, icon };
})();
