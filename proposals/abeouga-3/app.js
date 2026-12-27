// 画面プロトタイプ。#案/画面 で開く（例: app.html#3/home）。案を書かなければ案3
const P = [
  { id: 1, name: "緑が見えるデッキの家", city: "〇〇県〇〇市", town: "見本町 1-2", deal: "賃貸", price: 128000, layout: "3LDK", area: 98.5, on: true, photo: "img/house.jpg" },
  { id: 2, name: "見本町の平屋", city: "〇〇県〇〇市", town: "見本町 4-8", deal: "売却", price: 24800000, layout: "2LDK", area: 72.3, on: true },
  { id: 3, name: "川沿いの二階建て", city: "〇〇県〇〇市", town: "川端 210", deal: "賃貸", price: 96000, layout: "4DK", area: 88.1, on: true },
  { id: 4, name: "駅前通りの角部屋", city: "〇〇県〇〇市", town: "駅前 3-15", deal: "賃貸", price: null, layout: "1LDK", area: 41.7, on: false },
];
const ANSWERS = {
  "窓の大きさは？": [["デッキへ出る窓は、幅が約 2.94 m（±0.18 m）です。", "測った値（幅）", "窓 3"], ["高さは、下のほうがソファに隠れていて、測れていません。", "画面を見て答えた"]],
  "ドアの幅は？": [["玄関のドアは、幅が約 0.86 m（±0.04 m）です。", "測った値（幅）", "ドア 1"]],
  "窓の下に家具を置ける？": [["デッキへ出る窓は、床の近くまで開く窓です。前に家具を置くと、デッキへ出にくくなります。", "画面を見て答えた", "窓 3"]],
};
const CHATS = [
  { id: 1, p: 1, q: "窓の大きさは？", t: "2026/12/25 15:12", a: ANSWERS["窓の大きさは？"] },
  { id: 2, p: 1, q: "冷蔵庫は台所のどこに置ける？", t: "2026/12/24 20:40", a: [["台所の左の壁ぎわに、いまも冷蔵庫が置いてあります。", "画面を見て答えた"]] },
  { id: 3, p: 1, q: "洗濯機の幅は 60 cm でも入る？", t: "2026/12/24 20:21", a: [["洗面の、洗濯機を置く所の幅は、まだ測れていません。", "部屋の地図"]] },
  { id: 4, p: 2, q: "玄関のドアの幅は？", t: "2026/12/22 11:05", a: [["玄関のドアは、幅が約 0.80 m です。", "測った値（幅）", "ドア 1"]] },
];
const MEMOS = [
  { id: 1, p: 1, name: "窓のメモ", t: "2026/12/25 15:20" },
  { id: 2, p: 1, name: "冷蔵庫のメモ", t: "2026/12/24 20:48" },
  { id: 3, p: 1, name: "玄関のドアのメモ", t: "2026/12/24 20:30" },
];
const DOCS = ["設備の一覧", "ごみの出し方", "エアコンの説明書", "入居のときの決まり"];
const SETTINGS = ["歩ける範囲", "部屋", "間取り図", "資料", "防犯"];
const STEPS = ["物件の情報", "価格と公開", "スキャン", "確認"];

const S = { look: "1", screen: "home", p: 1, chat: 1, memo: 1, rec: "chat", filter: "all", detail: false, step: 0, floor: 0, tool: "walk", panel: true, map: true, eye: 1.5, eyeOpen: false, log: [], lines: [],
  f: { name: "", address: "", layout: "", area: "", deal: "賃貸", price: "", on: "公開", from: "2026-12-26T10:00", scan: false } };

const app = document.getElementById("app");
const small = () => matchMedia("(max-width:760px)").matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const yen = p => p.price == null ? "価格未定" : `${p.price.toLocaleString("ja-JP")} 円`;
const cost = p => `<span class="deal">${p.deal}${p.deal === "賃貸" && p.price != null ? " 月" : ""}</span> <b>${yen(p)}</b>`;
const prop = id => P.find(p => p.id === id);
const cur = on => on ? ' aria-current="true"' : "";
const go = (screen, set = "") => `data-go="${screen}" data-set="${set}"`;
const byProp = (rows, draw) => P.filter(p => rows.some(r => r.p === p.id)).map(p => draw(p, rows.filter(r => r.p === p.id))).join("");

