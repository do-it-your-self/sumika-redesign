// 案4 の画面の試作。app4.html#画面 で開く（例: app4.html#detail）
const P = [
  { id: 1, name: "緑が見えるデッキの家", city: "〇〇県〇〇市", town: "見本町 1-2", deal: "賃貸", price: 128000, layout: "3LDK", area: 98.5, on: true, photos: ["img/house.jpg", "img/scene-pc.jpg", "img/kitchen.jpg"], cats: ["庭付き", "駐車場 2 台"], edited: "2026/12/26 14:30", made: "2026/12/20 10:00", ready: { info: "入力済み", plan: "2 階ぶん", docs: "4 件", sec: "高 2 件" } },
  { id: 2, name: "見本町の平屋", city: "〇〇県〇〇市", town: "見本町 4-8", deal: "売却", price: 24800000, layout: "2LDK", area: 72.3, on: true, photos: [], cats: ["平屋"], edited: "-", made: "-", ready: {} },
  { id: 3, name: "川沿いの二階建て", city: "〇〇県〇〇市", town: "川端 210", deal: "賃貸", price: 96000, layout: "4DK", area: 88.1, on: true, photos: [], cats: [], edited: "-", made: "-", ready: {} },
  { id: 4, name: "駅前通りの角部屋", city: "〇〇県〇〇市", town: "駅前 3-15", deal: "賃貸", price: null, layout: "1LDK", area: 41.7, on: false, photos: [], cats: [], edited: "-", made: "-", ready: {} },
];
const CATS = ["庭付き", "駐車場 2 台", "平屋", "リフォーム済み", "駅近"];
// 物件 1 だけに入っている、詳しい情報
const MAIN = [["見本町駅から", "徒歩 12 分"], ["築年数", "12 年"], ["向き", "南"]];
const INFO = [
  ["費用", [["管理費・共益費", "なし"], ["敷金", "2 か月"], ["礼金", "1 か月"], ["保証会社", "利用が必要"], ["火災保険", "2 年 18,000 円"], ["更新料", "なし"]]],
  ["契約", [["入居", "相談"], ["契約の種類", "普通借家 2 年"], ["条件", "ペット相談、子どもと入居できる"], ["取引態様", "仲介"]]],
  ["交通と建物", [["交通", "見本線 見本町駅 徒歩 12 分<br>市電 川端駅 徒歩 18 分"], ["種別", "一戸建て"], ["構造", "木造"], ["建物の階数", "2 階建て"], ["築年月", "2014 年 3 月（築 12 年）"], ["向き", "南"], ["駐車場", "2 台 無料"]]],
  ["設備", [["バス・トイレ", "バス・トイレ別、追いだき、温水洗浄便座、室内の洗濯機置き場"], ["キッチン", "システムキッチン、カウンターキッチン、IH コンロ、食器洗い乾燥機"], ["セキュリティ", "モニター付きインターホン"], ["収納", "シューズボックス"], ["冷暖房", "エアコン"], ["通信", "インターネット対応"], ["共用施設", "駐輪場"]]],
];
// 編集で選べるもの。* が付いているものは、選んである
const COND = "*ペット相談 二人入居できる *子どもと入居できる ルームシェアできる 楽器相談 事務所として使える".split(" ");
const EQUIP = [["バス・トイレ", "*バス・トイレ別/*追いだき/浴室乾燥機/*温水洗浄便座/独立洗面台/*室内の洗濯機置き場"], ["キッチン", "*システムキッチン/*カウンターキッチン/ガスコンロ/*IH コンロ/*食器洗い乾燥機/浄水器"], ["セキュリティ", "オートロック/*モニター付きインターホン/防犯カメラ/電子錠"], ["収納", "ウォークインクローゼット/クローゼット/*シューズボックス/床下収納"], ["冷暖房", "*エアコン/床暖房/24 時間換気/複層ガラス"], ["通信", "*インターネット対応/インターネット無料/Wi-Fi"], ["共用施設", "宅配ボックス/*駐輪場/バイク置き場"]];
// 答え。[[ ]] で囲んだ所は測った値で、黄色で塗る
const WINDOW = "窓の大きさは？";
const ANSWERS = {
  [WINDOW]: [["デッキへ出る窓は、幅が[[約 2.94 m（±0.18 m）]]です。", "測った値（幅）", "窓 3"], ["高さは、下のほうがソファに隠れていて、測れていません。", "画面を見て答えた"]],
  "窓の下に家具を置ける？": [["デッキへ出る窓は、床の近くまで開く窓です。前に家具を置くと、デッキへ出にくくなります。", "画面を見て答えた", "窓 3"]],
  "ドアの幅は？": [["玄関のドアは、幅が[[約 0.86 m（±0.04 m）]]です。", "測った値（幅）", "ドア 1"]],
};
// 質問とメモ。at は、家の座標（メートル）での、聞いた所・書いた所
const RECS = [
  { key: "q1", kind: "q", p: 1, title: WINDOW, t: "2026/12/25 15:12", room: "LDK", floor: 0, at: [2.6, 2.3], a: ANSWERS[WINDOW] },
  { key: "m1", kind: "m", p: 1, title: "窓のメモ", t: "2026/12/25 15:20", room: "LDK", floor: 0, at: [3.7, 3.9], img: "img/memo1.jpg" },
  { key: "q2", kind: "q", p: 1, title: "冷蔵庫は台所のどこに置ける？", t: "2026/12/24 20:40", room: "台所", floor: 0, at: [2.9, 7.7], a: [["台所の左の壁ぎわに、いまも冷蔵庫が置いてあります。", "画面を見て答えた"]] },
  { key: "m2", kind: "m", p: 1, title: "冷蔵庫のメモ", t: "2026/12/24 20:48", room: "台所", floor: 0, at: [4.7, 6.5], img: "img/memo2.jpg" },
  { key: "q3", kind: "q", p: 1, title: "洗濯機の幅は 60 cm でも入る？", t: "2026/12/24 20:21", room: "洗面", floor: 0, at: [7.85, 7.35], a: [["洗面の、洗濯機を置く所の幅は、まだ測れていません。", "部屋の地図"]] },
  { key: "m3", kind: "m", p: 1, title: "玄関のドアのメモ", t: "2026/12/24 20:30", room: "玄関", floor: 0, at: [7.85, 2.75], img: "img/memo3.jpg" },
  { key: "q4", kind: "q", p: 2, title: "玄関のドアの幅は？", t: "2026/12/22 11:05", room: "玄関", floor: 0, at: null, a: [["玄関のドアは、幅が[[約 0.80 m]]です。", "測った値（幅）", "ドア 1"]] },
].sort((a, b) => b.t.localeCompare(a.t));
// 物件ごとに、新しい順の番号を付ける。間取り図のピンと一覧で、同じ番号を使う
for (const p of P) RECS.filter(r => r.p === p.id).forEach((r, i) => { r.n = i + 1; });
const KIND = { q: "質問", m: "メモ" };
const DOCS = ["設備の一覧", "ごみの出し方", "エアコンの説明書", "入居のときの決まり"];
const TABS = [["info", "物件情報"], ["", "間取り図"], ["docs", "資料"], ["", "防犯"]];
const STEPS = ["物件の情報", "価格と公開", "スキャン", "確認"];
const NAV = [["home", "物件"], ["chats", "質問とメモ"], ["manage", "管理"]];
const GROUP = { home: "home", detail: "home", chats: "chats", memos: "chats", manage: "manage", info: "manage", edit: "manage", docs: "manage", new: "manage" };
const BACK = { home: "物件へ戻る", detail: "物件へ戻る", chats: "質問とメモへ戻る", info: "管理へ戻る" };

