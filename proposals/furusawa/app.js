// 画面プロトタイプ。#案/画面 で開く（例: app.html#1/home）
const P = [
  { id: 1, name: "緑が見えるデッキの家", city: "〇〇県〇〇市", town: "見本町 1-2", deal: "賃貸", price: 128000, layout: "3LDK", area: 98.5, on: true, photos: ["img/house.jpg", "img/scene-pc.jpg", "img/kitchen.jpg"], edited: "2026/12/26 14:30", made: "2026/12/20 10:00" },
  { id: 2, name: "見本町の平屋", city: "〇〇県〇〇市", town: "見本町 4-8", deal: "売却", price: 24800000, layout: "2LDK", area: 72.3, on: true, photos: [], edited: "-", made: "-" },
  { id: 3, name: "川沿いの二階建て", city: "〇〇県〇〇市", town: "川端 210", deal: "賃貸", price: 96000, layout: "4DK", area: 88.1, on: true, photos: [], edited: "-", made: "-" },
  { id: 4, name: "駅前通りの角部屋", city: "〇〇県〇〇市", town: "駅前 3-15", deal: "賃貸", price: null, layout: "1LDK", area: 41.7, on: false, photos: [], edited: "-", made: "-" },
];
const CATS = ["庭付き", "駐車場 2 台", "平屋", "リフォーム済み", "駅近"];
P.forEach((p, i) => p.cats = [["庭付き", "駐車場 2 台"], ["平屋"], [], []][i]);
const cats = p => p.cats.length ? `<small class="cats"><span class="sr">カテゴリー：</span>${p.cats.map(esc).join("、")}</small>` : "";
// 物件 1 だけに入っている、詳しい情報
const MAIN = [["見本町駅から", "徒歩 12 分"], ["築年数", "12 年"], ["向き", "南"]];
const INFO = [
  ["費用", [["管理費・共益費", "なし"], ["敷金", "2 か月"], ["礼金", "1 か月"], ["保証会社", "利用が必要"], ["火災保険", "2 年 18,000 円"], ["更新料", "なし"]]],
  ["契約", [["入居", "相談"], ["契約の種類", "普通借家 2 年"], ["条件", "ペット相談、子どもと入居できる"], ["取引態様", "仲介"]]],
  ["交通と建物", [["交通", "見本線 見本町駅 徒歩 12 分<br>市電 川端駅 徒歩 18 分"], ["種別", "一戸建て"], ["構造", "木造"], ["建物の階数", "2 階建て"], ["築年月", "2014 年 3 月（築 12 年）"], ["向き", "南"], ["駐車場", "2 台 無料"]]],
  ["設備", [["バス・トイレ", "バス・トイレ別、追いだき、温水洗浄便座、室内の洗濯機置き場"], ["キッチン", "システムキッチン、カウンターキッチン、IH コンロ、食器洗い乾燥機"], ["セキュリティ", "モニター付きインターホン"], ["収納", "シューズボックス"], ["冷暖房", "エアコン"], ["通信", "インターネット対応"], ["共用施設", "駐輪場"]]],
];
// 編集で選べるもの。* が付いているものは、選んである
const COND = "*ペット相談 二人入居できる *子どもと入居できる ルームシェアできる 楽器相談 事務所として使える 保証人なしで契約できる 女性限定".split(" ");
const EQUIP = [["バス・トイレ", "*バス・トイレ別/*追いだき/浴室乾燥機/*温水洗浄便座/独立洗面台/*室内の洗濯機置き場"], ["キッチン", "*システムキッチン/*カウンターキッチン/ガスコンロ/*IH コンロ/コンロ 2 口以上/*食器洗い乾燥機/浄水器"], ["セキュリティ", "オートロック/*モニター付きインターホン/防犯カメラ/ディンプルキー/電子錠/管理人"], ["収納", "ウォークインクローゼット/クローゼット/押し入れ/*シューズボックス/納戸/床下収納"], ["冷暖房", "*エアコン/床暖房/ガス暖房/24 時間換気/複層ガラス"], ["通信", "*インターネット対応/インターネット無料/Wi-Fi/ケーブルテレビ/BS アンテナ/CS アンテナ"], ["共用施設", "エレベーター/宅配ボックス/*駐輪場/バイク置き場/24 時間ごみ出しできる/ラウンジ"]];
const ANSWERS = {
  "窓の大きさは？": [["デッキへ出る窓は、幅が約 2.94 m（±0.18 m）です。", "測った値（幅）", "窓 3"], ["高さは、下のほうがソファに隠れていて、測れていません。", "画面を見て答えた"]],
  "窓の下に家具を置ける？": [["デッキへ出る窓は、床の近くまで開く窓です。前に家具を置くと、デッキへ出にくくなります。", "画面を見て答えた", "窓 3"]],
  "ドアの幅は？": [["玄関のドアは、幅が約 0.86 m（±0.04 m）です。", "測った値（幅）", "ドア 1"]],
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
const SETTINGS = [["info", "物件情報"], ["", "部屋"], ["", "間取り図"], ["docs", "資料"], ["", "防犯"]];
const STEPS = ["物件の情報", "価格と公開", "スキャン", "確認"];

const S = { look: "1", screen: "", p: 1, chat: 1, memo: 1, rec: "chat", filter: "all", detail: false, step: 0, floor: 0, pen: "circle", panel: true, map: true, eye: 1.5, sense: 1, quality: "中", set: false, log: [], lines: [], place: null, quote: "", from: "home",
  f: { name: "", address: "", layout: "", area: "", deal: "", price: "", on: "公開", from: "2026-12-27T10:00", scan: false } };

const app = document.getElementById("app"), ask1 = document.getElementById("sure");
const small = () => matchMedia("(max-width:760px)").matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const yen = p => p.price == null ? "-" : `${p.deal === "賃貸" ? "月 " : ""}${p.price.toLocaleString("ja-JP")} 円`;
const prop = id => P.find(p => p.id === id);
const cur = on => on ? ' aria-current="true"' : "";
const go = (screen, set = "") => `data-go="${screen}" data-set="${set}"`;
const none = what => `data-none="${what}"`;
const byProp = (rows, draw) => P.filter(p => rows.some(r => r.p === p.id)).map(p => draw(p, rows.filter(r => r.p === p.id))).join("");
const COMPANY = ["manage", "info", "edit", "docs", "new"];

/* ---- 地図。部屋の形は家の座標（メートル）で描く ---- */
const A = 6.3 * Math.PI / 180, co = Math.cos(A), si = Math.sin(A);
const H = (u, v) => { const x = u - 6.5, z = v - 2.6; return [x * co + z * si, -x * si + z * co]; };
const ROOMS = [[0, "LDK", 2, .5, 5.65, 5.6], [0, "台所", 2, 5.6, 5.65, 8.7], [0, "玄関", 5.65, 1.3, 8.35, 3.15], [0, "洗面", 5.65, 6.9, 8.35, 8.7], [1, "洋室1", 1.95, 3.2, 4.9, 5], [1, "洋室2", 5.15, 5, 8.4, 8.7]];
const map = () => `<svg class="map" viewBox="-6 -2.5 9.4 10" role="img" aria-label="${S.floor + 1} 階の地図"><image href="img/map${S.floor + 1}.png" x="-8.5" y="-2.5" width="12" height="10"/>
${ROOMS.filter(r => r[0] === S.floor).map(([, n, l, t, r, b]) => `<polygon class="${n === "LDK" ? "here" : ""}" points="${[H(l, t), H(r, t), H(r, b), H(l, b)].map(q => q.join()).join(" ")}"/><text x="${H((l + r) / 2, 0)[0] + (t + b) / 2 * si}" y="${H((l + r) / 2, (t + b) / 2)[1] + (n === "LDK" ? -.9 : .15)}">${n}</text>`).join("")}
${S.floor === 0 ? '<g transform="translate(-1.714 2.704) rotate(-59)"><path class="me" d="M0-.42.32.3 0 .13-.32.3Z"/></g>' : ""}</svg>`;
const floors = () => `<div class="floors">${["1 階", "2 階"].map((n, i) => `<button data-set="floor=${i}" aria-pressed="${S.floor === i}">${n}</button>`).join("")}</div>`;
const mapbox = () => `<aside class="mapbox${S.look === "1" ? " only-sp" : ""}" data-open="${S.map}"><button class="fold" data-set="map=${!S.map}" aria-expanded="${S.map}">${S.map ? "地図を閉じる" : "地図"}</button>${S.map ? map() + floors() : ""}</aside>`;

/* ---- 物件の情報 ---- */
const spec = rows => `<dl class="spec">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const info = p => p.id !== 1 ? '<p class="empty">詳しい情報は、まだ入っていません。</p>' : `<div class="info">${INFO.map(([t, rows]) => `<section><h3>${t}</h3>${spec(rows)}</section>`).join("")}</div>`;
const photos = (p, add) => p.photos.length || add ? `<div class="photos" data-n="${p.photos.length}">${p.photos.map((s, i) => `<button data-photo="${s}" aria-label="${i + 1} 枚目を大きく見る"><img src="${s}" alt=""></button>`).join("")}${add ? `<button class="lnk add" ${none("画像を選ぶ画面")}>画像を追加</button>` : ""}</div>` : "";
const publish = p => `<span class="pub"><b>${p.on ? "公開中" : "非公開"}</b><button class="lnk" data-pub="${p.id}">${p.on ? "非公開にする" : "公開する"}</button></span>`;
const tabs = key => `<nav class="tabs" aria-label="物件の設定">${SETTINGS.map(([k, n]) => `<button ${k ? go(k, "detail=true") : none(`「${n}」の画面`)}${cur(k === key)}>${n}</button>`).join("")}</nav>`;
const stamp = p => `<p class="stamp"><span>最終変更 ${p.edited}</span><span>登録 ${p.made}</span></p>`;
const infoTab = p => `<div class="act"><button class="sub" ${go("edit", "detail=true")}>編集する</button>${stamp(p)}</div>${info(p)}`;
const docsTab = () => `<div class="act"><button class="go" ${none("フォルダを選ぶ画面")}>フォルダをアップロードする</button><p class="stamp">フォルダやファイルは、画面にドラッグしても入ります。</p></div><ul class="lines docs">${DOCS.map(d => `<li><button ${none("資料の中身")}>${d}</button></li>`).join("")}</ul>`;

/* ---- 入力欄 ---- */
const input = (label, value = "", attr = "") => `<label class="fld"><span>${label}</span><input value="${esc(value)}" ${attr}></label>`;
const select = (label, value, list) => `<label class="fld"><span>${label}</span><select>${["-", ...list].map(v => `<option${v === value ? " selected" : ""}>${v}</option>`).join("")}</select></label>`;
const checks = (label, list) => `<fieldset class="fld"><legend>${label}</legend><div class="checks">${list.map(v => `<label><input type="checkbox"${v[0] === "*" ? " checked" : ""}>${v.replace("*", "")}</label>`).join("")}</div></fieldset>`;
const field = (n, label, attr = "") => input(label, S.f[n], `name="${n}" ${attr}`);
const choice = (n, label, list, value = S.f[n]) => `<fieldset class="fld"><legend>${label}</legend><div class="radios">${list.map(v => `<label><input type="radio" name="${n}" value="${v}" ${value === v ? "checked" : ""}>${v}</label>`).join("")}</div></fieldset>`;
const fee = (label, unit, amount = "") => `<fieldset class="fld"><legend>${label}</legend><div class="fee"><select aria-label="${label}の単位">${["-", "なし", "か月分", "円"].map(v => `<option${v === unit ? " selected" : ""}>${v}</option>`).join("")}</select>${amount ? `<input value="${amount}" aria-label="${label}" inputmode="decimal">` : ""}</div></fieldset>`;
const station = (l = "", n = "", w = "") => `<div class="sta">${input("路線", l)}${input("駅", n)}${input("徒歩（分）", w, 'inputmode="numeric"')}<button type="button" class="lnk" data-unsta>外す</button></div>`;
const editForm = p => { const full = p.id === 1;
  return `<form class="edit" data-edit><div class="act"><button type="button" class="lnk" ${go("info", "detail=true")}>編集をやめる</button>${stamp(p)}</div>${[
    ["基本", input("物件名", p.name) + input("住所", p.city + p.town) + `<div class="two">${input("間取り", p.layout)}${input("広さ（㎡）", p.area)}</div>` + choice("edeal", "賃貸か売却か", ["賃貸", "売却"], p.deal) + input(p.deal === "賃貸" ? "価格（1 か月、円）" : "価格（円）", p.price?.toLocaleString("ja-JP") ?? "", 'placeholder="-"') + `<div class="fld"><span>カテゴリー</span><p class="pick"><span data-cats>${p.cats.map(esc).join("、") || "-"}</span><button type="button" class="sub" data-pick>カテゴリーを選ぶ</button></p></div>`],
    ["交通", `<div data-stas>${full ? station("見本線", "見本町", "12") + station("市電", "川端", "18") : ""}</div><button type="button" class="sub" data-sta>駅を追加</button>`],
    ["費用", `<div class="two">${fee("管理費・共益費（1 か月）", full ? "なし" : "-")}${fee("敷金", full ? "か月分" : "-", full && "2")}${fee("礼金", full ? "か月分" : "-", full && "1")}${fee("保証金", "-")}${fee("更新料", full ? "なし" : "-")}${input("火災保険", full ? "2 年 18,000 円" : "")}${input("保証会社", full ? "利用が必要" : "")}${input("ほかの諸費用", "", 'placeholder="鍵交換 16,500 円"')}</div>`],
    ["建物", `<div class="two">${select("種別", full && "一戸建て", ["マンション", "アパート", "一戸建て"])}${select("構造", full && "木造", ["木造", "軽量鉄骨造", "鉄骨造", "鉄筋コンクリート造（RC）"])}${input("建物の階数", full ? 2 : "")}${input("部屋の階")}${input("築年月", full ? "2014-03" : "", 'type="month"')}${select("向き", full && "南", ["北", "東", "南", "西"])}${input("総戸数")}${input("駐車場", full ? "2 台 無料" : "")}</div>`],
    ["契約", `<div class="two">${select("入居できる時期", full && "相談", ["すぐに入居できる", "相談", "日付を指定"])}${select("取引態様", full && "仲介", ["貸主", "代理", "仲介"])}${select("契約の種類", full && "普通借家", ["普通借家", "定期借家"])}${input("契約の期間", full ? "2 年" : "")}</div>${checks("入居の条件", full ? COND : COND.map(c => c.replace("*", "")))}`],
    ["設備", EQUIP.map(([n, l]) => checks(n, (full ? l : l.replaceAll("*", "")).split("/"))).join("")],
  ].map(([t, body]) => `<section><h3>${t}</h3><div>${body}</div></section>`).join("")}<div class="save"><button class="go">保存する</button></div></form>`; };

/* ---- 物件の登録 ---- */
const PARTS = [
  () => field("name", "物件名") + field("address", "住所") + `<div class="two">${field("layout", "間取り", 'placeholder="2LDK"')}${field("area", "広さ（㎡）", 'placeholder="64.8" inputmode="decimal"')}</div>`,
  () => choice("deal", "賃貸か売却か", ["賃貸", "売却"]) + field("price", S.f.deal === "賃貸" ? "価格（1 か月、円）" : "価格（円）", 'placeholder="-" inputmode="numeric"') + choice("on", "公開", ["公開", "非公開"]) + field("from", "掲載開始日時", 'type="datetime-local"'),
  () => `<label class="scan"><input type="checkbox" name="scan" ${S.f.scan ? "checked" : ""}><img src="img/scene-pc.jpg" alt=""><span>house_1223<small>room_3000k_cropped_v2.sog</small></span></label>`,
  () => spec([["物件名", S.f.name], ["住所", S.f.address], ["間取り", S.f.layout], ["広さ", S.f.area && S.f.area + " ㎡"], ["価格", `${S.f.deal} ${S.f.price ? Number(S.f.price.replaceAll(",", "")).toLocaleString("ja-JP") + " 円" : "-"}`], ["公開", S.f.on], ["スキャン", S.f.scan ? "house_1223" : ""]].map(([k, v]) => [k, esc(v || "-")])),
];
const login = () => `<main class="login"><form data-login><p class="logo">sumika</p><h1>ログイン</h1><label class="fld"><span>メールアドレス</span><input type="text" autocomplete="off"></label><label class="fld"><span>パスワード</span><input type="password" autocomplete="off"></label><button class="go">ログイン</button><p class="more"><button type="button" class="lnk" ${none("アカウントを作る画面")}>アカウントを作る</button><button type="button" class="lnk" ${none("パスワードの画面")}>パスワードを忘れた</button></p></form></main>`;

/* ---- 内見 ---- */
const answer = (a, where) => a.map(([text, basis, obj]) => `<p class="ans">${esc(text)}</p><p class="basis">根拠：${basis}${obj ? `<button class="lnk" ${where === "view" ? "data-flash" : go("view")}>${obj}${where === "view" ? " の場所へ移る" : " を 3D で見る"}</button>` : ""}</p>`).join("");
const talk = c => `<p class="q">${c.q}</p>${answer(c.a)}`;
const NOTE = '<p class="note">AI が答えます。答えが間違っていることもあります。</p>';
const askForm = send => `${S.quote ? `<p class="quote">囲んだ所：${S.quote}<button class="lnk" data-set="quote=">外す</button></p>` : ""}<form class="ask" data-ask><input name="q" aria-label="この家についての質問" placeholder="${S.quote ? "囲んだ所について質問する" : "この家について質問する"}" autocomplete="off"><button class="go">${send}</button></form>`;
const examples = () => `<div class="ex">${Object.keys(ANSWERS).filter(q => !S.log.some(e => e.q === q)).map(q => `<button class="lnk" data-q="${q}">${q}</button>`).join("")}${S.log.length ? "" : `<button class="lnk" ${go("chats", "detail=false")}>過去の会話を見る</button>`}</div>`;
const walking = () => S.screen === "view";
const tools = () => `<div class="tools" role="toolbar" aria-label="道具"><button data-tool="view" aria-pressed="${walking()}">歩く</button><button data-tool="pen" aria-pressed="${!walking()}">囲む・書く</button></div>`;
const hint = () => S.pen === "memo" ? '<p class="hint">残したいことを、画面に書いてください<button class="sub" data-memo="keep">メモを残す</button><button class="lnk" data-memo="drop">やめる</button></p>'
  : `<p class="hint">${S.place ? "囲んだ所を、どうするか選んでください" : "聞きたい物や、残したい所を囲んでください"}<button class="lnk" data-memo="start">囲まずにメモを書く</button></p>`;
const tag = () => S.place && S.pen === "circle" ? `<div class="tag" style="left:${S.place.x}px;top:${S.place.y}px"><p>${S.place.name}<button class="lnk" data-place="drop">消す</button></p><div><button class="go" data-place="ask">AI に質問</button><button class="sub" data-place="memo">メモを残す</button></div></div>` : "";
const scene = () => `<div class="scene"><picture><source media="(max-width:760px)" srcset="img/scene-sp.jpg"><img src="img/scene-pc.jpg" alt="LDK。デッキへ出る窓とソファが見える"></picture>
<svg class="ink" data-ink="${!walking()}">${S.lines.map(d => `<path class="edge" d="${d}"/><path d="${d}"/>`).join("")}</svg>${walking() ? '<div class="stick" aria-hidden="true"><i></i></div>' : tag() + hint()}</div>`;
const range = (k, label, min, max, unit) => `<label><span>${label}</span><input type="range" min="${min}" max="${max}" step=".1" value="${S[k]}" data-range="${k}" data-unit="${unit}"><output>${S[k].toFixed(1)} ${unit}</output></label>`;
const quality = () => `<div class="ql"><span>品質</span>${["低", "中", "高"].map(q => `<button type="button" data-ql="${q}" aria-pressed="${S.quality === q}">${q}</button>`).join("")}</div>`;
const looks = () => walking() ? `<div class="eye"><button data-first>最初の場所へ戻る</button><button data-set="set=${!S.set}" aria-expanded="${S.set}">見え方</button>${S.set ? `<div class="pop">${range("eye", "目の高さ", .5, 1.8, "m")}${range("sense", "視点の感度", .5, 2, "倍")}${quality()}</div>` : ""}</div>` : "";
const back = () => `<button class="lnk" ${go(S.from, S.from === "home" ? "" : "detail=true")}>${S.from === "home" ? "一覧へ戻る" : "物件へ戻る"}</button>`;

/* ======== 案1　今の茶色と構成のまま整える ======== */
const NAV1 = [["home", "物件一覧", "物件"], ["chats", "AIチャット履歴", "質問"], ["memos", "メモの一覧", "メモ"], ["manage", "物件の管理", "管理"]];
const on1 = k => S.screen === k || k === "home" && S.screen === "detail" || k === "manage" && COMPANY.includes(S.screen);
const frame1 = body => `<header class="top"><button class="logo" ${go("home")}>sumika</button><button class="lnk" data-my>マイページ</button></header>
<div class="body"><nav class="menu" aria-label="メニュー">${NAV1.map(([k, n, s]) => `<button ${go(k, "detail=false")}${cur(on1(k))}><span class="l">${n}</span><span class="s">${s}</span></button>`).join("")}</nav><main>${body}</main></div>`;
const cost = p => `<span class="deal">${p.deal}</span> <b>${yen(p)}</b>`;
const head1 = (p, company) => `<button class="lnk crumb" ${go(company ? "manage" : "home")}>${company ? "物件の管理へ戻る" : "物件一覧へ戻る"}</button>
<div class="hd"><div><h1>${p.name}</h1><small>${p.city}${p.town}</small>${cats(p)}</div><button class="go" ${go("view")}>内見する</button></div>
${company ? `<p class="sum"><span class="pr">${cost(p)}</span><span>${p.layout}　${p.area} ㎡</span>${publish(p)}</p>` : ""}`;
const comp1 = (key, body) => () => { const p = prop(S.p); return frame1(`${head1(p, true)}${photos(p, true)}${tabs(key)}${body(p)}`); };
const view1 = () => `<div class="view" data-pen="${!walking()}"><header class="bar">${back()}<h1>${P[0].name}</h1>${tools()}${looks()}</header>${scene()}${mapbox()}
<aside class="side" data-open="${S.panel}"><button class="fold" data-set="panel=${!S.panel}" aria-expanded="${S.panel}">${S.panel ? "たたむ" : "質問を開く"}</button><div class="mp">${map()}${floors()}</div><div class="log" data-log>${S.log.map(e => `<p class="q">${esc(e.q)}</p>${answer(e.a, "view")}`).join("")}${examples()}</div><div class="foot">${askForm("送信")}${NOTE}</div></aside></div>`;
const T1 = {
  home: () => frame1(`<h1>物件一覧</h1><ul class="homes">${P.filter(p => p.on).map(p => `<li><button ${go("detail", "p=" + p.id)}><span class="nm"><strong>${p.name}</strong><small>${p.city}${p.town}</small>${cats(p)}</span><span class="pr">${cost(p)}</span><span class="sz">${p.layout}　${p.area} ㎡</span>${p.photos[0] ? `<img src="${p.photos[0]}" alt="">` : ""}</button></li>`).join("")}</ul>`),
  detail: () => { const p = prop(S.p); return frame1(`${head1(p)}<div class="lead" data-photo="${p.photos.length > 0}">${photos(p)}${spec([[p.deal, `<b class="yen">${yen(p)}</b>`], ["間取り", p.layout], ["広さ", p.area + " ㎡"], ...(p.id === 1 ? MAIN : [])])}</div>${info(p)}`); },
  chats: () => { const c = CHATS.find(c => c.id === S.chat);
    return frame1(`<div class="split" data-detail="${S.detail}"><section class="idx"><h1>AIチャット履歴</h1>${byProp(CHATS, (p, rows) => `<h2>${p.name}</h2><ul class="lines">${rows.map(r => `<li><button data-set="chat=${r.id};detail=true"${cur(r.id === c.id)}>${r.q}<small>${r.t}</small></button></li>`).join("")}</ul>`)}</section>
<section class="det"><button class="lnk back" data-set="detail=false">AIチャット履歴へ戻る</button><div class="hd"><div><h2>${prop(c.p).name}</h2><small>${c.t}</small></div><button class="go" ${go("view")}>内見する</button></div>${talk(c)}<p class="after"><button class="lnk" ${go("view")}>質問した場所を 3D で見る</button></p></section></div>`); },
  memos: () => frame1(`<h1>メモの一覧</h1>${byProp(MEMOS, (p, rows) => `<h2>${p.name}</h2><ul class="shots">${rows.map(m => `<li><button ${go("view")} title="書いた場所を 3D で見る"><img src="img/memo${m.id}.jpg" alt=""><span>${m.name}</span><small>${m.t}</small></button></li>`).join("")}</ul>`)}<p class="note">絵を押すと、書いた場所を 3D で開きます。</p>`),
  manage: () => frame1(`<div class="hd"><h1>物件の管理</h1><button class="go" ${go("new")}>物件を登録する</button></div><table class="tbl"><thead><tr><th>物件<th>価格<th>間取り・広さ<th>公開<th><span class="sr">写真</span></thead><tbody>${P.map(p => `<tr><td><button class="lnk nmb" ${go("info", "p=" + p.id)}>${p.name}</button><small>${p.city}${p.town}</small>${cats(p)}<td class="num"><span>${p.deal}</span> <span>${yen(p)}</span><td class="num"><span>${p.layout}</span> <span>${p.area} ㎡</span><td>${publish(p)}<td class="ph">${p.photos[0] ? `<img src="${p.photos[0]}" alt="">` : ""}`).join("")}</tbody></table>`),
  info: comp1("info", infoTab), edit: comp1("info", editForm), docs: comp1("docs", docsTab),
  new: () => frame1(`<form class="reg" data-reg><button type="button" class="lnk crumb" ${S.step ? 'data-step="-1"' : go("home")}>${S.step ? STEPS[S.step - 1] : "ホーム"}へ戻る</button><h1>物件を登録する</h1><ol class="steps">${STEPS.map((n, i) => `<li${cur(i === S.step)} class="${i < S.step ? "done" : ""}">${i + 1}. ${n}</li>`).join("")}</ol>${PARTS[S.step]()}<div class="end"><button class="go" type="button" data-step="1">${S.step === 3 ? "登録する" : "次へ"}</button><p role="alert" id="err"></p></div></form>`),
  login, view: view1, pen: view1,
};

/* ======== 案2　街区の表示板 ======== */
const plate = p => `<p class="plate"><small>${p.city}</small><b>${p.town}</b></p>`;
const NAV2 = [["home", "物件"], ["chats", "質問とメモ"], ["manage", "管理"]];
const on2 = k => S.screen === k || k === "home" && S.screen === "detail" || k === "chats" && S.screen === "memos" || k === "manage" && COMPANY.includes(S.screen);
const frame2 = body => `<header class="top"><button class="logo" ${go("home", "detail=false")}>sumika</button><nav class="menu" aria-label="メニュー">${NAV2.map(([k, n]) => `<button ${go(k, k === "chats" ? "detail=false;filter=all" : "detail=false")}${cur(on2(k))}>${n}</button>`).join("")}</nav><button class="my" data-my>マイページ</button></header><main>${body}</main>`;
const pair = (list, det, up) => `<div class="split" data-detail="${S.detail}"><section class="idx">${list}</section><section class="det"><button class="lnk back" ${up ? go(up, "detail=false") : 'data-set="detail=false"'}>戻る</button>${det}</section></div>`;
const facts = p => `<dl class="facts"><div class="w"><dt>${p.deal}</dt><dd>${p.price == null ? "-" : `${p.deal === "賃貸" ? "<small>月 </small>" : ""}${p.price.toLocaleString("ja-JP")}<small> 円</small>`}</dd></div>${[["間取り", p.layout], ["広さ", `${p.area}<small> ㎡</small>`], ...(p.id === 1 ? MAIN : [])].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const item = r => r.q ? `<button data-set="rec=chat;chat=${r.id};detail=true"${cur(S.rec === "chat" && S.chat === r.id)}><span class="kind">質問</span><span>${r.q}<small>${r.t}</small></span></button>` : `<button data-set="rec=memo;memo=${r.id};detail=true"${cur(S.rec === "memo" && S.memo === r.id)}><span class="kind">メモ</span><span>${r.name}<small>${r.t}</small></span><img src="img/memo${r.id}.jpg" alt=""></button>`;
const records = () => {
  const rows = [...(S.filter === "memo" ? [] : CHATS), ...(S.filter === "chat" ? [] : MEMOS)].sort((a, b) => a.t < b.t ? 1 : -1);
  const c = CHATS.find(c => c.id === S.chat), m = MEMOS.find(m => m.id === S.memo), one = S.rec === "chat" ? c : m;
  return frame2(pair(`<h1>質問とメモ</h1><div class="filter">${[["all", "すべて"], ["chat", "質問"], ["memo", "メモ"]].map(([k, n]) => `<button data-set="filter=${k}" aria-pressed="${S.filter === k}">${n}</button>`).join("")}</div>${byProp(rows, (p, list) => `<h2>${p.name}</h2><ul class="lines">${list.map(r => `<li>${item(r)}</li>`).join("")}</ul>`)}`,
    `${plate(prop(one.p))}<h2 class="big">${prop(one.p).name}</h2><p class="when">${one.t} の${S.rec === "chat" ? "質問" : "メモ"}</p>${S.rec === "chat" ? talk(c) : `<img class="full" src="img/memo${m.id}.jpg" alt="${m.name}">`}<button class="go" ${go("view")}>${S.rec === "chat" ? "質問した" : "書いた"}場所を歩く</button>`));
};
const homes2 = () => { const shown = P.filter(p => p.on), p = shown.find(p => p.id === S.p) ?? shown[0], ms = MEMOS.filter(m => m.p === p.id), cs = CHATS.filter(c => c.p === p.id);
  return frame2(pair(`<h1 class="sr">物件一覧</h1>${["賃貸", "売却"].filter(d => shown.some(x => x.deal === d)).map(d => `<h2>${d}</h2><ul class="lines">${shown.filter(x => x.deal === d).map(x => `<li><button ${go("detail", `p=${x.id};detail=true`)}${cur(x.id === p.id)}>${x.photos[0] ? `<img class="ph" src="${x.photos[0]}" alt="">` : ""}<span>${x.name}<small>${x.layout}　${x.area} ㎡</small>${cats(x)}</span><b class="num">${yen(x)}</b></button></li>`).join("")}</ul>`).join("")}`,
    `<div class="ov"><div>${plate(p)}<h2 class="big">${p.name}</h2>${cats(p)}${facts(p)}<button class="go" ${go("view")}>中を歩く</button></div>${photos(p)}</div>
${cs.length + ms.length ? `<h3>この物件に残した質問とメモ</h3><div class="mine"><ul class="lines">${cs.map(c => `<li><button ${go("chats", `rec=chat;chat=${c.id};detail=true;filter=all`)}>${c.q}</button></li>`).join("")}</ul>${ms.length ? `<ul class="thumbs">${ms.map(m => `<li><button ${go("memos", `rec=memo;memo=${m.id};detail=true;filter=all`)}><img src="img/memo${m.id}.jpg" alt="${m.name}"></button></li>`).join("")}</ul>` : ""}</div>` : ""}${info(p)}`, "home")); };
const mlist = () => `<div class="hd"><h1>管理</h1></div><button class="go wide" ${go("new")}>物件を登録する</button><ul class="lines">${P.map(p => `<li><button ${go(S.screen === "docs" ? "docs" : "info", `p=${p.id};detail=true`)}${cur(S.p === p.id)}><span>${p.name}<small>${p.deal} ${yen(p)}</small></span>${p.on ? "" : '<span class="hid">非公開</span>'}</button></li>`).join("")}</ul>`;
const comp2 = (key, body) => () => { const p = prop(S.p); return frame2(pair(mlist(), `${plate(p)}<div class="hd"><h2 class="big">${p.name}</h2><button class="go" ${go("view")}>中を歩く</button></div><p class="sum"><b>${p.deal} ${yen(p)}</b><span>${p.layout}　${p.area} ㎡</span>${publish(p)}</p>${cats(p)}${photos(p, true)}${tabs(key)}${body(p)}`, "manage")); };
const view2 = () => { const e = S.log.at(-1);
  return `<div class="view" data-pen="${!walking()}">${scene()}<header class="bar">${back()}${plate(P[0])}<h1>${P[0].name}</h1></header>${mapbox()}
<div class="dock">${e && S.panel && walking() ? `<div class="say"><button class="fold" data-set="panel=false">閉じる</button><div class="log" data-log>${S.log.map(e => `<p class="q">${esc(e.q)}</p>${answer(e.a, "view")}`).join("")}${examples()}</div></div>` : ""}<div class="row">${tools()}<div>${askForm("聞く")}</div>${looks()}</div>${!e ? `<div class="note">${examples()}</div>` : S.panel || !walking() ? NOTE : '<p class="note"><button class="lnk" data-set="panel=true">これまでの質問と答えを開く</button></p>'}</div></div>`; };
const T2 = {
  home: homes2, detail: homes2, chats: records, memos: records,
  manage: comp2("info", infoTab), info: comp2("info", infoTab), edit: comp2("info", editForm), docs: comp2("docs", docsTab),
  new: () => frame2(`<form class="reg" data-reg><h1>物件を登録する</h1>${STEPS.slice(0, 3).map((n, i) => `<section><h2>${n}</h2><div>${PARTS[i]()}</div></section>`).join("")}<div class="end"><button class="go" type="button" ${none("確かめる画面")}>確かめて登録する</button><button type="button" class="lnk" ${go("home")}>やめる</button></div></form>`),
  login, view: view2, pen: view2,
};

function render(keep) {
  const y = keep ? scrollY : 0, focus = keep && document.activeElement?.dataset, sel = focus && ["set", "tool", "ql"].find(k => focus[k]);
  document.body.className = `look${S.look} s-${S.screen}`;
  app.innerHTML = (S.look === "2" ? T2 : T1)[S.screen]();
  scrollTo(0, y);
  if (sel) [...app.querySelectorAll(`[data-${sel}]`)].find(b => b.dataset[sel].split("=")[0] === focus[sel].split("=")[0])?.focus();
  const log = app.querySelector("[data-log]"); if (log) log.scrollTop = [...log.querySelectorAll(".q")].at(-1)?.offsetTop - log.offsetTop - 12 || 0;
}
function set(text) {
  for (const s of text.split(";").filter(Boolean)) { const [k, v] = s.split("="); S[k] = v === "true" ? true : v === "false" ? false : v !== "" && !isNaN(v) ? Number(v) : v; }
}
const tell = () => parent !== window && parent.postMessage({ sumika: S.screen, look: S.look }, "*");
function open(next, ready) { S.screen = next; ready?.(); history.pushState(null, "", `#${S.look}/${next}`); render(); tell(); }
function read() {
  const [look, screen] = location.hash.slice(1).split("/"), next = T1[screen] ? screen : "home";
  const fresh = look !== S.look || next !== S.screen;
  S.look = look === "2" ? "2" : "1";
  if (fresh) { start(next); S.screen = next; if (next === "pen") preset(); }
  render(); tell();
}
/** 画面を開いたときの、最初の状態。元の画面の写真とそろえる */
function start(next) {
  if (["view", "pen"].includes(next)) {
    if (!["view", "pen"].includes(S.screen)) { S.from = ["detail", "info", "docs"].includes(S.screen) ? S.screen : "home"; S.map = !small(); S.quote = ""; S.log = [{ q: "窓の大きさは？", a: ANSWERS["窓の大きさは？"] }]; }
    S.panel = true;
  }
  Object.assign(S, { lines: [], place: null, pen: "circle", set: false, step: 0, filter: "all", detail: ["detail", "chats", "info", "edit", "docs"].includes(next) });
  if (next === "chats") S.rec = "chat";
  if (next === "memos") Object.assign(S, { rec: "memo", filter: "memo" });
  if (next === "home" && S.look === "2" && !small()) S.detail = true;
}
/** 見比べで「囲む・書く」を選んだときは、窓を囲んだ所から始める */
function preset() {
  const [x, y, a, b] = small() ? [215, S.look === "1" ? 330 : 380, 115, 125] : [500, S.look === "1" ? 330 : 380, 250, 205];
  let d = ""; for (let i = 0; i <= 370; i += 6) { const r = i * Math.PI / 180; d += `${d ? "L" : "M"}${(x + (a + i / 40) * Math.cos(r)).toFixed(1)} ${(y + (b + i / 60) * Math.sin(r)).toFixed(1)}`; }
  S.lines = [d]; S.place = { name: "窓", x: x - 90, y: y - 30 };
}
function ask(q) {
  q = q.trim(); if (!q) return;
  S.log.push({ q: S.quote ? `${q}（囲んだ所：${S.quote}）` : q, a: ANSWERS[q] ?? [["これは試作なので、例に出ている質問にだけ答えます。", "試作の返事"]] });
  S.quote = ""; if (!walking()) { start("view"); return open("view"); }
  S.panel = true; render(true); app.querySelector("[name=q]")?.focus();
}
function toast(text) { const t = document.getElementById("toast"); t.textContent = text; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => t.hidden = true, 2400); }

document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.none) return toast(`${d.none}は、この試作にはありません`);
  if ("my" in d) { document.getElementById("mine").innerHTML = range("sense", "視点の感度", .5, 2, "倍") + quality(); return document.getElementById("my").showModal(); }
  if (d.ql) { S.quality = d.ql; b.parentNode.querySelectorAll("[data-ql]").forEach(x => x.setAttribute("aria-pressed", x === b)); return; }
  if ("first" in d) return toast("最初の場所へ戻ります（試作では動きません）");
  if ("flash" in d) return toast("その物が見える所へ移ります（試作では動きません）");
  if (d.photo) { const x = document.getElementById("photo"); x.querySelector("img").src = d.photo; return x.showModal(); }
  if (d.pub) { const p = prop(Number(d.pub)); ask1.dataset.id = p.id; ask1.querySelector("h2").textContent = p.on ? `「${p.name}」を非公開にしますか？` : `「${p.name}」を公開しますか？`; ask1.querySelector("p").textContent = p.on ? "物件一覧から消え、一般ユーザーは内見できなくなります。" : "物件一覧に、すぐに出ます。"; ask1.querySelector(".go").textContent = p.on ? "非公開にする" : "公開する"; ask1.className = "look" + S.look; return ask1.showModal(); }
  if (d.q) return ask(d.q);
  if (d.tool) { if (d.tool !== S.screen) { start(d.tool); open(d.tool); } return; }
  if (d.place) {
    if (d.place === "ask") { const n = S.place.name; start("view"); return open("view", () => { S.quote = n; }), app.querySelector("[name=q]").focus(); }
    if (d.place === "memo") S.pen = "memo"; else S.lines = [];
    S.place = null; return render(true);
  }
  if (d.memo) {
    if (d.memo === "start") { Object.assign(S, { pen: "memo", lines: [], place: null }); return render(true); }
    if (d.memo === "keep") toast("メモを残しました（試作では保存しません）");
    start("view"); return open("view");
  }
  if ("pick" in d) { const x = document.getElementById("cat"); x.className = "look" + S.look; x.querySelector("input").value = ""; listCats(); return x.showModal(); }
  if ("newcat" in d) { const x = document.querySelector("#cat input"), w = x.value.trim(); CATS.push(w); prop(S.p).cats.push(w); x.value = ""; listCats(); return x.focus(); }
  if ("sta" in d) { b.previousElementSibling.insertAdjacentHTML("beforeend", station()); return b.previousElementSibling.lastElementChild.querySelector("input").focus(); }
  if ("unsta" in d) { const box = b.closest("[data-stas]"); b.parentNode.remove(); return box.nextElementSibling.focus(); }
  if (d.step) {
    if (d.step === "1" && S.step === 1 && !S.f.deal) return void (document.getElementById("err").textContent = "賃貸か売却かを選んでください");
    if (d.step === "1" && S.step === 2 && !S.f.scan) return void (document.getElementById("err").textContent = "見せるスキャンを選んでください");
    if (S.step === 3 && d.step === "1") { toast("登録しました（試作では保存しません）"); start("manage"); return open("manage"); }
    S.step += Number(d.step); return render();
  }
  if (d.go) { if (d.go !== S.screen) start(d.go); return open(d.go, () => d.set && set(d.set)); }
  if (d.set) { set(d.set); render(!small() || !d.set.includes("detail")); }
});
document.addEventListener("submit", ev => {
  if (ev.target.method === "dialog") return;
  ev.preventDefault(); const f = ev.target;
  if ("ask" in f.dataset) ask(f.q.value);
  if ("login" in f.dataset) { start("home"); open("home"); }
  if ("edit" in f.dataset) { toast("保存しました（試作では保存しません）"); start("info"); open("info"); }
});
ask1.addEventListener("close", () => { if (ask1.returnValue !== "yes") return; const p = prop(Number(ask1.dataset.id)); p.on = !p.on; render(true); toast(p.on ? "公開しました" : "非公開にしました"); });
document.addEventListener("input", ev => {
  const i = ev.target;
  if (i.dataset.range) { S[i.dataset.range] = i.valueAsNumber; i.nextElementSibling.textContent = `${i.valueAsNumber.toFixed(1)} ${i.dataset.unit}`; return; }
  if (!i.closest("[data-reg]") || !i.name) return;
  S.f[i.name] = i.type === "checkbox" ? i.checked : i.value;
  if (i.name === "deal") { render(true); app.querySelector('[name="deal"]:checked').focus({ preventScroll: true }); }
});
// ペンの線
let line = null;
document.addEventListener("pointerdown", ev => { const s = ev.target.closest('[data-ink="true"]'); if (!s) return; if (S.pen === "circle") { S.lines = []; S.place = null; s.innerHTML = ""; app.querySelector(".tag")?.remove(); } const r = s.getBoundingClientRect(); s.setPointerCapture(ev.pointerId); line = { r, pts: [[ev.clientX - r.left, ev.clientY - r.top]], p: document.createElementNS("http://www.w3.org/2000/svg", "path") }; s.append(line.p); });
document.addEventListener("pointermove", ev => { if (!line) return; line.pts.push([ev.clientX - line.r.left, ev.clientY - line.r.top]); line.p.setAttribute("d", "M" + line.pts.map(p => p.join(" ")).join("L")); });
document.addEventListener("pointerup", () => {
  if (!line) return; const { pts, r } = line, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); line = null;
  if (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) < 12) return render(true);
  S.lines.push("M" + pts.map(p => p.join(" ")).join("L"));
  if (S.pen === "circle") S.place = { name: "囲んだ所", x: Math.max(8, Math.min(r.width - 236, (Math.min(...xs) + Math.max(...xs)) / 2 - 110)), y: Math.max(8, Math.min(r.height - 180, (Math.min(...ys) + Math.max(...ys)) / 2 - 30)) };
  render(true);
});
/** カテゴリーを選ぶ窓。言葉で絞り込み、無ければその場で作る */
function listCats() {
  const w = document.querySelector("#cat input").value.trim(), p = prop(S.p), found = CATS.filter(c => c.toLowerCase().includes(w.toLowerCase()));
  document.getElementById("cats").innerHTML = found.map(c => `<label><input type="checkbox" value="${esc(c)}"${p.cats.includes(c) ? " checked" : ""}>${esc(c)}</label>`).join("") + (w && !CATS.includes(w) ? `<button type="button" class="sub" data-newcat>「${esc(w)}」を作る</button>` : "");
  const shown = app.querySelector("[data-cats]"); if (shown) shown.textContent = p.cats.join("、") || "-";
}
document.getElementById("cat").addEventListener("input", ev => {
  if (ev.target.type === "checkbox") { const p = prop(S.p); p.cats = CATS.filter(c => c === ev.target.value ? ev.target.checked : p.cats.includes(c)); }
  if (ev.target.type === "checkbox") { const shown = app.querySelector("[data-cats]"); shown.textContent = prop(S.p).cats.join("、") || "-"; } else listCats();
});
for (const id of ["my", "photo", "cat"]) document.getElementById(id).addEventListener("click", ev => { if (ev.target.id === id || ev.target.closest("[data-close]")) ev.currentTarget.close(); if (ev.target.closest("[data-out]")) { ev.currentTarget.close(); start("login"); open("login"); } });
addEventListener("hashchange", read); addEventListener("popstate", read);
read();