/* ---- 地図。部屋の形は家の座標（メートル）で描く ---- */
const A = 6.3 * Math.PI / 180, co = Math.cos(A), si = Math.sin(A);
const H = (u, v) => { const x = u - 6.5, z = v - 2.6; return [x * co + z * si, -x * si + z * co]; };
const ROOMS = [[0, "LDK", 2, .5, 5.65, 5.6], [0, "台所", 2, 5.6, 5.65, 8.7], [0, "玄関", 5.65, 1.3, 8.35, 3.15], [0, "洗面", 5.65, 6.9, 8.35, 8.7], [1, "洋室1", 1.95, 3.2, 4.9, 5], [1, "洋室2", 5.15, 5, 8.4, 8.7]];
const map = () => `<svg class="map" viewBox="-6 -2.5 9.4 10" role="img" aria-label="${S.floor + 1} 階の地図"><image href="img/map${S.floor + 1}.png" x="-8.5" y="-2.5" width="12" height="10"/>
${ROOMS.filter(r => r[0] === S.floor).map(([, n, l, t, r, b]) => `<polygon class="${n === "LDK" ? "here" : ""}" points="${[H(l, t), H(r, t), H(r, b), H(l, b)].map(q => q.join()).join(" ")}"/><text x="${H((l + r) / 2, 0)[0] + (t + b) / 2 * si}" y="${H((l + r) / 2, (t + b) / 2)[1] + (n === "LDK" ? -.9 : .15)}">${n}</text>`).join("")}
${S.floor === 0 ? '<g transform="translate(-1.714 2.704) rotate(-59)"><path class="me" d="M0-.42.32.3 0 .13-.32.3Z"/></g>' : ""}</svg>`;
const floors = () => `<div class="floors">${["1 階", "2 階"].map((n, i) => `<button data-set="floor=${i}" aria-pressed="${S.floor === i}">${n}</button>`).join("")}</div>`;

/* ---- 答え。根拠は札にせず、文の下に書く ---- */
const answer = (a, where) => a.map(([text, basis, obj]) => `<p class="ans">${esc(text)}</p><p class="basis">根拠：${basis}${obj ? `<button class="lnk" ${where === "view" ? "data-flash" : go("view")}>${obj}${where === "view" ? " の場所へ移る" : " を 3D で見る"}</button>` : ""}</p>`).join("");
const NOTE = '<p class="note">AI が答えます。答えが間違っていることもあります。</p>';
const askForm = send => `<form class="ask" data-ask><input name="q" aria-label="この家についての質問" placeholder="${S.lines.length ? "囲んだ所について質問する" : "この家について質問する"}" autocomplete="off"><button class="go">${send}</button></form>`;
const examples = () => `<div class="ex">${Object.keys(ANSWERS).filter(q => !S.log.some(e => e.q === q)).map(q => `<button class="lnk" data-q="${q}">${q}</button>`).join("")}</div>`;
const tools = () => `<div class="tools" role="toolbar" aria-label="道具">${[["walk", "歩く"], ["circle", "囲んで聞く"], ["memo", "メモを書く"]].map(([k, n]) => `<button data-tool="${k}" aria-pressed="${S.tool === k}">${n}</button>`).join("")}</div>`;
const scene = () => `<div class="scene"><picture><source media="(max-width:760px)" srcset="img/scene-sp.jpg"><img src="img/scene-pc.jpg" alt="LDK。デッキへ出る窓とソファが見える"></picture>
<svg class="ink" data-ink="${S.tool !== "walk"}">${S.lines.map(d => `<path d="${d}"/>`).join("")}</svg>
${S.tool === "walk" ? '<div class="stick" aria-hidden="true"><i></i></div>' : `<p class="hint">${S.tool === "circle" ? "聞きたい物を、ペンで囲んでください" : "残したいことを、画面に書いてください"}<button class="lnk" data-tool="walk">${S.tool === "circle" ? "囲み終える" : "メモを残す"}</button></p>`}</div>`;
const mapbox = () => `<aside class="mapbox${S.look === "2" ? "" : " only-sp"}" data-open="${S.map}"><button class="fold" data-set="map=${!S.map}" aria-expanded="${S.map}">${S.map ? "地図を閉じる" : "地図"}</button>${S.map ? map() + floors() : ""}</aside>`;
const eye = () => `<div class="eye"><button class="first" data-first>最初の場所へ戻る</button><button data-set="eyeOpen=${!S.eyeOpen}" aria-expanded="${S.eyeOpen}">目の高さ ${S.eye.toFixed(1)} m</button>${S.eyeOpen ? `<input type="range" min=".5" max="1.8" step=".1" value="${S.eye}" aria-label="目の高さ" data-eye>` : ""}</div>`;