const S = { screen: "", p: 1, rp: 1, rec: "q1", filter: "all", detail: false, step: 0, floor: 0, pen: "circle", panel: true, map: true, set: false, eye: 1.5, sense: 1, quality: "中", log: [], lines: [], place: null, quote: "", from: "home",
  f: { name: "", address: "", layout: "", area: "", deal: "", price: "", on: "公開", from: "2026-12-27T10:00", scan: false } };

const app = document.getElementById("app");
const small = () => matchMedia("(max-width:760px)").matches;
/** 条件が合えば a、合わなければ b を返す */
function pick(cond, a, b = "") { if (cond) return a; return b; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const prop = id => P.find(p => p.id === id);
const cur = on => pick(on, ' aria-current="true"');
const go = (screen, set = "") => `data-go="${screen}" data-set="${set}"`;
const none = what => `data-none="${what}"`;
const cats = p => pick(p.cats.length, `<small class="cats">${p.cats.map(esc).join("、")}</small>`);
function price(p, withDeal) {
  let lead = pick(withDeal, p.deal + " ");
  if (p.price == null) return `<span class="pr"><i>${lead}</i><b>-</b></span>`;
  if (p.deal === "賃貸") lead += "月 ";
  return `<span class="pr"><i>${lead}</i><b>${p.price.toLocaleString("ja-JP")}</b><i> 円</i></span>`;
}

/* ---- 間取り図。部屋の形は、家の座標（メートル）で描く ---- */
const A = 6.3 * Math.PI / 180, co = Math.cos(A), si = Math.sin(A);
const H = (u, v) => { const x = u - 6.5, z = v - 2.6; return [x * co + z * si, -x * si + z * co]; };
const ROOMS = [[0, "LDK", 2, .5, 5.65, 5.6], [0, "台所", 2, 5.6, 5.65, 8.7], [0, "玄関", 5.65, 1.3, 8.35, 3.15], [0, "洗面", 5.65, 6.9, 8.35, 8.7], [1, "洋室1", 1.95, 3.2, 4.9, 5], [1, "洋室2", 5.15, 5, 8.4, 8.7]];
function roomAct(mode, n) {
  if (mode === "enter") return `role="button" tabindex="0" ${go("view", "from=detail")} aria-label="${n} から内見する"`;
  if (mode === "walk") return `role="button" tabindex="0" data-move="${n}" aria-label="${n} へ移る"`;
  return "";
}
const room = mode => ([, n, l, t, r, b]) => {
  const [cx, cy] = H((l + r) / 2, (t + b) / 2);
  return `<g class="rm" ${roomAct(mode, n)}><polygon points="${[H(l, t), H(r, t), H(r, b), H(l, b)].map(q => q.join()).join(" ")}"/><text x="${cx}" y="${cy + .18}">${n}</text></g>`;
};
const pin = one => r => {
  const [x, y] = H(...r.at);
  return `<g class="pin ${r.kind}${pick(one && one.key === r.key, " on")}" role="button" tabindex="0" ${go("chats", `rp=${r.p};rec=${r.key};detail=true;filter=all`)} aria-label="${KIND[r.kind]} ${r.n}：${r.title}" transform="translate(${x} ${y})"><circle r=".38"/><text y=".18">${r.n}</text></g>`;
};
const ME = '<g transform="translate(-1.714 2.704) rotate(-59)"><path class="me" d="M0-.42.32.3 0 .13-.32.3Z"/></g>';
const floors = () => `<div class="floors">${["1 階", "2 階"].map((n, i) => `<button data-set="floor=${i}" aria-pressed="${S.floor === i}">${n}</button>`).join("")}</div>`;
/** mode は enter（部屋から内見を始める）、recs（ピンを出す）、walk（内見の地図） */
function plan(recs, mode, one) {
  const here = r => r.floor === S.floor && r.at;
  return `<svg class="map" viewBox="-6 -2.5 9.4 10" role="group" aria-label="${S.floor + 1} 階の間取り図"><image href="img/map${S.floor + 1}.png" x="-8.5" y="-2.5" width="12" height="10"/>
${ROOMS.filter(r => r[0] === S.floor).map(room(mode)).join("")}${recs.filter(here).map(pin(one)).join("")}${pick(mode === "walk" && S.floor === 0, ME)}</svg>${floors()}`;
}

/* ---- 答え。測った値は黄色で塗り、根拠は文の下に書く ---- */
const marked = text => esc(text).replaceAll("[[", "<mark>").replaceAll("]]", "</mark>");
function answer(a, where) {
  return a.map(([text, basis, obj]) => {
    let move = "";
    if (obj && where === "view") move = `<button class="lnk" data-flash>${obj} の場所へ移る</button>`;
    return `<p class="ans">${marked(text)}</p><p class="basis"><span>根拠：${basis}</span>${move}</p>`;
  }).join("");
}
const NOTE = '<p class="note">AI が答えます。答えが間違っていることもあります。</p>';
const recButton = (r, one) => `<button ${go("chats", `rp=${r.p};rec=${r.key};detail=true`)}${cur(one && one.key === r.key)}><span class="no ${r.kind}">${r.n}</span><span class="t">${r.title}<small><span>${KIND[r.kind]}</span><span>${r.room}</span><span>${r.t}</span></small></span></button>`;

/* ---- 物件の情報 ---- */
const spec = rows => `<dl class="spec">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
function info(p) {
  if (p.id !== 1) return '<p class="empty">詳しい情報は、まだ入っていません。</p>';
  return `<div class="info">${INFO.map(([t, rows]) => `<section><h3>${t}</h3>${spec(rows)}</section>`).join("")}</div>`;
}
function facts(p) {
  const rows = [["間取り", p.layout], ["広さ", `${p.area}<i> ㎡</i>`]];
  if (p.id === 1) rows.push(...MAIN);
  return `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
}
function photos(p, add) {
  if (!p.photos.length && !add) return "";
  return `<ul class="photos">${p.photos.map((s, i) => `<li><button ${none("写真を大きく見る画面")} aria-label="${i + 1} 枚目を大きく見る"><img src="${s}" alt=""></button></li>`).join("")}${pick(add, `<li><button class="sub" ${none("画像を選ぶ画面")}>画像を追加</button></li>`)}</ul>`;
}
const publish = p => `<span class="pub">${pick(p.on, "公開中", "非公開")}<button class="lnk" data-pub="${p.id}">${pick(p.on, "非公開にする", "公開する")}</button></span>`;
const stamp = p => `<p class="stamp"><span>最終変更 ${p.edited}</span><span>登録 ${p.made}</span></p>`;

