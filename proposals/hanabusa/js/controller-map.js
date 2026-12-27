// Controller：上から見た図の上で、部屋を囲む、角を動かす、間取り図を重ねる。
(() => {
  const { $, acts, forms, redraw, toast } = App, { desk } = MapViews;
  const drawing = () => ["rooms", "plans"].includes(App.screen());
  function drawMap() { const one = App.home(), map = $("#desk"); map.innerHTML = map.dataset.kind === "rooms" ? MapViews.roomsMap(one) : MapViews.plansMap(one); }

  /* ---- 変えたら、その場で保存する。間違えたら「元に戻す」 ---- */
  function keep(key, before, text) {
    const one = App.home();
    redraw();
    toast(text, () => { one[key] = before; desk.room = 0; desk.fresh = null; if (drawing()) redraw(); });
  }
  const roomOf = (id) => App.home().rooms.find((room) => room.id === Number(id));
  const changeRoom = (id, next) => { const one = App.home(); one.rooms = one.rooms.map((room) => (room.id === id ? { ...room, ...next } : room)); };
  const changePlan = (next) => { const one = App.home(); one.plans = { ...one.plans, [desk.floor]: next }; };

  function nameRoom(name) {
    const one = App.home(), before = one.rooms, room = Model.addRoom(one, desk.floor, name, desk.fresh);
    desk.fresh = null; desk.room = room.id;
    keep("rooms", before, `「${room.name}」を足しました`);
  }
  function startNaming(outline) {
    desk.fresh = outline; desk.room = 0; redraw();
    $(".naming button").focus({ preventScroll: true }); $(".naming").scrollIntoView({ block: "nearest" });
  }
  Object.assign(acts, {
    deskfloor(value) { Object.assign(desk, { floor: Number(value), room: 0, fresh: null }); redraw(); },
    pickroom(id) { desk.room = desk.room === Number(id) ? 0 : Number(id); redraw(); },
    nameroom: nameRoom,
    nofresh() { desk.fresh = null; redraw(); },
    addroom() { startNaming(Model.box(85, 110, 80, 80)); },
    droproom(id) { const one = App.home(), before = one.rooms, { name } = roomOf(id); one.rooms = before.filter((room) => room.id !== Number(id)); desk.room = 0; keep("rooms", before, `「${name}」を消しました`); },
    // はじめは、図の真ん中に少し小さく置く
    useplan(file) {
      const one = App.home(), before = one.plans, { ratio } = Model.images(one).find((image) => image.name === file), height = ratio ? 250 * ratio : 300, size = Math.min(0.8, 260 / height);
      const w = 125 * size, h = (height / 2) * size;
      changePlan({ file, from: [125 - w, 150 - h], to: [125 + w, 150 + h] });
      keep("plans", before, "間取り図を選びました。図を引っぱって合わせてください");
    },
    noplan() { const before = App.home().plans; changePlan(undefined); keep("plans", before, "この階の間取り図を外しました"); },
    turnplan() {
      const before = App.home().plans, plan = before[desk.floor], [x, y] = [(plan.from[0] + plan.to[0]) / 2, (plan.from[1] + plan.to[1]) / 2], turn = ([a, b]) => [x - (b - y), y + (a - x)];
      changePlan({ ...plan, from: turn(plan.from), to: turn(plan.to) }); keep("plans", before, "右へ90度回しました");
    },
  });
  forms.name = (form) => { const name = form.elements.name.value.trim(); if (name) nameRoom(name); else App.showError(form.elements.name, "名前を入れるか、上から選んでください"); };
  forms.rename = (form) => {
    const one = App.home(), before = one.rooms, room = roomOf(desk.room), name = form.elements.name.value.trim();
    if (!name) { App.showError(form.elements.name, "名前を入れてください"); return; }
    if (name === room.name) { desk.room = 0; redraw(); return; }
    changeRoom(room.id, { name: Model.freeName(one, name) });
    keep("rooms", before, "名前を変えました");
  };
  document.addEventListener("input", ({ target }) => { if (target.name === "clear") { desk.clear = target.valueAsNumber; drawMap(); } });

  /* ---- 引っぱる ---- */
  const locate = ({ clientX, clientY }) => { const { x, y } = new DOMPoint(clientX, clientY).matrixTransform($("#desk").getScreenCTM().inverse()); return [Math.round(x), Math.round(y)]; };
  // 家の外へは出さず、ほかの部屋の角と近ければ、そろえる
  function neat([x, y], skip = 0) {
    const near = App.home().rooms.filter((room) => room.floor === desk.floor && room.id !== skip).flatMap((room) => room.outline);
    const snap = (value, at, end) => { const found = near.map((point) => point[at]).concat(0, end).sort((a, b) => Math.abs(a - value) - Math.abs(b - value))[0]; return Math.abs(found - value) <= 6 ? found : Math.max(0, Math.min(end, value)); };
    return [snap(x, 0, 250), snap(y, 1, 300)];
  }
  // どこをつかんでいるかで、動かし方が変わる
  function pull(grab, start, now, first) {
    const [kind, text] = grab.split(":"), at = Number(text);
    if ($("#desk").dataset.kind === "rooms") {
      const outline = kind === "add" ? first.toSpliced(at + 1, 0, neat(now, desk.room)) : first.with(at, neat(now, desk.room));
      changeRoom(desk.room, { outline });
      return;
    }
    if (kind === "body") { const move = ([x, y]) => [x + now[0] - start[0], y + now[1] - start[1]]; changePlan({ ...first, from: move(first.from), to: move(first.to) }); return; }
    // 向かいの角は動かさない。この 2 点で、大きさと向きが決まる
    const plan = { ...Model.planOn(App.home(), desk.floor), ...first }, corners = Model.planCorners(plan), other = (at + 2) % 4, fixed = Model.through(Model.planMatrix(plan), corners[other]);
    if (Math.hypot(now[0] - fixed[0], now[1] - fixed[1]) < 60) return;
    const matrix = Model.placing([corners[other], corners[at]], [fixed, now]);
    changePlan({ ...first, from: Model.through(matrix, corners[0]), to: Model.through(matrix, corners[2]) });
  }
  const firstOf = () => ($("#desk").dataset.kind === "rooms" ? roomOf(desk.room)?.outline : App.home().plans[desk.floor]);
  let drag = null;
  document.addEventListener("pointerdown", (event) => {
    const map = event.target.closest("#desk");
    if (!map || event.button || desk.fresh) return;
    const grab = event.target.closest("[data-grab]")?.dataset.grab, room = event.target.closest("[data-room]")?.dataset.room;
    if (map.dataset.kind === "plans" && !grab) return;
    event.preventDefault(); map.setPointerCapture(event.pointerId);
    const one = App.home();
    drag = { id: event.pointerId, map, grab, room, start: locate(event), first: grab && firstOf(), key: map.dataset.kind, before: one[map.dataset.kind], moved: false };
  });
  document.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    const now = locate(event);
    if (!drag.moved && Math.hypot(now[0] - drag.start[0], now[1] - drag.start[1]) < 5) return;
    drag.moved = true;
    if (drag.grab) { pull(drag.grab, drag.start, now, drag.first); drawMap(); return; }
    if (drag.room) return;
    const [a, b] = [neat(drag.start), neat(now)];
    drag.shape = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])];
    drag.map.querySelector(".drawing")?.remove();
    drag.map.insertAdjacentHTML("beforeend", `<polygon class="fresh drawing" points="${Draw.outlineOf(Model.box(...drag.shape))}"/>`);
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const { grab, room, moved, shape, key, before } = drag;
    drag = null;
    if (grab) { if (moved) keep(key, before, "保存しました"); return; }
    if (!moved) { desk.room = Number(room ?? 0); redraw(); return; }
    if (shape && shape[2] >= 20 && shape[3] >= 20) { startNaming(Model.box(...shape)); return; }
    drawMap();
    if (!room) toast("もう少し大きく囲んでください");
  }
  document.addEventListener("pointerup", release);
  document.addEventListener("pointercancel", () => { if (!drag) return; App.home()[drag.key] = drag.before; drag = null; redraw(); });

  // 引っぱれない人のために、丸を選んで矢印キーでも動かせる
  const STEP = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
  document.addEventListener("keydown", (event) => {
    const grab = event.target.dataset?.grab, step = STEP[event.key];
    if (!grab || !step) return;
    event.preventDefault();
    const map = $("#desk"), key = map.dataset.kind, before = App.home()[key], first = firstOf(), at = Number(grab.split(":")[1]);
    let start = [0, 0];
    if (key === "rooms" && grab.startsWith("corner")) start = first[at];
    if (key === "rooms" && grab.startsWith("add")) { const next = first[(at + 1) % first.length]; start = [(first[at][0] + next[0]) / 2, (first[at][1] + next[1]) / 2]; }
    if (key === "plans" && grab !== "body") { const plan = Model.planOn(App.home(), desk.floor); start = Model.through(Model.planMatrix(plan), Model.planCorners(plan)[at]); }
    pull(grab, start, [start[0] + step[0], start[1] + step[1]], first);
    keep(key, before, "保存しました");
    const next = grab.startsWith("add") ? `corner:${at + 1}` : grab;
    $(`[data-grab="${next}"]`)?.focus();
  });
})();