/* ---- 物件の登録 ---- */
const field = (n, label, attr = "") => `<label class="fld"><span>${label}</span><input name="${n}" value="${esc(S.f[n])}" ${attr}></label>`;
const choice = (n, label, list) => `<fieldset class="fld"><legend>${label}</legend><div class="radios">${list.map(v => `<label><input type="radio" name="${n}" value="${v}" ${S.f[n] === v ? "checked" : ""}>${v}</label>`).join("")}</div></fieldset>`;
const PARTS = [
  () => field("name", "物件名") + field("address", "住所") + `<div class="two">${field("layout", "間取り", 'placeholder="2LDK"')}${field("area", "広さ（㎡）", 'placeholder="64.8" inputmode="decimal"')}</div>`,
  () => choice("deal", "賃貸か売却か", ["賃貸", "売却"]) + field("price", S.f.deal === "賃貸" ? "価格（1 か月、円）" : "価格（円）", 'placeholder="未定" inputmode="numeric"') + choice("on", "公開", ["公開", "非公開"]) + field("from", "掲載開始日時", 'type="datetime-local"'),
  () => `<label class="scan"><input type="checkbox" name="scan" ${S.f.scan ? "checked" : ""}><img src="img/scene-pc.jpg" alt=""><span>house_1223<small>room_3000k_cropped_v2.sog</small></span></label>`,
  () => `<dl class="spec">${[["物件名", S.f.name], ["住所", S.f.address], ["間取り", S.f.layout], ["広さ", S.f.area && S.f.area + " ㎡"], ["価格", `${S.f.deal} ${S.f.price ? Number(S.f.price).toLocaleString("ja-JP") + " 円" : "未定"}`], ["公開", S.f.on], ["スキャン", S.f.scan ? "house_1223" : ""]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || "まだ入れていません")}</dd></div>`).join("")}</dl>`,
];
const login = () => `<main class="login"><form data-login><p class="logo">sumika</p><h1>ログイン</h1><label class="fld"><span>メールアドレス</span><input type="text" autocomplete="off"></label><label class="fld"><span>パスワード</span><input type="password" autocomplete="off"></label><button class="go">ログイン</button><p class="more"><button type="button" class="lnk">アカウントを作る</button><button type="button" class="lnk">パスワードを忘れた</button></p></form></main>`;

/* ======== 案1　今の茶色と構成のまま整える ======== */
const NAV1 = [["home", "物件一覧", "物件"], ["chats", "AIチャット履歴", "質問"], ["memos", "メモの一覧", "メモ"], ["manage", "物件の管理", "管理"]];
const on1 = k => S.screen === k || k === "manage" && ["docs", "new"].includes(S.screen);
const frame1 = body => `<header class="top"><button class="logo" ${go("home")}>sumika</button><button class="lnk" data-my>マイページ</button></header>
<div class="body"><nav class="menu" aria-label="メニュー">${NAV1.map(([k, n, s]) => `<button ${go(k, "detail=false")}${cur(on1(k))}><span class="l">${n}</span><span class="s">${s}</span></button>`).join("")}</nav><main>${body}</main></div>`;
const tabs = () => `<nav class="tabs" aria-label="物件の設定">${SETTINGS.map(n => `<button ${n === "資料" ? go("docs") : 'data-none="この設定の画面"'}${cur(n === "資料")}>${n}</button>`).join("")}</nav>`;
const docs = () => `<ul class="lines">${DOCS.map(d => `<li><button data-none="資料の中身">${d}</button></li>`).join("")}</ul>`;
const talk = c => `<p class="q">${c.q}</p>${answer(c.a)}`;

const pages1 = frame => ({
  home: () => frame(`<h1>物件一覧</h1><ul class="homes">${P.filter(p => p.on).map(p => `<li><button ${go("view")}><span class="nm"><strong>${p.name}</strong><small>${p.city}${p.town}</small></span><span class="pr">${cost(p)}</span><span class="sz">${p.layout}　${p.area} ㎡</span>${p.photo ? `<img src="${p.photo}" alt="">` : ""}</button></li>`).join("")}</ul>`),
  chats: () => { const c = CHATS.find(c => c.id === S.chat);
    return frame(`<div class="split" data-detail="${S.detail}"><section class="idx"><h1>AIチャット履歴</h1>${byProp(CHATS, (p, rows) => `<h2>${p.name}</h2><ul class="lines">${rows.map(r => `<li><button data-set="chat=${r.id};detail=true"${cur(r.id === c.id)}>${r.q}<small>${r.t}</small></button></li>`).join("")}</ul>`)}</section>