/* ---- 枠 ---- */
const frame = body => `<header class="top"><button class="mark" ${go("home")}>sumika</button><nav class="nav" aria-label="メニュー">${NAV.map(([k, n]) => `<button ${go(k)}${cur(GROUP[S.screen] === k)}>${n}</button>`).join("")}</nav><button class="lnk me" data-my>マイページ</button></header><main class="page">${body}</main>`;
const owned = (p, key, body) => frame(`<button class="lnk back" ${go("manage")}>管理へ戻る</button>
<header class="head"><div><h1>${p.name}</h1><p class="addr">${p.city}${p.town}</p></div><div class="acts">${publish(p)}<button class="go" ${go("view", "from=info")}>内見する</button></div></header>
<nav class="tabs" aria-label="物件の設定">${TABS.map(([k, n]) => `<button ${pick(k, go(k), none(`「${n}」の画面`))}${cur(k === key)}>${n}</button>`).join("")}</nav>${body}`);

/* ---- 入力欄 ---- */
const input = (label, value = "", attr = "") => `<label class="fld"><span>${label}</span><input value="${esc(value)}" ${attr}></label>`;
const select = (label, value, list) => `<label class="fld"><span>${label}</span><select>${["-", ...list].map(v => `<option${pick(v === value, " selected")}>${v}</option>`).join("")}</select></label>`;
const checks = (label, list) => `<fieldset class="fld"><legend>${label}</legend><div class="checks">${list.map(v => `<label><input type="checkbox"${pick(v[0] === "*", " checked")}>${v.replace("*", "")}</label>`).join("")}</div></fieldset>`;
const radios = (name, label, list, value) => `<fieldset class="fld"><legend>${label}</legend><div class="radios">${list.map(v => `<label><input type="radio" name="${name}" value="${v}"${pick(value === v, " checked")}>${v}</label>`).join("")}</div></fieldset>`;
const field = (n, label, attr = "") => input(label, S.f[n], `name="${n}" ${attr}`);
const station = (line, name, walk) => `<div class="three">${input("路線", line)}${input("駅", name)}${input("徒歩（分）", walk, 'inputmode="numeric"')}</div>`;
const two = body => `<div class="two">${body}</div>`;
function editParts(p) {
  let rent = "価格（円）";
  if (p.deal === "賃貸") rent = "価格（1 か月、円）";
  let money = "";
  if (p.price != null) money = p.price.toLocaleString("ja-JP");
  return [
    ["基本", input("物件名", p.name) + input("住所", p.city + p.town) + two(input("間取り", p.layout) + input("広さ（㎡）", p.area)) + radios("deal", "賃貸か売却か", ["賃貸", "売却"], p.deal) + input(rent, money, 'placeholder="-"') + checks("カテゴリー", CATS.map(c => pick(p.cats.includes(c), "*") + c))],
    ["交通", station("見本線", "見本町", "12") + station("市電", "川端", "18") + `<button type="button" class="sub" ${none("駅を足す操作")}>駅を追加</button>`],
    ["費用", two(input("管理費・共益費（1 か月）", "なし") + input("敷金", "2 か月") + input("礼金", "1 か月") + input("更新料", "なし") + input("火災保険", "2 年 18,000 円") + input("保証会社", "利用が必要"))],
    ["建物", two(select("種別", "一戸建て", ["マンション", "アパート", "一戸建て"]) + select("構造", "木造", ["木造", "軽量鉄骨造", "鉄骨造", "鉄筋コンクリート造（RC）"]) + input("建物の階数", "2") + input("築年月", "2014-03", 'type="month"') + select("向き", "南", ["北", "東", "南", "西"]) + input("駐車場", "2 台 無料"))],
    ["契約", two(select("入居できる時期", "相談", ["すぐに入居できる", "相談", "日付を指定"]) + select("取引態様", "仲介", ["貸主", "代理", "仲介"]) + select("契約の種類", "普通借家", ["普通借家", "定期借家"]) + input("契約の期間", "2 年")) + checks("入居の条件", COND)],
    ["設備", EQUIP.map(([n, l]) => checks(n, l.split("/"))).join("")],
  ];
}
const PARTS = [
  () => field("name", "物件名") + field("address", "住所") + two(field("layout", "間取り", 'placeholder="2LDK"') + field("area", "広さ（㎡）", 'placeholder="64.8" inputmode="decimal"')),
  () => radios("deal", "賃貸か売却か", ["賃貸", "売却"], S.f.deal) + field("price", pick(S.f.deal === "売却", "価格（円）", "価格（1 か月、円）"), 'placeholder="-" inputmode="numeric"') + radios("on", "公開", ["公開", "非公開"], S.f.on) + field("from", "掲載開始日時", 'type="datetime-local"'),
  () => `<label class="scan"><input type="checkbox" name="scan"${pick(S.f.scan, " checked")}><img src="img/scene-pc.jpg" alt=""><span>house_1223<small>room_3000k_cropped_v2.sog</small></span></label>`,
  () => spec([["物件名", S.f.name], ["住所", S.f.address], ["間取り", S.f.layout], ["広さ", pick(S.f.area, S.f.area + " ㎡")], ["価格", `${S.f.deal} ${pick(S.f.price, S.f.price + " 円", "-")}`], ["公開", S.f.on], ["スキャン", pick(S.f.scan, "house_1223")]].map(([k, v]) => [k, esc(v || "-")])),
];

