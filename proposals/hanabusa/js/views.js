// View：ふつうの画面。Model を読んで HTML を返すだけで、値は変えない。
const Views = (() => {
  const S = Model.state;
  const { esc } = Draw;
  const act = (name, arg = "") => `data-act="${name}" data-arg="${esc(arg)}"`;
  const when = (test, text) => (test ? text : "");
  const pressed = (on) => `aria-pressed="${Boolean(on)}"`;

  const TABS = [["home", "さがす"], ["records", "聞いたこと・メモ"], ["manage", "物件の管理"]];
  // 画面の外側。PC は上、スマホは下にメニューを置く
  const frame = (tab, body, extra = "") => `<header class="top"><a class="logo" href="#home">sumika</a><nav class="tabs" aria-label="メニュー">${TABS.map(([key, name]) => `<a href="#${key}" ${when(key === tab, 'aria-current="page"')}>${name}</a>`).join("")}</nav><button class="plain" ${act("account")}>マイページ</button></header><main id="main">${body}</main>${extra}`;
  const back = (to, name) => `<a class="back" href="#${to}">${Draw.icon("back")}${name}</a>`;
  // 写真 1 枚。見本は絵で、足した写真はそのまま出す
  function picture(one, pic, label) {
    if (pic.url) return `<img src="${pic.url}" alt="${esc(label)}">`;
    return pic === "outside" ? Draw.house(one.art, label) : Draw.still(pic, label);
  }
  const photo = (one) => (one.pics.length ? picture(one, one.pics[0], `${one.name}の写真`) : '<span class="nophoto">写真は<br>まだありません</span>');
  const tags = (one) => when(one.cats.length, `<p class="tags">${one.cats.map((name) => `<span>${esc(name)}</span>`).join("")}</p>`);

  /* ---- さがす ---- */
  const pick = (key, label, options) => `<fieldset><legend>${label}</legend><div class="seg">${options.map(([value, name]) => `<button type="button" ${act("find", `${key}=${value}`)} ${pressed(S.find[key] === value)}>${name}</button>`).join("")}</div></fieldset>`;
  const filters = () => `${pick("deal", "借りる・買う", [["", "どちらも"], ["賃貸", "借りる"], ["売却", "買う"]])}
${pick("max", "毎月はらう額（管理費も入れて）", [["", "決めない"], ["100000", "10万円まで"], ["130000", "13万円まで"]])}
${pick("rooms", "部屋の数", [["", "決めない"], ["2", "2部屋以上"], ["3", "3部屋以上"]])}
<label class="check"><input type="checkbox" data-find="pet" ${when(S.find.pet, "checked")}><span>ペットを相談できる</span></label>`;

  function homeRow(one) {
    const { lead, main, note } = Model.priceOf(one);
    return `<li class="home"><div class="pic">${photo(one)}</div><div class="what"><h2><a href="#detail/${one.id}">${esc(one.name)}</a></h2><p class="price"><small>${lead}</small> <b>${main}</b></p><p class="note">${note}</p><p>${Model.basics(one)}</p>${tags(one)}</div><label class="check pickone"><input type="checkbox" data-compare="${one.id}" ${when(S.compare.includes(one.id), "checked")}><span>比べる</span></label></li>`;
  }
  function results() {
    const found = Model.search(), on = Model.conditions();
    let list = `<ul class="homes">${found.map(homeRow).join("")}</ul>`;
    if (!found.length) list = `<div class="empty"><p>この条件に合う物件はありません。</p><button class="sub" ${act("clear")}>条件をすべて外す</button></div>`;
    return `<div class="bar"><p role="status"><b>${found.length}件</b></p><label class="sort">並べ方<select data-find="sort">${[["new", "新しい順"], ["price", "安い順"], ["area", "広い順"], ["walk", "駅に近い順"]].map(([value, name]) => `<option value="${value}" ${when(S.find.sort === value, "selected")}>${name}</option>`).join("")}</select></label></div>
${when(on.length, `<p class="on">${on.map(([key, name]) => `<button ${act("clear", key)} aria-label="${esc(name)}を外す">${esc(name)}${Draw.icon("close")}</button>`).join("")}</p>`)}${list}`;
  }
  function comparebar() {
    if (!S.compare.length) return "";
    const names = S.compare.map((id) => Model.home(id).name).join("、");
    const next = S.compare.length < 2 ? "<p>もう1件選ぶと、並べて比べられます</p>" : `<a class="go" href="#compare">${S.compare.length}件を比べる</a>`;
    return `<p class="names">${esc(names)}</p>${next}<button class="plain" ${act("uncompare")}>選び直す</button>`;
  }
  const home = () => frame("home", `<h1 class="sr">物件をさがす</h1><div class="search"><label for="word">物件名、住所、駅、間取り</label><div class="line"><input id="word" type="search" data-find="word" value="${esc(S.find.word)}" placeholder="例：見本町" autocomplete="off"><button class="sub only-sp" ${act("filters")}>条件を選ぶ</button></div></div><div class="finder"><aside class="filters only-pc" id="filters">${filters()}</aside><section id="results">${results()}</section></div>`,
    `<div class="tray" id="tray" aria-live="polite">${comparebar()}</div>`);

  /* ---- 比べる ---- */
  function compare() {
    const list = S.compare.map(Model.home);
    if (list.length < 2) return frame("home", `${back("home", "物件をさがす")}<h1>比べる</h1><p class="empty">2件以上選ぶと、ここに並びます。</p>`);
    const rows = Model.compareRows.map(({ label, read }) => ({ label, values: list.map(read) })).filter(({ values }) => !S.onlyDiff || new Set(values).size > 1);
    return frame("home", `${back("home", "物件をさがす")}<div class="head"><h1>${list.length}件を比べる</h1><label class="check"><input type="checkbox" data-diff ${when(S.onlyDiff, "checked")}><span>違う所だけ見る</span></label></div>
<div class="scroll"><table class="compare"><thead><tr><td></td>${list.map((one) => `<th scope="col"><a href="#detail/${one.id}">${esc(one.name)}</a></th>`).join("")}</tr></thead><tbody>${rows.map(({ label, values }) => `<tr><th scope="row">${label}</th>${values.map((value) => `<td>${esc(value)}</td>`).join("")}</tr>`).join("")}<tr><td></td>${list.map((one) => `<td><a class="sub" href="#view/${one.id}">家の中を見る</a></td>`).join("")}</tr></tbody></table></div>`);
  }

  /* ---- 物件の詳細。タブに隠さず、1 枚に出す ---- */
  function facts(rows) {
    const known = rows.filter(([, value]) => value);
    if (!known.length) return '<p class="note">まだ登録されていません</p>';
    return `<dl class="facts">${known.map(([name, value]) => `<div><dt>${name}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>`;
  }
  const months = (count) => (count ? `${count}か月分` : "なし");
  function detail(id) {
    const one = Model.home(id), { lead, main, note } = Model.priceOf(one), mine = Model.records().filter((record) => record.home === one.id);
    const rent = one.deal === "賃貸" && one.price !== null;
    const money = rent ? [["家賃", Model.yen(one.price)], ["管理費", one.fee ? Model.yen(one.fee) : "なし"], ["敷金", months(one.deposit)], ["礼金", months(one.key)], ["契約", one.contract]] : [["価格", main]];
    const act3d = `<a class="go" href="#view/${one.id}">家の中を見る</a>`;
    return frame("home", `${back("home", "物件をさがす")}<div class="detail"><div class="photo">${photo(one)}${when(one.pics.length, `<button class="chip" ${act("gallery", `${one.id}/0`)}>写真を大きく見る（${one.pics.length}枚）</button>`)}</div>
<aside class="summary"><h1>${esc(one.name)}</h1><p>${esc(one.address)}</p>${tags(one)}<p class="price"><small>${lead}</small> <b>${main}</b></p><p class="note">${note}</p>${when(Model.hasUpfront(one), `<p class="first">入るときの目安 <b>${Model.yen(Model.upfront(one))}</b><small>敷金・礼金と、最初の1か月分</small></p>`)}<div class="only-pc">${act3d}</div><label class="check"><input type="checkbox" data-compare="${one.id}" ${when(S.compare.includes(one.id), "checked")}><span>ほかの物件と比べる</span></label></aside>
<div class="more"><section><h2>広さと場所</h2>${facts([["間取り", one.layout], ["広さ", `${one.area} m²`], ["駅から", Model.stationOf(one)], ["築年数", Model.ageOf(one)], ["向き", one.facing]])}</section><section><h2>お金</h2>${facts(money)}</section><section><h2>入居と設備</h2>${facts([["入居", one.movein], ["条件", one.conditions], ["設備", one.equipment]])}</section>
<section><h2>この家で聞いたこと・メモ</h2>${mine.length ? recordList(mine) : '<p class="note">家の中を見ながら質問したりメモを書いたりすると、ここに残ります。</p>'}</section></div></div>`,
      `<div class="dock only-sp">${act3d}</div>`);
  }

  /* ---- 聞いたこと・メモ ---- */
  function recordRow(record) {
    const open = S.openRecord === record.id, place = record.thing ? Model.things[record.thing].name : esc(record.room);
    const link = `<a class="sub" href="#view/${record.home}/${encodeURIComponent(record.room)}/${record.thing ?? ""}">書いた場所を見る</a><button class="plain" ${act("forget", record.id)}>消す</button>`;
    if (record.kind === "memo") return `<li class="record memo"><button class="face" ${act("open", record.id)} aria-expanded="${open}"><span class="thumb">${Draw.memo(record)}</span><span><b>${place}のメモ</b><small>${record.at}</small></span></button>${when(open, `<div class="body"><div class="large">${Draw.memo(record)}</div><p class="acts">${link}</p></div>`)}</li>`;
    const [text, why] = Model.answer(record.text);
    return `<li class="record"><button class="face" ${act("open", record.id)} aria-expanded="${open}"><span><b>${esc(record.text)}</b><small>${place}・${record.at}</small></span></button>${when(open, `<div class="body"><p>${text}</p><p class="note">もとにしたもの：${why}</p><p class="acts">${link.replace("書いた", "聞いた")}</p></div>`)}</li>`;
  }
  const recordList = (list) => `<ul class="records">${list.map(recordRow).join("")}</ul>`;
  function records() {
    const shown = Model.records().filter((record) => S.recordKind === "all" || record.kind === S.recordKind);
    const groups = Model.homes.filter((one) => shown.some((record) => record.home === one.id));
    return frame("records", `<h1>聞いたこと・メモ</h1><div class="seg wide">${[["all", "すべて"], ["ask", "聞いたこと"], ["memo", "メモ"]].map(([key, name]) => `<button ${act("kind", key)} ${pressed(S.recordKind === key)}>${name}</button>`).join("")}</div>
${groups.map((one) => `<section class="group"><div class="head"><h2>${esc(one.name)}</h2><a class="sub" href="#view/${one.id}">家の中を見る</a></div>${recordList(shown.filter((record) => record.home === one.id))}</section>`).join("") || '<p class="empty">まだありません。家の中を見ながら、物を押して聞いてみてください。</p>'}`);
  }

  return { esc, act, when, pressed, frame, back, photo, picture, filters, results, comparebar, home, compare, detail, records };
})();