<section class="det"><button class="lnk back" data-set="detail=false">AIチャット履歴へ戻る</button><div class="hd"><div><h2>${prop(c.p).name}</h2><small>${c.t}</small></div><button class="go" ${go("view")}>内見する</button></div>${talk(c)}<p class="after"><button class="lnk" ${go("view")}>質問した場所を 3D で見る</button></p></section></div>`); },
  memos: () => frame(`<h1>メモの一覧</h1>${byProp(MEMOS, (p, rows) => `<h2>${p.name}</h2><ul class="shots">${rows.map(m => `<li><button ${go("view")} title="書いた場所を 3D で見る"><img src="img/memo${m.id}.jpg" alt=""><span>${m.name}</span><small>${m.t}</small></button></li>`).join("")}</ul>`)}<p class="note">絵を押すと、書いた場所を 3D で開きます。</p>`),
  manage: () => frame(`<div class="hd"><h1>物件の管理</h1><button class="go" ${go("new", "step=0")}>物件を登録する</button></div><table class="tbl"><thead><tr><th>物件<th>価格<th>間取り・広さ<th>掲載<th>設定</thead><tbody>${P.map(p => `<tr><td><button class="lnk nmb" ${go("view")}>${p.name}</button><small>${p.city}${p.town}</small><td class="num"><span>${p.deal}</span> <span>${p.deal === "賃貸" && p.price ? "月 " : ""}${yen(p)}</span><td class="num"><span>${p.layout}</span> <span>${p.area} ㎡</span><td>${p.on ? "掲載中" : "<b>非公開</b>"}<td class="set">${SETTINGS.map(n => `<button class="lnk" ${n === "資料" ? go("docs", "p=" + p.id) : 'data-none="この設定の画面"'}>${n}</button>`).join("")}`).join("")}</tbody></table>`),
  docs: () => frame(`<button class="lnk crumb" ${go("manage")}>物件の管理へ戻る</button><div class="hd"><h1>${prop(S.p).name}</h1><button class="go" data-none="資料を書く画面">資料を書く</button></div>${tabs()}${docs()}`),
  new: () => frame(`<form class="reg" data-reg><h1>物件を登録する</h1><ol class="steps">${STEPS.map((n, i) => `<li${cur(i === S.step)} class="${i < S.step ? "done" : ""}">${i + 1}. ${n}</li>`).join("")}</ol>${PARTS[S.step]()}<div class="end"><button class="go" type="button" data-step="1">${S.step === 3 ? "登録する" : "次へ"}</button>${S.step ? '<button type="button" class="lnk" data-step="-1">戻る</button>' : `<button type="button" class="lnk" ${go("manage")}>やめる</button>`}</div></form>`),
  login,
  view: () => `<div class="view"><header class="bar"><button class="lnk" ${go("home")}>一覧へ戻る</button><h1>${P[0].name}</h1>${tools()}${eye()}</header>${scene()}${mapbox()}