/* ---- 内見。測った値は、家の絵の上に寸法線で描く ---- */
function dimLine(d) {
  const deg = Math.atan2(d.y2 - d.y1, d.x2 - d.x1) * 180 / Math.PI;
  const line = `M${d.x1} ${d.y1}L${d.x2} ${d.y2}${pick(d.left, `M${d.x1} ${d.y1 - d.tick}v${2 * d.tick}`)}M${d.x2} ${d.y2 - d.tick}v${2 * d.tick}`;
  return `<g class="dim"><path class="edge" d="${line}"/><path class="tape" d="${line}"/><g transform="translate(${(d.x1 + d.x2) / 2} ${(d.y1 + d.y2) / 2}) rotate(${deg.toFixed(1)})"><rect x="${-d.w / 2}" y="${-d.h / 2}" width="${d.w}" height="${d.h}"/><text y="${d.font * .36}" font-size="${d.font}">2.94 m ±0.18</text></g></g>`;
}
const DIM_PC = { x1: 352, y1: 128, x2: 1420, y2: 250, tick: 30, font: 38, w: 320, h: 64, left: true };
const DIM_SP = { x1: -20, y1: 262, x2: 742, y2: 352, tick: 26, font: 30, w: 250, h: 52, left: false };
const dim = () => dimLine(pick(small(), DIM_SP, DIM_PC));
const box = () => pick(small(), "0 0 750 1624", "0 0 2160 1350");
function hint() {
  if (S.pen === "memo") return '<p class="hint">残したいことを、画面に書いてください<button class="sub" data-memo="keep">メモを残す</button><button class="lnk" data-memo="drop">やめる</button></p>';
  return `<p class="hint">${pick(S.place, "囲んだ所を、どうするか選んでください", "聞きたい物や、残したい所を囲んでください")}<button class="lnk" data-memo="start">囲まずにメモを書く</button></p>`;
}
function tag() {
  if (!S.place || S.pen !== "circle") return "";
  return `<div class="tag" style="left:${S.place.x}%;top:${S.place.y}%"><button class="go" data-place="ask">AI に質問</button><button class="sub" data-place="memo">メモを残す</button><button class="lnk" data-place="drop">消す</button></div>`;
}
const range = (k, label, min, max, unit) => `<label><span>${label}</span><input type="range" min="${min}" max="${max}" step=".1" value="${S[k]}" data-range="${k}" data-unit="${unit}"><output>${S[k].toFixed(1)} ${unit}</output></label>`;
function looks() {
  let pop = "";
  if (S.set) pop = `<div class="pop">${range("eye", "目の高さ", .5, 1.8, "m")}${range("sense", "視点の感度", .5, 2, "倍")}<div class="ql"><span>品質</span>${["低", "中", "高"].map(q => `<button type="button" data-ql="${q}" aria-pressed="${S.quality === q}">${q}</button>`).join("")}</div><button class="lnk" data-first>最初の場所へ戻る</button></div>`;
  return `<div class="vset"><button data-set="set=${!S.set}" aria-expanded="${S.set}">見え方</button>${pop}</div>`;
}
const vmap = () => `<aside class="vmap" data-open="${S.map}"><button class="fold" data-set="map=${!S.map}" aria-expanded="${S.map}">${pick(S.map, "地図を閉じる", "地図")}</button>${pick(S.map, plan([], "walk"))}</aside>`;
function vchat() {
  if (!S.panel) return `<button class="vask" data-set="panel=true">質問する</button>`;
  const left = Object.keys(ANSWERS).filter(q => !S.log.some(e => e.q === q));
  return `<aside class="vchat"><button class="fold" data-set="panel=false">たたむ</button><div class="log" data-log>${S.log.map(e => `<p class="q">${esc(e.q)}</p>${answer(e.a, "view")}`).join("")}<div class="ex">${left.map(q => `<button class="lnk" data-q="${q}">${q}</button>`).join("")}</div></div>
${pick(S.quote, `<p class="quote"><span>${S.quote}について聞く</span><button class="lnk" data-unquote>外す</button></p>`)}<form class="ask" data-ask><input name="q" aria-label="この家についての質問" placeholder="${pick(S.quote, "囲んだ所について質問する", "この家について質問する")}" autocomplete="off"><button class="go">聞く</button></form>${NOTE}</aside>`;
}
function viewing() {
  const p = P[0], pen = S.screen === "pen";
  const measured = !pen && S.log.some(e => e.q === WINDOW);
  return `<div class="view" data-pen="${pen}"><div class="scene"><picture><source media="(max-width:760px)" srcset="img/scene-sp.jpg"><img src="img/scene-pc.jpg" alt="LDK。デッキへ出る窓とソファが見える"></picture>
<svg class="over" viewBox="${box()}" preserveAspectRatio="xMidYMid slice" data-ink="${pen}">${pick(measured, dim())}${S.lines.map(d => `<path class="edge" d="${d}"/><path class="pen" d="${d}"/>`).join("")}</svg>${pick(pen, tag() + hint(), '<div class="stick" aria-hidden="true"><i></i></div>')}</div>
<header class="vbar"><button class="lnk" ${go(S.from)}>${BACK[S.from]}</button><h1>${p.name}</h1><span class="here">LDK</span></header>
<div class="vtools" role="toolbar" aria-label="ツール"><button data-tool="view" aria-pressed="${!pen}">歩く</button><button data-tool="pen" aria-pressed="${pen}">囲む・書く</button></div>
${pick(!pen, vmap() + looks())}${vchat()}</div>`;
}

