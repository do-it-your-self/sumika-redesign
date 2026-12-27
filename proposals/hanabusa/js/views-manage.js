// View：物件を管理する人の画面。
const ManageViews = (() => {
  const S = Model.state;
  const { esc, act, when, pressed, frame, back, photo, picture } = Views;

  /* ---- 物件の管理 ---- */
  function manage() {
    // 手を入れる物が多い物件ほど、上に出す
    const list = [...Model.homes].sort((a, b) => Model.gaps(b).length - Model.gaps(a).length);
    return frame("manage", `<div class="head"><h1>物件の管理</h1><a class="go" href="#new">物件を登録する</a></div><ul class="managed">${list.map((one) => {
      const { lead, main } = Model.priceOf(one), missing = Model.gaps(one);
      return `<li><div class="pic">${photo(one)}</div><div class="what"><h2><a href="#property/${one.id}">${esc(one.name)}</a></h2><p>${lead} ${main}・${one.layout}・${one.area} m²</p>${missing.length ? `<p class="todo">まだ無いもの：${missing.join("、")}</p>` : '<p class="note">必要なものは、そろっています</p>'}</div>${toggle(one)}</li>`;
    }).join("")}</ul>`);
  }
  const toggle = (one) => `<button class="switch" role="switch" aria-checked="${one.on}" ${act("publish", one.id)}><i></i><span>${one.on ? "公開中" : "非公開"}</span></button>`;

  /* ---- 1 件の管理。見るだけの画面から、直したい所だけを開く ---- */
  const PARTS = {
    base: { title: "基本", fields: [["name", "物件の名前"], ["address", "住所"], ["layout", "間取り"], ["area", "広さ（m²）", "decimal"]] },
    money: { title: "お金", fields: [["price", "家賃・価格（円）", "numeric"], ["fee", "管理費（円）", "numeric"], ["deposit", "敷金（か月分）", "decimal"], ["key", "礼金（か月分）", "decimal"]] },
    place: { title: "場所と建物", fields: [["station", "いちばん近い駅"], ["walk", "駅から歩いて（分）", "numeric"], ["age", "築年数（年）", "numeric"], ["facing", "向き"]] },
    live: { title: "入居と設備", fields: [["movein", "入居できる時期"], ["conditions", "条件"], ["equipment", "設備"]] },
  };
  const OTHERS = [["pics", "写真", "一覧と、物件のページに出ます", "photos", "枚"], ["rooms", "部屋の名前", "内見の地図から、その部屋へ移れます", "rooms", "部屋"], ["plans", "間取り図", "内見の地図に、部屋の形が分かる図が出ます", "plans", "階"], ["docs", "資料", "AI が、質問に答えるときに読みます", "docs", "件"]];
  function others(one) {
    const count = (key) => (key === "plans" ? [...Array(one.floors).keys()].filter((floor) => Model.planOn(one, floor)).length : one[key].length);
    const rows = OTHERS.map(([key, name, why, screen, unit]) => { const has = count(key); return `<li><div><b>${name}</b> ${has ? `${has}${unit}` : '<span class="todo">まだありません</span>'}<small>${why}</small></div><a class="sub" href="#${screen}/${one.id}">${has ? "見る・直す" : "足す"}<span class="sr">（${name}）</span></a></li>`; });
    return `<ul class="others">${rows.join("")}<li><div><b>防犯</b><small>気を付けたい窓とドアを、測った高さから知らせます</small></div><a class="sub" href="#security/${one.id}">見る<span class="sr">（防犯）</span></a></li></ul>`;
  }
  function part(one, key) {
    const { title, fields } = PARTS[key];
    if (S.editing !== key) return `<section class="part"><div class="head"><h2>${title}</h2><button class="sub" ${act("edit", key)} aria-label="${title}を直す">直す</button></div><dl class="facts">${fields.map(([name, label]) => `<div><dt>${label}</dt><dd>${one[name] === null || one[name] === "" ? '<span class="todo">まだ入っていません</span>' : esc(typeof one[name] === "number" ? one[name].toLocaleString("ja-JP") : one[name])}</dd></div>`).join("")}</dl></section>`;
    return `<section class="part open"><form data-form="part" data-key="${key}"><h2>${title}を直す</h2><div class="fields">${fields.map(([name, label, mode]) => `<label class="field"><span>${label}</span><input name="${name}" value="${esc(one[name] ?? "")}" ${when(mode, `inputmode="${mode}"`)} autocomplete="off"></label>`).join("")}</div><div class="acts stick"><button class="go">保存する</button><button type="button" class="plain" ${act("edit", "")}>やめる</button></div></form></section>`;
  }
  function property(id) {
    const one = Model.home(id);
    return frame("manage", `${back("manage", "物件の管理")}<div class="head"><h1>${esc(one.name)}</h1>${toggle(one)}</div><p class="acts"><a class="sub" href="#detail/${one.id}">お客さんに見える画面を開く</a><a class="sub" href="#view/${one.id}">家の中を見る</a></p>
<div class="parts">${Object.keys(PARTS).map((key) => part(one, key)).join("")}<section class="part"><h2>内見と AI に使うもの</h2>${others(one)}</section></div>`);
  }

  /* ---- 登録。1 枚で、要る物だけ ---- */
  function input(name, label, more = "", hint = "") {
    const error = S.errors[name];
    return `<label class="field ${when(error, "bad")}"><span>${label}</span>${when(hint, `<small>${hint}</small>`)}<input name="${name}" value="${esc(S.draft[name])}" ${more} ${when(error, `aria-invalid="true" aria-describedby="e-${name}"`)} autocomplete="off">${when(error, `<em id="e-${name}">${error}</em>`)}</label>`;
  }
  function create() {
    const count = Object.keys(S.errors).length;
    return frame("manage", `${back("manage", "物件の管理")}<form class="create" data-form="create" novalidate><h1>物件を登録する</h1><p class="lead">まず要るのは、これだけです。写真や設備は、登録したあとで足せます。書きかけは、この画面を離れても残ります。</p>
${when(count, `<p class="alert" role="alert">${count}か所、直すところがあります。</p>`)}
${input("name", "物件の名前")}${input("address", "住所")}<div class="two">${input("layout", "間取り", 'placeholder="例：2LDK"')}${input("area", "広さ（m²）", 'placeholder="例：64.8" inputmode="decimal"')}</div>
<fieldset class="field"><legend>借りてもらうか、買ってもらうか</legend><div class="seg">${["賃貸", "売却"].map((deal) => `<button type="button" ${act("deal", deal)} ${pressed(S.draft.deal === deal)}>${deal}</button>`).join("")}</div></fieldset>
${input("price", S.draft.deal === "賃貸" ? "家賃（毎月、円）" : "価格（円）", 'inputmode="numeric" placeholder="例：98000"', "決まっていなければ、空のままで登録できます")}
<fieldset class="field ${when(S.errors.scan, "bad")}"><legend>内見に使うスキャン</legend>${[["house_a", "2026年12月23日に撮ったもの"], ["house_b", "2026年11月8日に撮ったもの"]].map(([value, name]) => `<label class="check scan"><input type="radio" name="scan" value="${value}" ${when(S.draft.scan === value, "checked")}><span>${name}</span></label>`).join("")}${when(S.errors.scan, `<em>${S.errors.scan}</em>`)}</fieldset>
<div class="acts stick"><button class="go" name="on" value="1">登録して公開する</button><button class="sub" name="on" value="0">公開せずに登録する</button></div></form>`);
  }

  /* ---- 物件に足すもの。どの画面も、上に「選ぶ」、下に今あるもの ---- */
  const top = (one, title, lead) => `${back(`property/${one.id}`, one.name)}<h1>${title}</h1><p class="lead">${lead}</p>`;
  const choose = (kind, label, types) => `<label class="go file"><input type="file" class="sr" data-file="${kind}" accept="${types}" multiple>${label}</label><span class="note only-pc">ここへ引っぱってきても足せます</span>`;

  function photos(id) {
    const one = Model.home(id);
    return frame("manage", `${top(one, "写真", "1枚目が、物件の一覧に出ます。JPEG、PNG、WebP を20枚まで足せます。")}<p class="acts">${choose("photo", "写真を選んで足す", "image/jpeg,image/png,image/webp")}</p>
${one.pics.length ? `<ul class="album">${one.pics.map((pic, i) => `<li><button class="pic" ${act("gallery", `${one.id}/${i}`)} aria-label="${i + 1}枚目を大きく見る">${picture(one, pic, `${i + 1}枚目`)}</button><div class="head"><span>${i ? `${i + 1}枚目` : "<b>一覧に出る写真</b>"}</span><button class="plain" ${act("dropphoto", i)} aria-label="${i + 1}枚目を消す">消す</button></div></li>`).join("")}</ul>` : '<p class="empty">まだ1枚もありません。外観の写真が1枚あると、一覧で見つけてもらいやすくなります。</p>'}`);
  }
  function gallery(one, index) {
    const several = one.pics.length > 1;
    return `<div class="show"><div class="large">${picture(one, one.pics[index], `${one.name}の写真 ${index + 1}枚目`).replace("slice", "meet")}</div><div class="turn">${when(several, `<button class="sub" ${act("turn", -1)}>${Draw.icon("back")}前</button><span aria-live="polite">${index + 1} / ${one.pics.length}</span><button class="sub" ${act("turn", 1)}>次${Draw.icon("next")}</button>`)}<button class="go" ${act("closegallery")}>閉じる</button></div></div>`;
  }

  function docs(id) {
    const one = Model.home(id);
    return frame("manage", `${top(one, "資料", "AI は、ここにある資料を読んで質問に答えます。ファイルを選ぶと、ファイルの名前がそのまま資料の名前になります。")}<p class="acts">${choose("doc", "ファイルを選んで足す", ".pdf,.jpg,.jpeg,.png,.webp")}<button class="sub" ${act("writedoc")}>文で書いて足す</button></p>
${one.docs.length ? `<ul class="records docs">${one.docs.map(docRow).join("")}</ul>` : '<p class="empty">まだありません。設備の一覧やごみの出し方があると、AI がくわしく答えられます。</p>'}`);
  }
  function docRow(doc) {
    const open = S.openDoc === doc.id, about = [doc.files.length ? `ファイル ${doc.files.length}件` : "", doc.note].filter(Boolean).join("・");
    return `<li class="record"><button class="face" ${act("opendoc", doc.id)} aria-expanded="${open}"><span><b>${esc(doc.title || "（名前なし）")}</b><small class="cut">${esc(about)}</small></span></button>${when(open, `<form class="body" data-form="doc" data-key="${doc.id}"><label class="field"><span>資料の名前</span><input name="title" value="${esc(doc.title)}" autocomplete="off"></label><label class="field"><span>AI に伝えたいこと</span><textarea name="note" rows="4">${esc(doc.note)}</textarea></label>
<div class="field"><span>ファイル</span><ul class="files">${doc.files.map((file, i) => `<li><span>${esc(file.name)}</span><button type="button" class="plain" ${act("dropfile", i)} aria-label="${esc(file.name)}を外す">外す</button></li>`).join("")}</ul><label class="sub file"><input type="file" class="sr" data-file="more" accept=".pdf,.jpg,.jpeg,.png,.webp" multiple>ファイルを足す</label></div>
<div class="acts"><button class="go">保存する</button><button type="button" class="plain" ${act("dropdoc", doc.id)}>この資料を消す</button></div></form>`)}</li>`;
  }

  const LEVELS = [["高", "先に手を打ちたい所"], ["中", "確かめておきたい所"], ["低", "急がなくてよい所"]];
  function security(id) {
    const one = Model.home(id), found = Model.security[one.id];
    const look = (row) => `<a class="sub" href="#view/${one.id}/${row.room}/${row.thing}">家の中で見る</a>`;
    const body = found ? LEVELS.map(([level, title]) => { const rows = found.notes.filter((row) => row.level === level); return when(rows.length, `<section class="group"><h2>${title}<small>（重さ ${level}）</small></h2><ul class="notes">${rows.map((row) => `<li><div><b>${Model.things[row.thing].name}</b><p>${row.text}</p><small>${row.evidence.join("、")}</small></div>${look(row)}</li>`).join("")}</ul></section>`); }).join("") + when(found.unknown.length, `<section class="group"><h2>高さを測れていないもの</h2><p class="note">外の地面からの高さが分からないので、重さを決めていません。室内のドアも入ります。</p><ul class="notes">${found.unknown.map((row) => `<li><b>${Model.things[row.thing].name}</b>${look(row)}</li>`).join("")}</ul></section>`) : '<p class="empty">測った窓とドアが、まだありません。</p>';
    return frame("manage", `${top(one, "防犯", "窓とドアを、外の地面や足場からの高さで分けています。鍵、雨戸、面格子、上の階の足場は見ていないので、「低」でも安全とは限りません。")}${body}`);
  }

  return { manage, property, create, photos, gallery, docs, security, top };
})();