<aside class="side" data-open="${S.panel}"><button class="fold" data-set="panel=${!S.panel}" aria-expanded="${S.panel}">${S.panel ? "たたむ" : "地図と質問を開く"}</button><div class="mp">${map()}${floors()}</div><div class="log" data-log>${S.log.map(e => `<p class="q">${esc(e.q)}</p>${answer(e.a, "view")}`).join("")}${examples()}</div><div class="foot">${askForm("送信")}${NOTE}</div></aside></div>`,
});
const T1 = pages1(frame1);

/* ======== 案2　街区の表示板 ======== */
const plate = p => `<p class="plate"><small>${p.city}</small><b>${p.town}</b></p>`;
const NAV2 = [["home", "物件"], ["records", "質問とメモ"], ["manage", "管理"]];
const on2 = k => S.screen === k || k === "records" && ["chats", "memos"].includes(S.screen) || k === "manage" && ["docs", "new"].includes(S.screen);
const frame2 = body => `<header class="top"><button class="logo" ${go("home", "detail=false")}>sumika</button><nav class="menu" aria-label="メニュー">${NAV2.map(([k, n]) => `<button ${k === "records" ? go("chats", "detail=false;filter=all") : go(k, "detail=false")}${cur(on2(k))}>${n}</button>`).join("")}</nav><button class="my" data-my>マイページ</button></header><main>${body}</main>`;
const pair = (list, det) => `<div class="split" data-detail="${S.detail}"><section class="idx">${list}</section><section class="det"><button class="lnk back" data-set="detail=false">戻る</button>${det}</section></div>`;
const facts = p => `<dl class="facts"><div><dt>間取り</dt><dd>${p.layout}</dd></div><div><dt>広さ</dt><dd>${p.area}<small> ㎡</small></dd></div><div class="w"><dt>${p.deal}</dt><dd>${p.price == null ? "価格未定" : `${p.deal === "賃貸" ? "<small>月 </small>" : ""}${p.price.toLocaleString("ja-JP")}<small> 円</small>`}</dd></div></dl>`;
const item = r => r.q ? `<button data-set="rec=chat;chat=${r.id};detail=true"${cur(S.rec === "chat" && S.chat === r.id)}><span class="kind">質問</span><span>${r.q}<small>${r.t}</small></span></button>` : `<button data-set="rec=memo;memo=${r.id};detail=true"${cur(S.rec === "memo" && S.memo === r.id)}><span class="kind">メモ</span><span>${r.name}<small>${r.t}</small></span><img src="img/memo${r.id}.jpg" alt=""></button>`;
const records = () => {
  const rows = [...(S.filter === "memo" ? [] : CHATS), ...(S.filter === "chat" ? [] : MEMOS)].sort((a, b) => a.t < b.t ? 1 : -1);
  const c = CHATS.find(c => c.id === S.chat), m = MEMOS.find(m => m.id === S.memo), one = S.rec === "chat" ? c : m;
  return frame2(pair(`<h1>質問とメモ</h1><div class="filter">${[["all", "すべて"], ["chat", "質問"], ["memo", "メモ"]].map(([k, n]) => `<button data-set="filter=${k}" aria-pressed="${S.filter === k}">${n}</button>`).join("")}</div>${byProp(rows, (p, list) => `<h2>${p.name}</h2><ul class="lines">${list.map(r => `<li>${item(r)}</li>`).join("")}</ul>`)}`,
    `${plate(prop(one.p))}<h2 class="big">${prop(one.p).name}</h2><p class="when">${one.t} の${S.rec === "chat" ? "質問" : "メモ"}</p>${S.rec === "chat" ? talk(c) : `<img class="full" src="img/memo${m.id}.jpg" alt="${m.name}">`}<button class="go" ${go("view")}>${S.rec === "chat" ? "質問した" : "書いた"}場所を歩く</button>`));
};
const mlist = () => `<div class="hd"><h1>管理</h1></div><button class="go wide" ${go("new")}>物件を登録する</button><ul class="lines">${P.map(p => `<li><button data-go="${S.screen === "docs" ? "docs" : "manage"}" data-set="p=${p.id};detail=true"${cur(S.p === p.id)}><span>${p.name}<small>${p.deal} ${yen(p)}</small></span>${p.on ? "" : '<span class="hid">非公開</span>'}</button></li>`).join("")}</ul>`;
const SAY = { "歩ける範囲": "内見で入れる所を決める", "部屋": "地図に出す部屋の名前と形", "間取り図": "地図に重ねる図面", "資料": "質問の答えに使う文書", "防犯": "窓とドアの高さを測った結果" };
const T2 = {
  home: () => { const shown = P.filter(p => p.on), p = shown.find(p => p.id === S.p) ?? shown[0], ms = MEMOS.filter(m => m.p === p.id), cs = CHATS.filter(c => c.p === p.id);
    return frame2(pair(`<h1 class="sr">物件一覧</h1>${["賃貸", "売却"].map(d => `<h2>${d}</h2><ul class="lines">${shown.filter(x => x.deal === d).map(x => `<li><button data-set="p=${x.id};detail=true"${cur(x.id === p.id)}>${x.photo ? `<img class="ph" src="${x.photo}" alt="">` : ""}<span>${x.name}<small>${x.layout}　${x.area} ㎡</small></span><b class="num">${d === "賃貸" ? "月 " : ""}${yen(x)}</b></button></li>`).join("")}</ul>`).join("")}`,
      `<div class="ov"><div>${plate(p)}<h2 class="big">${p.name}</h2>${facts(p)}<button class="go" ${go("view")}>中を歩く</button></div>${p.photo ? `<img src="${p.photo}" alt="${p.name}の外観">` : ""}</div>