/* ---- 質問とメモ。間取り図のピンと、一覧のどちらからでも選べる ---- */
function records() {
  const p = prop(S.rp), all = RECS.filter(r => r.p === p.id);
  const list = all.filter(r => S.filter === "all" || r.kind === S.filter);
  let one = list.find(r => r.key === S.rec);
  if (!one) one = list[0];
  const drawn = all.some(r => r.at);
  let body = "";
  if (one && one.kind === "q") body = `<h2 class="q">${one.title}</h2>${answer(one.a)}`;
  if (one && one.kind === "m") body = `<h2 class="q">${one.title}</h2><img class="memo" src="${one.img}" alt="${one.title}。家の絵の上に、赤い線で書いてある">`;
  return frame(`<h1>質問とメモ</h1>
<nav class="tabs" aria-label="物件">${P.filter(x => RECS.some(r => r.p === x.id)).map(x => `<button data-set="rp=${x.id};rec=;floor=0;detail=false;filter=all"${cur(x.id === p.id)}>${x.name}</button>`).join("")}</nav>
<div class="board${pick(!drawn, " noplan")}" data-detail="${S.detail}">${pick(drawn, `<div class="plan">${plan(all, "recs", one)}</div>`)}
<div class="list"><div class="seg" role="group" aria-label="絞り込み">${[["all", "すべて"], ["q", "質問"], ["m", "メモ"]].map(([k, n]) => `<button data-set="filter=${k}" aria-pressed="${S.filter === k}">${n}</button>`).join("")}</div>${pick(list.length, `<ol class="lines">${list.map(r => `<li>${recButton(r, one)}</li>`).join("")}</ol>`, `<p class="empty">${KIND[S.filter]}はまだありません</p>`)}</div>
<article class="one"><button class="lnk back" data-set="detail=false">一覧へ戻る</button>${pick(one, `<p class="when"><span>${one && one.room}</span><span>${one && one.t}</span></p>${body}<button class="go" ${go("view", "from=chats")}>この場所から内見する</button>`)}</article></div>`);
}

