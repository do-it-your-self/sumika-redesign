// View：上から見た図の上で、部屋を囲んだり、間取り図を重ねたりする画面。
const MapViews = (() => {
  const { esc, act, when, pressed, frame } = Views;
  // floor：見ている階、room：選んだ部屋、fresh：囲んだばかりで名前がまだ無い形、clear：間取り図の濃さ
  const desk = { floor: 0, room: 0, fresh: null, clear: 60 };
  const NAMES = ["LDK", "台所", "洋室", "和室", "寝室", "玄関", "洗面", "浴室", "トイレ"];
  const VIEW = 'viewBox="-20 -20 290 340"';

  const floors = (one) => when(one.floors > 1, `<div class="seg floorpick">${[...Array(one.floors).keys()].map((floor) => `<button ${act("deskfloor", floor)} ${pressed(desk.floor === floor)}>${floor + 1}階</button>`).join("")}</div>`);
  const handle = (kind, [x, y], label) => `<g class="handle ${kind}" data-grab="${label[0]}" tabindex="0" role="button" aria-label="${label[1]}" transform="translate(${x} ${y})"><circle r="16" fill="transparent"/><circle class="dot" r="${kind === "add" ? 5 : 8}"/></g>`;

  /* ---- 部屋の名前 ---- */
  function roomsMap(one) {
    const here = one.rooms.filter((room) => room.floor === desk.floor), picked = here.find((room) => room.id === desk.room), plan = Model.planOn(one, desk.floor);
    const shapes = here.map((room) => { const [x, y] = Draw.middle(room.outline); return `<g class="shape" data-room="${room.id}" ${when(room === picked, 'data-picked=""')}><polygon points="${Draw.outlineOf(room.outline)}"/><text x="${x}" y="${y + 6}">${esc(room.name)}</text></g>`; }).join("");
    const grips = picked ? picked.outline.map((point, i) => { const next = picked.outline[(i + 1) % picked.outline.length]; return handle("add", [(point[0] + next[0]) / 2, (point[1] + next[1]) / 2], [`add:${i}`, "ここに角を足す"]); }).join("") + picked.outline.map((point, i) => handle("corner", point, [`corner:${i}`, `${i + 1}つ目の角。矢印キーで動かせます`])).join("") : "";
    return `${Draw.overhead(desk.floor)}${when(plan, plan && Draw.placedPlan(plan, 'opacity=".45"'))}${shapes}${when(desk.fresh, desk.fresh && `<polygon class="fresh" points="${Draw.outlineOf(desk.fresh)}"/>`)}${grips}`;
  }
  function roomsList(one) {
    if (desk.fresh) return `<form class="naming" data-form="name"><h2>ここは、何の部屋ですか</h2><div class="names">${NAMES.map((name) => `<button type="button" class="sub" ${act("nameroom", name)}>${name}</button>`).join("")}</div><label class="field"><span>ほかの名前</span><div class="line"><input name="name" autocomplete="off"><button class="go">決める</button></div></label><button type="button" class="plain" ${act("nofresh")}>囲むのをやめる</button></form>`;
    const here = one.rooms.filter((room) => room.floor === desk.floor);
    return `${here.length ? `<ul class="records">${here.map((room) => { const open = room.id === desk.room; return `<li class="record"><button class="face" ${act("pickroom", room.id)} aria-expanded="${open}"><b>${esc(room.name)}</b></button>${when(open, `<form class="body" data-form="rename"><label class="field"><span>名前</span><div class="line"><input name="name" value="${esc(room.name)}" autocomplete="off"><button class="go">変える</button></div></label><p class="note">図の丸を引っぱると、形が変わります。</p><button type="button" class="plain" ${act("droproom", room.id)}>この部屋を消す</button></form>`)}</li>`; }).join("")}</ul>` : '<p class="note">この階には、まだ部屋がありません。</p>'}<button class="sub" ${act("addroom")}>囲まずに部屋を足す</button>`;
  }
  function rooms(id) {
    const one = Model.home(id);
    return frame("manage", `${ManageViews.top(one, "部屋の名前", "図の上で、部屋をななめに引っぱって囲んでください。変えたものは、その場で保存されます。")}<div class="deskbox"><div>${floors(one)}<svg id="desk" data-kind="rooms" ${VIEW} role="group" aria-label="上から見た${desk.floor + 1}階">${roomsMap(one)}</svg></div><div id="desklist">${roomsList(one)}</div></div>`);
  }

  /* ---- 間取り図 ---- */
  function plansMap(one) {
    const plan = Model.planOn(one, desk.floor);
    if (!plan) return Draw.overhead(desk.floor);
    const matrix = Model.planMatrix(plan), corners = Model.planCorners(plan).map((point) => Model.through(matrix, point));
    return `${Draw.overhead(desk.floor)}<g data-grab="body" class="sheet" tabindex="0" role="button" aria-label="間取り図。矢印キーで動かせます">${Draw.placedPlan(plan, `opacity="${desk.clear / 100}"`)}<polygon points="${Draw.outlineOf(corners)}"/></g>${corners.map((point, i) => handle("corner", point, [`corner:${i}`, "角。矢印キーで、大きさと向きを変えられます"])).join("")}`;
  }
  function plansList(one) {
    const images = Model.images(one), plan = Model.planOn(one, desk.floor);
    if (!images.length) return `<p>間取り図の画像が、資料にまだありません。</p><label class="go file"><input type="file" class="sr" data-file="plan" accept=".jpg,.jpeg,.png,.webp">画像を選んで足す</label>`;
    return `<h2>${one.floors > 1 ? `${desk.floor + 1}階に` : ""}使う画像</h2><div class="papers">${images.map((image) => `<button ${act("useplan", image.name)} ${pressed(plan?.file === image.name)}>${Draw.planPicture(image)}<span>${esc(image.name)}</span></button>`).join("")}</div><label class="sub file"><input type="file" class="sr" data-file="plan" accept=".jpg,.jpeg,.png,.webp">ほかの画像を足す</label>
${when(plan, `<ol class="steps"><li>図を引っぱって、壁のところへ動かす</li><li>角の丸を引っぱって、大きさと向きを合わせる</li></ol><label class="field"><span>間取り図の濃さ</span><input type="range" name="clear" min="20" max="100" step="10" value="${desk.clear}"></label><div class="acts"><button class="sub" ${act("turnplan")}>${Draw.icon("turn")}右へ90度回す</button><button class="plain" ${act("noplan")}>この階では使わない</button></div>`)}<p class="note">選んだ画像は、内見する人にも見えます。</p>`;
  }
  function plans(id) {
    const one = Model.home(id);
    return frame("manage", `${ManageViews.top(one, "間取り図", "間取り図を家の図に重ねると、内見の地図に出ます。変えたものは、その場で保存されます。")}<div class="deskbox"><div>${floors(one)}<svg id="desk" data-kind="plans" ${VIEW} role="group" aria-label="上から見た${desk.floor + 1}階">${plansMap(one)}</svg></div><div id="desklist">${plansList(one)}</div></div>`);
  }
  return { desk, rooms, roomsMap, roomsList, plans, plansMap, plansList };
})();