${cs.length + ms.length ? `<h3>この物件に残した質問とメモ</h3><div class="mine"><ul class="lines">${cs.map(c => `<li><button ${go("chats", `rec=chat;chat=${c.id};detail=true;filter=all`)}>${c.q}</button></li>`).join("")}</ul>${ms.length ? `<ul class="thumbs">${ms.map(m => `<li><button ${go("memos", `rec=memo;memo=${m.id};detail=true;filter=all`)}><img src="img/memo${m.id}.jpg" alt="${m.name}"></button></li>`).join("")}</ul>` : ""}</div>` : ""}`)); },
  chats: records, memos: records,
  manage: () => { const p = prop(S.p); return frame2(pair(mlist(), `${plate(p)}<div class="hd"><h2 class="big">${p.name}</h2><button class="go" ${go("view")}>中を歩く</button></div>${facts(p)}<h3>設定</h3><ul class="lines sets">${SETTINGS.map(n => `<li><button ${n === "資料" ? go("docs", "detail=true") : 'data-none="この設定の画面"'}><b>${n}</b><span>${SAY[n]}</span></button></li>`).join("")}</ul>`)); },
  docs: () => { const p = prop(S.p); return frame2(pair(mlist(), `${plate(p)}<h2 class="big">${p.name}</h2>${tabs()}<div class="hd"><h3>資料</h3><button class="go" data-none="資料を書く画面">資料を書く</button></div>${docs()}`)); },
  new: () => frame2(`<form class="reg" data-reg><h1>物件を登録する</h1>${STEPS.slice(0, 3).map((n, i) => `<section><h2>${n}</h2><div>${PARTS[i]()}</div></section>`).join("")}<div class="end"><button class="go" type="button" data-none="確かめる画面">確かめて登録する</button><button type="button" class="lnk" ${go("manage")}>やめる</button></div></form>`),
  login,
  view: () => { const e = S.log.at(-1);
    return `<div class="view">${scene()}<header class="bar"><button class="lnk" ${go("home")}>一覧へ戻る</button>${plate(P[0])}<h1>${P[0].name}</h1></header>