const SCREENS = {
  home: () => frame(`<h1>物件</h1>${["賃貸", "売却"].map(d => {
    const rows = P.filter(p => p.on && p.deal === d);
    return pick(rows.length, `<section><h2>${d}</h2><ul class="homes">${rows.map(p => `<li><button ${go("detail", "p=" + p.id)}><span class="nm"><strong>${p.name}</strong><small>${p.city}${p.town}</small>${cats(p)}</span><span class="fig">${p.layout}</span><span class="fig">${p.area}<i> ㎡</i></span>${price(p)}${pick(p.photos.length, `<img src="${p.photos[0]}" alt="">`)}</button></li>`).join("")}</ul></section>`);
  }).join("")}`),
  detail: () => {
    const p = prop(S.p), full = p.id === 1, mine = RECS.filter(r => r.p === p.id);
    return frame(`<button class="lnk back" ${go("home")}>物件へ戻る</button>
<header class="head"><div><h1>${p.name}</h1><p class="addr">${p.city}${p.town}</p>${cats(p)}</div>${price(p, true)}</header>
<section class="enter${pick(!full, " solo")}"><button class="door" ${go("view", "from=detail")}>${pick(full, '<img src="img/scene-pc.jpg" alt="LDK。デッキへ出る窓とソファが見える">')}<span class="go">内見する</span></button>${pick(full, `<div class="plan">${plan(mine, "enter")}<p class="note">部屋を押すと、その部屋から内見を始めます。番号は、前に残した質問とメモです。</p></div>`)}</section>
${facts(p)}${photos(p)}${info(p)}
${pick(mine.length, `<section class="mine"><h2>この物件に残した質問とメモ</h2><ol class="lines">${mine.map(r => `<li>${recButton(r)}</li>`).join("")}</ol></section>`)}`);
  },
  view: viewing, pen: viewing, chats: records, memos: records,
  manage: () => frame(`<div class="hd"><h1>管理</h1><button class="go" ${go("new")}>物件を登録する</button></div>
<table class="tbl"><thead><tr><th>物件<th>価格<th>公開<th>物件情報<th>間取り図<th>資料<th>防犯</thead><tbody>${P.map(p => {
    const cell = (k, act) => `<td data-th="${k[1]}"><button class="lnk${pick(!p.ready[k[0]], " yet")}" ${act}>${p.ready[k[0]] || "まだ"}</button>`;
    return `<tr><td><button class="lnk nmb" ${go("info", "p=" + p.id)}>${p.name}</button><small>${p.city}${p.town}</small><td class="num">${price(p, true)}<td>${publish(p)}${cell(["info", "物件情報"], go("info", "p=" + p.id))}${cell(["plan", "間取り図"], none("「間取り図」の画面"))}${cell(["docs", "資料"], go("docs", "p=" + p.id))}${cell(["sec", "防犯"], none("「防犯」の画面"))}`;
  }).join("")}</tbody></table>`),
  info: () => { const p = prop(S.p); return owned(p, "info", `<div class="act"><button class="sub" ${go("edit")}>編集する</button>${stamp(p)}</div>${photos(p, true)}${facts(p)}${info(p)}`); },
  docs: () => owned(prop(S.p), "docs", `<div class="act"><button class="sub" ${none("フォルダを選ぶ画面")}>フォルダをアップロードする</button><p class="stamp">フォルダやファイルは、この画面にドラッグしても入ります。</p></div><ul class="lines docs">${DOCS.map(d => `<li><button ${none("資料の中身")}>${d}</button></li>`).join("")}</ul>`),
  edit: () => { const p = prop(S.p), parts = editParts(p);
    return frame(`<button class="lnk back" ${go("info")}>物件情報へ戻る</button><h1>${p.name}の物件情報</h1>
<form class="edit" data-edit><nav class="jump" aria-label="入力欄の見出し">${parts.map(([t], i) => `<button type="button" data-jump="part${i}">${t}</button>`).join("")}</nav><div>${parts.map(([t, body], i) => `<section id="part${i}"><h2>${t}</h2>${body}</section>`).join("")}</div>
<div class="save"><button class="go">保存する</button><button type="button" class="lnk" ${go("info")}>編集をやめる</button></div></form>`); },
  new: () => {
    let last = `<button type="button" class="lnk" ${go("manage")}>やめる</button>`;
    if (S.step) last = '<button type="button" class="lnk" data-step="-1">戻る</button>';
    return frame(`<h1>物件を登録する</h1><form class="reg" data-reg><ol class="steps">${STEPS.map((n, i) => `<li${cur(i === S.step)}><span>${i + 1}</span>${n}</li>`).join("")}</ol>
<div><h2>${STEPS[S.step]}</h2>${PARTS[S.step]()}<div class="end"><button class="go" type="button" data-step="1">${pick(S.step === 3, "登録する", "次へ")}</button>${last}</div></div></form>`);
  },
  login: () => `<main class="login"><div class="pic"><img src="img/scene-pc.jpg" alt=""><svg class="over" viewBox="0 0 2160 1350" preserveAspectRatio="xMinYMid slice" aria-hidden="true">${dimLine(DIM_PC)}</svg></div>
<form data-login><p class="mark">sumika</p><h1>ログイン</h1><label class="fld"><span>メールアドレス</span><input type="text" autocomplete="off"></label><label class="fld"><span>パスワード</span><input type="password" autocomplete="off"></label><button class="go">ログイン</button><p class="more"><button type="button" class="lnk" ${none("アカウントを作る画面")}>アカウントを作る</button><button type="button" class="lnk" ${none("パスワードを決め直す画面")}>パスワードを忘れた</button></p></form></main>`,
};

