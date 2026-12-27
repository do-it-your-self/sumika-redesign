// Controller：押されたことを受けて Model を変え、View を描き直す。
// 画面ごとの操作は、ほかの controller-*.js が App.acts と App.forms に足す。
const App = (() => {
  const { see } = HouseView, S = Model.state;
  const app = document.getElementById("app"), sheet = document.getElementById("sheet"), toastBox = document.getElementById("toast");
  const $ = (selector) => document.querySelector(selector);
  const look = { eye: 150, speed: "ふつう" };
  let screen = "", arg = [], hash = "";
  Object.assign(S, { openDoc: 0, mail: "", sent: false });

  /* ---- 書きかけの登録は、画面を離れても残す ---- */
  const DRAFT = "sumika-hanabusa-draft";
  try { Object.assign(S.draft, JSON.parse(localStorage.getItem(DRAFT) ?? "{}")); } catch { /* 読めなければ、空から始める */ }
  function saveDraft() { try { localStorage.setItem(DRAFT, JSON.stringify(S.draft)); } catch { /* 残せなくても、入力は続けられる */ } }

  /* ---- 描き直す。押したボタンが作り直されても、選んだ所を失わない ---- */
  function refresh(place, html) {
    if (!place) return;
    const now = document.activeElement, held = place.contains(now) ? now : null;
    const key = held && (held.dataset.act ? `[data-act="${held.dataset.act}"][data-arg="${CSS.escape(held.dataset.arg)}"]` : held.name ? `[name="${held.name}"]` : held.dataset.find ? `[data-find="${held.dataset.find}"]` : "");
    place.innerHTML = html;
    if (key) place.querySelector(key)?.focus();
  }
  const PAGES = { home: Views.home, compare: Views.compare, records: Views.records, manage: ManageViews.manage, new: ManageViews.create, login: AccountViews.login, signup: AccountViews.signup, reset: AccountViews.reset };
  // どの物件の画面かを、アドレスの後ろに持つ画面
  const OF_HOME = { detail: Views.detail, property: ManageViews.property, photos: ManageViews.photos, docs: ManageViews.docs, security: ManageViews.security, rooms: MapViews.rooms, plans: MapViews.plans };
  for (const [name, view] of Object.entries(OF_HOME)) PAGES[name] = () => view(arg[0]);
  const redraw = () => refresh(app, PAGES[screen]());

  function route() {
    const [name, ...rest] = decodeURIComponent(location.hash.slice(1)).split("/");
    const next = name === "view" || PAGES[name] ? name : "home";
    if ((OF_HOME[next] || (next === "view" && rest[0])) && !Model.home(rest[0])) { location.replace("#home"); return; }
    const lost = takeEdit(), came = [hash, screen];
    if (next !== screen || rest[0] !== arg[0]) {
      Object.assign(S, { editing: "", errors: {}, openDoc: 0, sent: false });
      Object.assign(MapViews.desk, { floor: 0, room: 0, fresh: null });
      for (const one of Model.homes) one.docs = one.docs.filter((doc) => doc.title);
    }
    if (next === "view" && screen !== "view") see.from = BACK[came[1]] ? [came[0], BACK[came[1]]] : [`detail/${rest[0] || 1}`, "物件へ戻る"];
    // 入口のページから、選んだ状態で開けるようにする
    if (next === "compare" && rest[0]) S.compare = rest[0].split("-").map(Number).filter(Model.home).slice(0, 3);
    screen = next; arg = rest; hash = location.hash.slice(1);
    for (const one of document.querySelectorAll("dialog[open]")) one.close();
    document.body.className = `at-${screen}`;
    if (screen === "view") enterHouse(...arg);
    else { app.innerHTML = PAGES[screen](); scrollTo(0, 0); }
    if (parent !== window) parent.postMessage({ hanabusa: screen }, "*");
  }

  // 家の中から、来た画面へ戻る
  const BACK = { records: "メモへ戻る", security: "防犯へ戻る", property: "管理へ戻る", compare: "比べる画面へ戻る" };
  // 直しかけのまま別の画面へ移ったら、書いたものを取っておき、戻れるようにする
  function takeEdit() {
    const form = $('form[data-dirty]');
    if (!form) return;
    const from = hash, { form: kind, key } = form.dataset, values = [...new FormData(form)].filter(([, value]) => typeof value === "string");
    delete form.dataset.dirty;
    setTimeout(() => toast("直しかけの内容は、まだ保存していません", () => {
      location.hash = from;
      setTimeout(() => {
        if (kind === "part") S.editing = key; else S.openDoc = Number(key);
        redraw();
        const again = $(`form[data-form="${kind}"]`);
        for (const [name, value] of values) again.elements[name].value = value;
        again.dataset.dirty = "";
      }, 50);
    }, "続きを直す"));
  }

  /* ---- お知らせ。やり直せることは、先に聞かず「元に戻す」を出す ---- */
  let timer = 0, undo = null;
  function toast(text, back = null, label = "元に戻す") {
    undo = back;
    toastBox.innerHTML = `<span>${Views.esc(text)}</span>${Views.when(back, `<button data-act="undo" data-arg="">${label}</button>`)}`;
    toastBox.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { toastBox.hidden = true; }, back ? 9000 : 4500);
  }

  /* ---- 家の中 ---- */
  const START = { x: 1200, y: 540, zoom: 1 };
  const floorOf = (home, name) => home.rooms.find((room) => room.name === name)?.floor ?? 0;
  function enterHouse(id = "1", room = "", thing = "") {
    const home = Model.home(id || 1);
    room ||= home.rooms[0]?.name ?? "LDK";
    Object.assign(see, START, { home: home.id, room, thing: "", panel: "", about: "", mode: "look", strokes: [], floor: floorOf(home, room), mapOpen: innerWidth > 760 });
    app.innerHTML = HouseView.shell();
    drawHouse();
    if (Model.things[thing]) pickThing(thing);
  }
  function drawHouse() {
    $("#stage").innerHTML = HouseView.scene();
    $("#stage").setAttribute("aria-label", see.room);
    $("#where").innerHTML = HouseView.where();
    drawMap(); drawLower(); aim();
  }
  function drawMap() { refresh($("#mapbox"), HouseView.mapbox()); $("#mapbutton").setAttribute("aria-pressed", see.mapOpen); }
  function drawLower() {
    const text = HouseView.tip(), house = $(".house");
    house.dataset.mode = see.mode; house.dataset.panel = see.panel;
    $("#tip").textContent = text; $("#tip").hidden = !text;
    refresh($("#panel"), HouseView.panel()); refresh($("#controls"), HouseView.controls());
    mark();
  }
  // 絵の、見えている範囲。画面の形に合わせて、横にも縦にもはみ出さない
  function frame() {
    const { width, height } = $("#stage").getBoundingClientRect(), shape = width / height;
    const h = Math.min(1000 / see.zoom, 2400 / shape), w = h * shape;
    return { w, h, scale: height / h };
  }
  function aim() {
    if (!$("#stage")) return;
    const { w, h } = frame();
    see.x = Math.max(w / 2, Math.min(2400 - w / 2, see.x)); see.y = Math.max(h / 2, Math.min(1000 - h / 2, see.y));
    $("#stage").setAttribute("viewBox", `${see.x - w / 2} ${see.y - h / 2} ${w} ${h}`);
  }
  let sliding = 0;
  function slideTo(x) {
    cancelAnimationFrame(sliding);
    const from = see.x, begin = performance.now();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { see.x = x; aim(); return; }
    const step = (now) => { const t = Math.min(1, (now - begin) / 320); see.x = from + (x - from) * (1 - (1 - t) ** 3); aim(); if (t < 1) sliding = requestAnimationFrame(step); };
    sliding = requestAnimationFrame(step);
  }
  // 物の大きさ。印のまるや、窓の外の景色、カーテンは入れない
  function boxOf(thing) {
    const boxes = [...thing.children].filter((one) => one.matches("rect, polygon, path")).map((one) => one.getBBox());
    const x = Math.min(...boxes.map((one) => one.x)), y = Math.min(...boxes.map((one) => one.y));
    return { x, y, width: Math.max(...boxes.map((one) => one.x + one.width)) - x, height: Math.max(...boxes.map((one) => one.y + one.height)) - y };
  }
  function mark() {
    const box = $("#mark"), chosen = see.about && $(`#stage [data-thing="${see.about}"]`);
    if (!chosen) { box.setAttribute("hidden", ""); return; }
    const { x, y, width, height } = boxOf(chosen);
    for (const [name, value] of Object.entries({ x: x - 12, y: y - 12, width: width + 24, height: height + 24, rx: 16 })) box.setAttribute(name, value);
    box.removeAttribute("hidden");
  }
  function pickThing(id) {
    Object.assign(see, { thing: id, about: id, panel: "thing", knows: true });
    drawLower();
    const { x, width } = boxOf($(`#stage [data-thing="${id}"]`));
    // PC では左に説明、右に地図が出るので、物をそのあいだへ寄せる
    slideTo(x + width / 2 - (innerWidth > 760 ? 90 : 0));
  }
  function ask(text) {
    const question = text.trim();
    if (!question) { $('[name="q"]').focus(); return; }
    Object.assign(see, { question, panel: "answer", knows: true });
    Model.addRecord({ home: see.home, kind: "ask", room: see.room, thing: see.about, text: question });
    drawLower();
  }
  // 書いた線のまわりにある物を探す。無ければ、その部屋についての質問にする
  function thingInside() {
    const area = $("#ink").getBBox();
    const inside = [...document.querySelectorAll("#stage .thing")].map((one) => {
      const box = boxOf(one);
      const w = Math.min(area.x + area.width, box.x + box.width) - Math.max(area.x, box.x), h = Math.min(area.y + area.height, box.y + box.height) - Math.max(area.y, box.y);
      return { id: one.dataset.thing, share: w > 0 && h > 0 ? (w * h) / (area.width * area.height + box.width * box.height - w * h) : 0 };
    }).sort((a, b) => b.share - a.share)[0];
    return inside?.share > 0.15 ? inside.id : "";
  }

  /* ---- 押したとき ---- */
  const forms = {};
  const acts = {
    find(text) { const [key, value] = text.split("="); S.find[key] = value; refind(); },
    clear(key) { Model.clearCondition(key); const word = $("#word"); if (word) word.value = S.find.word; refind(); },
    filters() { openSheet(`<h2>条件を選ぶ</h2><div id="sheetfilters">${Views.filters()}</div><button class="go wide" data-act="closesheet" data-arg="" id="sheetcount"></button>`); countSheet(); },
    uncompare() { S.compare = []; redraw(); },
    kind(value) { S.recordKind = value; redraw(); },
    open(id) { S.openRecord = S.openRecord === Number(id) ? 0 : Number(id); redraw(); },
    forget(id) {
      const record = Model.records().find((one) => one.id === Number(id));
      Model.removeRecord(record.id); redraw();
      toast(record.kind === "memo" ? "メモを消しました" : "質問を消しました", () => { Model.putBack(record); redraw(); });
    },
    publish(id) {
      const one = Model.home(id); one.on = !one.on; redraw();
      toast(one.on ? `「${one.name}」を公開しました` : `「${one.name}」を非公開にしました`, () => { one.on = !one.on; redraw(); });
    },
    edit(key) { S.editing = key; redraw(); if (key) { const first = $(".part.open input"); first.focus(); first.closest(".part").scrollIntoView({ block: "nearest" }); } },
    deal(value) { S.draft.deal = value; saveDraft(); redraw(); },
    account() { openSheet('<h2>マイページ</h2><p>mihon@example.com でログインしています</p><div class="acts"><a class="sub" href="#login">ログアウトする</a><button class="go" data-act="closesheet" data-arg="">閉じる</button></div>'); },
    closesheet() { sheet.close(); },
    undo() { const back = undo; undo = null; toastBox.hidden = true; back?.(); },
    // 家の中
    pick(id) { if (see.mode === "look") pickThing(id); },
    shut() { Object.assign(see, { panel: "", about: "" }); drawLower(); },
    noabout() { see.about = ""; if (see.panel === "thing") see.panel = ""; drawLower(); $('[name="q"]').focus(); },
    ask,
    map() { see.mapOpen = !see.mapOpen; drawMap(); },
    floor(value) { see.floor = Number(value); drawMap(); },
    enter(room) { Object.assign(see, START, { room, panel: "", about: "", strokes: [], mode: "look", mapOpen: innerWidth > 760 && see.mapOpen }); drawHouse(); },
    look() { openSheet(HouseView.settings(look)); },
    speed(name) { look.speed = name; refresh(sheet.firstElementChild, HouseView.settings(look)); },
    restart() { sheet.close(); const home = Model.home(see.home), first = home.rooms[0]?.name ?? "LDK";
      acts.enter(first); see.floor = floorOf(home, first); drawMap(); },
    pen(value) { const lost = see.strokes; Object.assign(see, { mode: value === "on" ? "pen" : "look", strokes: [], panel: "", about: "", knows: true }); $("#ink").innerHTML = ""; drawLower(); if (value === "off" && lost.length) toast("書いた線を消しました", () => { if (screen !== "view") return; Object.assign(see, { mode: "pen", strokes: lost }); drawInk(); drawLower(); }); },
    unstroke() { see.strokes.pop(); drawInk(); drawLower(); },
    askhere() { const id = thingInside(); Object.assign(see, { mode: "look", strokes: [], about: id, thing: id, panel: id ? "thing" : "" }); drawInk(); drawLower(); $('[name="q"]').focus(); },
    keep() {
      const saved = Model.addRecord({ home: see.home, kind: "memo", room: see.room, thing: thingInside(), path: see.strokes.join("") });
      Object.assign(see, { mode: "look", strokes: [] }); drawHouse();
      toast("メモを残しました", () => { Model.removeRecord(saved.id); if (screen === "view") drawHouse(); });
    },
  };
  function drawInk() { $("#ink").innerHTML = see.strokes.map((path) => `<path class="stroke" d="${path}"/>`).join(""); }
  function openSheet(html) { sheet.innerHTML = `<div>${html}</div>`; sheet.showModal(); }
  function countSheet() { const button = $("#sheetcount"); if (button) button.textContent = `${Model.search().length}件を見る`; }
  function refind() { refresh($("#filters"), Views.filters()); refresh($("#sheetfilters"), Views.filters()); refresh($("#results"), Views.results()); countSheet(); }

  document.addEventListener("click", (event) => {
    if (event.target === sheet) { sheet.close(); return; }
    if (event.target.closest("label.file")) return;
    const button = event.target.closest("[data-act]");
    if (button && !button.disabled) acts[button.dataset.act](button.dataset.arg);
  });
  document.addEventListener("input", ({ target }) => {
    if (target.name) clearError(target);
    const editing = target.closest('[data-form="part"], [data-form="doc"]');
    if (editing && target.type !== "file") editing.dataset.dirty = "";
    if (target.dataset.find) { S.find[target.dataset.find] = target.type === "checkbox" ? target.checked : target.value; refind(); }
    if (target.dataset.compare) {
      const id = Number(target.dataset.compare);
      if (target.checked && S.compare.length === 3) { target.checked = false; toast("比べられるのは、3件までです"); return; }
      S.compare = target.checked ? [...S.compare, id] : S.compare.filter((one) => one !== id);
      refresh($("#tray"), Views.comparebar());
      if (screen === "detail" && target.checked) toast(S.compare.length > 1 ? "比べる物件に足しました" : "比べる物件に入れました。もう1件選ぶと、並べて見られます");
    }
    if ("diff" in target.dataset) { S.onlyDiff = target.checked; redraw(); $("[data-diff]").focus(); }
    if ("show" in target.dataset) $('[name="pass"]').type = target.checked ? "text" : "password";
    if (target.name === "eye") { look.eye = target.valueAsNumber; target.closest("label").querySelector("output").textContent = `${look.eye} cm`; see.y = 540 + (150 - look.eye) * 2; aim(); }
    if (target.closest('[data-form="create"]')) {
      S.draft[target.name] = target.value; saveDraft();
      // 直したら、その場で赤い印を外す
      delete S.errors[target.name];
    }
  });
  document.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target;
    if (form.dataset.form === "ask") ask(form.q.value);
    forms[form.dataset.form]?.(form);
    if (form.dataset.form === "part") savePart(form);
    if (form.dataset.form === "create") {
      const wrong = Model.checkDraft();
      if (wrong.length) { redraw(); $(`[name="${wrong[0]}"]`).focus(); return; }
      const on = event.submitter?.value !== "0", { name } = S.draft;
      Model.register(on); saveDraft(); location.hash = "manage";
      toast(`「${name}」を登録しました。${on ? "公開中です" : "まだ公開していません"}`);
    }
  });
  // 誤りは、その欄のすぐ下に出す
  function showError(input, text) {
    clearError(input);
    input.closest(".field").classList.add("bad"); input.closest(".field").insertAdjacentHTML("beforeend", `<em>${text}</em>`);
    input.setAttribute("aria-invalid", "true"); input.focus();
  }
  function clearError(input) {
    const field = input.closest(".bad");
    if (!field) return;
    field.classList.remove("bad"); field.querySelector("em")?.remove(); input.removeAttribute("aria-invalid");
  }
  function savePart(form) {
    const one = Model.home(arg[0]), before = { ...one }, next = {};
    for (const { name, value, inputMode } of form.querySelectorAll("input")) {
      if (!inputMode) { next[name] = value.trim(); continue; }
      const number = value.trim() === "" ? null : Number(value.replaceAll(",", ""));
      if (Number.isNaN(number)) {
        showError(form.elements[name], "数字だけで入れてください");
        return;
      }
      next[name] = number;
    }
    delete form.dataset.dirty;
    Object.assign(one, next); S.editing = ""; redraw();
    toast("保存しました", () => { Object.assign(one, before); redraw(); });
  }

  /* ---- 引っぱって見回す。少しも動かさずに離したら、押したことにする ---- */
  let drag = null;
  document.addEventListener("pointerdown", (event) => {
    const pad = event.target.closest("#stick");
    if (pad) { pad.setPointerCapture(event.pointerId); drag = { kind: "stick", pad, id: event.pointerId }; tilt(event); return; }
    const stage = event.target.closest("#stage");
    if (!stage || event.button) return;
    cancelAnimationFrame(sliding);
    drag = { kind: see.mode, stage, id: event.pointerId, x: event.clientX, y: event.clientY, from: [see.x, see.y], scale: frame().scale, moved: false };
    if (see.mode === "pen") { stage.setPointerCapture(event.pointerId); see.strokes.push(`M${point(event)}`); }
  });
  function point({ clientX, clientY }) { const { x, y } = new DOMPoint(clientX, clientY).matrixTransform($("#stage").getScreenCTM().inverse()); return `${Math.round(x)} ${Math.round(y)}`; }
  document.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    if (drag.kind === "stick") { tilt(event); return; }
    if (drag.kind === "pen") { see.strokes[see.strokes.length - 1] += `L${point(event)}`; drawInk(); return; }
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    if (!drag.moved) { drag.moved = true; drag.stage.setPointerCapture(event.pointerId); }
    const speed = { ゆっくり: 0.6, ふつう: 1, 速い: 1.6 }[look.speed] / drag.scale;
    see.x = drag.from[0] - dx * speed; see.y = drag.from[1] - dy * speed; aim();
  });
  function release() {
    if (drag?.kind === "stick") { drag.pad.firstElementChild.style.translate = ""; push.x = push.y = 0; }
    if (drag?.kind === "pen") {
      // 触れただけの点は、線にしない
      if (!see.strokes.at(-1).includes("L")) see.strokes.pop();
      drawInk(); drawLower();
    }
    if (drag?.moved && !see.knows) { see.knows = true; drawLower(); }
    drag = null;
  }
  document.addEventListener("pointerup", release);
  document.addEventListener("pointercancel", release);

  /* ---- 歩く。スティックと、矢印・WASD ---- */
  const push = { x: 0, y: 0 }, held = new Set();
  const KEYS = { ArrowUp: [0, 1], w: [0, 1], ArrowDown: [0, -1], s: [0, -1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
  let walking = false;
  function tilt({ clientX, clientY }) {
    const box = drag.pad.getBoundingClientRect(), x = clientX - box.x - box.width / 2, y = clientY - box.y - box.height / 2, far = Math.max(1, Math.hypot(x, y) / 34);
    drag.pad.firstElementChild.style.translate = `${x / far}px ${y / far}px`;
    push.x = x / far / 34; push.y = -y / far / 34; walk();
  }
  function walk() {
    if (walking) return;
    walking = true; let last = performance.now();
    const step = (now) => {
      const seconds = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now;
      const [x, y] = [...held].map((key) => KEYS[key]).reduce((sum, one) => [sum[0] + one[0], sum[1] + one[1]], [push.x, push.y]);
      if ((!x && !y) || screen !== "view") { walking = false; return; }
      see.x += x * 700 * seconds; see.zoom = Math.max(1, Math.min(1.9, see.zoom + y * 0.6 * seconds)); aim();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  document.addEventListener("keydown", (event) => {
    const { target, key } = event;
    if ((key === "Enter" || key === " ") && target.matches('g[role="button"]')) { event.preventDefault(); acts[target.dataset.act](target.dataset.arg); return; }
    if (screen !== "view" || sheet.open) return;
    if (key === "Escape" && see.panel) { acts.shut(); return; }
    if (target.matches("input")) return;
    if (KEYS[key] && see.mode === "look" && !event.ctrlKey && !event.metaKey) { 
      event.preventDefault();
      // 短く押しただけでも、少し動かす
      if (!held.has(key)) { see.x += KEYS[key][0] * 50; see.zoom = Math.max(1, Math.min(1.9, see.zoom + KEYS[key][1] * 0.06)); aim(); }
      held.add(key); walk();
    }
  });
  document.addEventListener("keyup", ({ key }) => held.delete(key));
  addEventListener("blur", () => held.clear());
  addEventListener("resize", aim);
  addEventListener("hashchange", route);
  // ほかのファイルが操作を足し終わってから始める
  addEventListener("DOMContentLoaded", route);
  return { S, $, acts, forms, redraw, refresh, toast, openSheet, showError, screen: () => screen, home: () => Model.home(arg[0]) };
})();