${mapbox()}
<div class="dock">${e && S.panel && S.tool === "walk" ? `<div class="say"><button class="fold" data-set="panel=false">閉じる</button><div class="log" data-log>${S.log.map(e => `<p class="q">${esc(e.q)}</p>${answer(e.a, "view")}`).join("")}${examples()}</div></div>` : ""}<div class="row">${tools()}${askForm("聞く")}${eye()}</div>${e ? (S.panel ? NOTE : '<p class="note"><button class="lnk" data-set="panel=true">これまでの質問と答えを開く</button></p>') : `<div class="note">${examples()}</div>`}</div></div>`; },
};

/* ======== 案3　案2 のヘッダーに、案1 の中身を入れる ======== */
const frame3 = body => `<header class="top"><button class="logo" ${go("home", "detail=false")}>sumika</button><nav class="menu" aria-label="メニュー">${NAV1.map(([k, n, s]) => `<button ${go(k, "detail=false")}${cur(on1(k))}><span class="l">${n}</span><span class="s">${s}</span></button>`).join("")}</nav><button class="my" data-my>マイページ</button></header><main><div class="sheet">${body}</div></main>`;
const T3 = pages1(frame3);

const LOOKS = { 1: T1, 2: T2, 3: T3 };

function render(keep) {
  const y = keep ? scrollY : 0, focus = keep && document.activeElement?.dataset?.set;
  document.body.className = `look${S.look} s-${S.screen}`;
  app.innerHTML = LOOKS[S.look][S.screen]();
  scrollTo(0, y);
  if (focus) [...app.querySelectorAll("[data-set]")].find(b => b.dataset.set === focus)?.focus();
  const log = app.querySelector("[data-log]"); if (log) log.scrollTop = [...log.querySelectorAll(".q")].at(-1)?.offsetTop - log.offsetTop - 12 || 0;
}
function set(text) {
  for (const s of text.split(";").filter(Boolean)) { const [k, v] = s.split("="); S[k] = v === "true" ? true : v === "false" ? false : v !== "" && !isNaN(v) ? Number(v) : v; }
}
const tell = () => parent !== window && parent.postMessage({ sumika: S.screen, look: S.look }, "*");
function read() {
  const [look, screen] = location.hash.slice(1).split("/");
  const next = T1[screen] ? screen : "home";
  if (look !== S.look || next !== S.screen) start(next);
  S.look = "3"; if (LOOKS[look]) S.look = look;
  S.screen = next; render(); tell();
}
/** 外から画面を選んだときの、最初の状態。元の画面の写真とそろえる */
function start(screen) {
  Object.assign(S, { tool: "walk", lines: [], step: 0, filter: "all", detail: screen === "chats" || screen === "docs" });
  if (screen === "chats") S.rec = "chat";
  if (screen === "memos") Object.assign(S, { rec: "memo", filter: "memo" });
  if (screen === "view") Object.assign(S, { panel: true, map: !small(), log: [{ q: "窓の大きさは？", a: ANSWERS["窓の大きさは？"] }] });
}
function ask(q) {
  q = q.trim(); if (!q) return;
  S.log.push({ q, a: ANSWERS[q] ?? [["これは試作なので、例に出ている質問にだけ答えます。", "試作の返事"]] });
  S.panel = true; S.lines = []; S.tool = "walk"; render(true);
}
function toast(text) { const t = document.getElementById("toast"); t.textContent = text; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2400); }

document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.none) return toast(`${d.none}は、この試作にはありません`);
  if ("my" in d) return document.getElementById("my").showModal();
  if ("first" in d) return toast("最初の場所へ戻ります（試作では動きません）");
  if ("flash" in d) return toast("その物が見える所へ移ります（試作では動きません）");
  if (d.q) return ask(d.q);
  if (d.tool) { if (d.tool === "walk" && S.tool === "memo") { S.lines = []; toast("メモを残しました（試作では保存しません）"); } else if (d.tool !== "walk") S.lines = []; S.tool = d.tool; return render(true); }
  if (d.step) { if (S.step === 3 && d.step === "1") { S.step = 0; toast("登録しました（試作では保存しません）"); location.hash = `${S.look}/manage`; return; } S.step += Number(d.step); return render(); }
  if (d.go) {
    const next = d.go;
    if (next !== S.screen) { start(next); if (small() && next !== "chats") S.detail = false; }
    if (d.set) set(d.set);
    S.screen = next; history.pushState(null, "", `#${S.look}/${next}`); render(); tell(); return;
  }
  if (d.set) { set(d.set); render(!small() || !d.set.includes("detail")); }
});
document.addEventListener("submit", ev => { ev.preventDefault(); const f = ev.target; if ("ask" in f.dataset) ask(f.q.value); if ("login" in f.dataset) location.hash = `${S.look}/home`; });
document.addEventListener("input", ev => {
  const i = ev.target;
  if ("eye" in i.dataset) { S.eye = i.valueAsNumber; i.previousElementSibling.textContent = `目の高さ ${S.eye.toFixed(1)} m`; return; }
  if (!i.closest("[data-reg]")) return;
  S.f[i.name] = i.type === "checkbox" ? i.checked : i.value;
  if (i.name === "deal") { render(true); app.querySelector('[name="deal"]:checked').focus(); }
});
// ペンの線
let line = null;
document.addEventListener("pointerdown", ev => { const s = ev.target.closest('[data-ink="true"]'); if (!s) return; const r = s.getBoundingClientRect(); s.setPointerCapture(ev.pointerId); line = { s, r, d: `M${ev.clientX - r.left} ${ev.clientY - r.top}`, p: document.createElementNS("http://www.w3.org/2000/svg", "path") }; s.append(line.p); });
document.addEventListener("pointermove", ev => { if (!line) return; line.d += `L${ev.clientX - line.r.left} ${ev.clientY - line.r.top}`; line.p.setAttribute("d", line.d); });
document.addEventListener("pointerup", () => { if (line) S.lines.push(line.d); line = null; });
document.getElementById("my").addEventListener("click", ev => { if (ev.target.id === "my" || ev.target.closest("button")) ev.currentTarget.close(); if (ev.target.closest("[data-out]")) location.hash = `${S.look}/login`; });
addEventListener("hashchange", read); addEventListener("popstate", read);
S.screen = ""; read();