function render(keep) {
  let y = 0;
  if (keep) y = scrollY;
  document.body.className = `s-${S.screen}`;
  app.innerHTML = SCREENS[S.screen]();
  scrollTo(0, y);
  const log = app.querySelector("[data-log]");
  if (log) log.scrollTop = log.scrollHeight;
}
function parse(v) {
  if (v === "true") return true;
  if (v === "false") return false;
  if (v !== "" && !isNaN(v)) return Number(v);
  return v;
}
function set(text) { for (const s of text.split(";").filter(Boolean)) { const [k, v] = s.split("="); S[k] = parse(v); } }
const tell = () => parent !== window && parent.postMessage({ sumika: S.screen }, "*");
function show(screen) { S.screen = screen; history.pushState(null, "", `#${screen}`); render(); tell(); }
/** 画面を開いたときの、最初の状態。元の画面の写真とそろえる */
function start(screen) {
  Object.assign(S, { step: 0, filter: "all", detail: false, lines: [], place: null, quote: "", pen: "circle", set: false, floor: 0 });
  if (screen === "chats") Object.assign(S, { rp: 1, rec: "q1", detail: !small() });
  if (screen === "memos") Object.assign(S, { rp: 1, rec: "m1", filter: "m", detail: !small() });
  if (screen === "view") Object.assign(S, { panel: !small(), map: !small(), log: [{ q: WINDOW, a: ANSWERS[WINDOW] }] });
  if (screen === "pen") samplePen();
}
/** 囲んだあとの状態を、見本として出す */
function samplePen() {
  const c = pick(small(), { cx: 440, cy: 955, rx: 100, ry: 110, w: 750, h: 1624 }, { cx: 1728, cy: 180, rx: 178, ry: 88, w: 2160, h: 1350 });
  S.lines = [`M${c.cx - c.rx} ${c.cy}a${c.rx} ${c.ry} 0 1 0 ${2 * c.rx} 0a${c.rx} ${c.ry} 0 1 0 ${-2 * c.rx} 0`];
  S.place = { x: c.cx / c.w * 100, y: (c.cy + c.ry) / c.h * 100 };
  Object.assign(S, { log: [], panel: !small() });
}
function read() {
  let screen = location.hash.slice(1);
  if (!SCREENS[screen]) screen = "home";
  if (screen !== S.screen) start(screen);
  S.screen = screen; render(); tell();
}
function ask(q) {
  q = q.trim();
  if (!q) return;
  S.log.push({ q, a: ANSWERS[q] || [["これは試作なので、例に出ている質問にだけ答えます。", "試作の返事"]] });
  Object.assign(S, { panel: true, lines: [], place: null, quote: "" });
  render(true);
}
function toast(text) { const t = document.getElementById("toast"); t.textContent = text; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2400); }
function useTool(tool) {
  if (tool === "view" && S.pen === "memo" && S.lines.length) toast("メモを残しました（試作では保存しません）");
  if (!S.quote) Object.assign(S, { lines: [], place: null });
  S.pen = "circle";
  show(tool);
}
function place(what) {
  if (what === "ask") { S.quote = "囲んだ所"; S.panel = true; S.place = null; return show("view"); }
  if (what === "memo") S.pen = "memo";
  if (what === "drop") S.lines = [];
  S.place = null; render(true);
}
function memo(what) {
  if (what === "start") { Object.assign(S, { pen: "memo", lines: [], place: null }); return render(true); }
  if (what === "keep") toast("メモを残しました（試作では保存しません）");
  Object.assign(S, { pen: "circle", lines: [], place: null });
  show("view");
}
function step(by) {
  if (S.step === 3 && by === 1) { toast("登録しました（試作では保存しません）"); start("manage"); return show("manage"); }
  S.step += by; render();
}

document.addEventListener("click", ev => {
  const b = ev.target.closest("button, [role=button]");
  if (!b) return;
  const d = b.dataset;
  if (d.none) return toast(`${d.none}は、この試作にはありません`);
  if ("my" in d) return document.getElementById("my").showModal();
  if ("first" in d) return toast("最初の場所へ戻ります（試作では動きません）");
  if ("flash" in d) return toast("その物が見える所へ移ります（試作では動きません）");
  if (d.move) return toast(`${d.move}へ移ります（試作では動きません）`);
  if (d.jump) return document.getElementById(d.jump).scrollIntoView({ block: "start" });
  if ("unquote" in d) { Object.assign(S, { quote: "", lines: [] }); return render(true); }
  if (d.q) return ask(d.q);
  if (d.tool) return useTool(d.tool);
  if (d.place) return place(d.place);
  if (d.memo) return memo(d.memo);
  if (d.ql) { S.quality = d.ql; return render(true); }
  if (d.pub) { const p = prop(Number(d.pub)); p.on = !p.on; toast(pick(p.on, "公開しました", "非公開にしました") + "（試作では保存しません）"); return render(true); }
  if (d.step) return step(Number(d.step));
  if (d.go) {
    if (d.go !== S.screen) start(d.go);
    if (d.set) set(d.set);
    if (small() && d.go === "chats" && !d.set.includes("detail")) S.detail = false;
    return show(d.go);
  }
  if (d.set) { set(d.set); render(!d.set.includes("detail")); }
});
// 間取り図の部屋とピンは、キーボードでも押せる
document.addEventListener("keydown", ev => {
  if (ev.target.matches("[role=button]") && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); ev.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
});
document.addEventListener("submit", ev => {
  ev.preventDefault();
  const f = ev.target;
  if ("ask" in f.dataset) ask(f.q.value);
  if ("login" in f.dataset) location.hash = "home";
  if ("edit" in f.dataset) { toast("保存しました（試作では保存しません）"); show("info"); }
});
document.addEventListener("input", ev => {
  const i = ev.target;
  if (i.dataset.range) { S[i.dataset.range] = i.valueAsNumber; i.nextElementSibling.textContent = `${i.valueAsNumber.toFixed(1)} ${i.dataset.unit}`; return; }
  if (!i.closest("[data-reg]")) return;
  if (i.type === "checkbox") S.f[i.name] = i.checked;
  if (i.type !== "checkbox") S.f[i.name] = i.value;
  if (i.name === "deal") { render(true); app.querySelector('[name="deal"]:checked').focus(); }
});
// ペンの線。家の絵と同じ座標で持つので、絵がずれても線は物の上に残る
let line = null;
function at(svg, ev) { const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); return `${Math.round(q.x)} ${Math.round(q.y)}`; }
document.addEventListener("pointerdown", ev => {
  const svg = ev.target.closest('[data-ink="true"]');
  if (!svg) return;
  svg.setPointerCapture(ev.pointerId);
  if (S.pen === "circle") { S.lines = []; svg.querySelectorAll(".pen, .edge").forEach(p => p.remove()); app.querySelector(".tag")?.remove(); }
  const make = cls => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("class", cls); svg.append(p); return p; };
  line = { svg, d: `M${at(svg, ev)}`, edge: make("edge"), pen: make("pen") };
});
document.addEventListener("pointermove", ev => {
  if (!line) return;
  line.d += `L${at(line.svg, ev)}`;
  line.edge.setAttribute("d", line.d); line.pen.setAttribute("d", line.d);
});
document.addEventListener("pointerup", ev => {
  if (!line) return;
  S.lines.push(line.d);
  const r = line.svg.getBoundingClientRect();
  if (S.pen === "circle") S.place = { x: (ev.clientX - r.left) / r.width * 100, y: (ev.clientY - r.top) / r.height * 100 };
  line = null; render(true);
});
document.getElementById("my").addEventListener("click", ev => {
  if (ev.target.id === "my" || ev.target.closest("button")) ev.currentTarget.close();
  if (ev.target.closest("[data-out]")) location.hash = "login";
});
addEventListener("hashchange", read); addEventListener("popstate", read);
read();
