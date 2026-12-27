// View：家の中を見る画面。絵の上に、いつも同じ場所で操作を出す。
const HouseView = (() => {
  const { esc, act, when, pressed } = Views;
  const see = { home: 1, room: "LDK", x: 1200, y: 540, zoom: 1, thing: "", panel: "", question: "", about: "", mode: "look", strokes: [], mapOpen: true, floor: 0, moved: false, knows: false, from: ["", ""] };

  const shell = () => `<main class="house" id="main"><h1 class="sr">${esc(Model.home(see.home).name)}の中</h1><svg id="stage" preserveAspectRatio="xMidYMid slice" ></svg>
<header class="over"><a class="back" href="#${see.from[0]}">${Draw.icon("back")}${see.from[1]}</a><p class="where" id="where"></p></header>
<div class="side"><div class="tools"><button class="onhouse only-sp" ${act("map")} id="mapbutton">地図</button><button class="onhouse" ${act("look")}>見え方</button></div><div id="mapbox"></div></div>
<div class="stick-pad only-sp" id="stick" aria-hidden="true"><i></i><span>歩く</span></div>
<div class="lower"><p class="tip" id="tip"></p><section id="panel" aria-live="polite"></section><div id="controls"></div></div></main>`;

  const scene = () => `${Draw.room(see.room)}<g id="memos">${Model.records().filter((one) => one.kind === "memo" && one.home === see.home && one.room === see.room).map((one) => `<path class="stroke old" d="${one.path}"/>`).join("")}</g><rect id="mark" class="mark" hidden/><g id="ink">${see.strokes.map((path) => `<path class="stroke" d="${path}"/>`).join("")}</g>`;
  const where = () => `<b>${esc(see.room)}</b>`;

  function mapbox() {
    if (!see.mapOpen) return `<button class="onhouse only-pc" ${act("map")}>地図を開く</button>`;
    const home = Model.home(see.home), close = `<button class="iconbutton" ${act("map")} aria-label="地図を閉じる">${Draw.icon("close")}</button>`;
    const floors = home.floors > 1 ? [...Array(home.floors).keys()].map((floor) => `<button ${act("floor", floor)} ${pressed(see.floor === floor)}>${floor + 1}階</button>`).join("") : "<b>地図</b>";
    const hint = home.rooms.some((room) => room.floor === see.floor) ? "部屋を押すと、そこへ移ります" : "この階の部屋は、まだ登録されていません";
    return `<div class="map"><div class="floors">${floors}${close}</div>${Draw.map(home, see.floor, see.room)}<p>${hint}</p></div>`;
  }

  // 下に出す物は、いつも 1 つだけ
  function panel() {
    const close = `<button class="iconbutton" ${act("shut")} aria-label="閉じる">${Draw.icon("close")}</button>`;
    if (see.panel === "thing") {
      const one = Model.things[see.thing];
      return `<div class="card"><div class="head"><h2>${one.name}</h2>${close}</div><dl class="sizes">${one.sizes.map(([name, size, gap]) => `<div><dt>${name}</dt><dd>${size}<small>${gap}</small></dd></div>`).join("")}</dl>${when(one.missing, `<p class="note">${one.missing}</p>`)}<div class="asks">${one.asks.map((text) => `<button class="sub" ${act("ask", text)}>${text}</button>`).join("")}</div></div>`;
    }
    if (see.panel === "answer") {
      const [text, why] = Model.answer(see.question);
      const next = (see.about ? Model.things[see.about].asks : Model.starters).filter((one) => one !== see.question);
      return `<div class="card"><div class="head"><h2>${esc(see.question)}</h2>${close}</div><p>${text}</p><p class="note">もとにしたもの：${why}。AI の答えなので、大事なことは不動産会社にも確かめてください。</p>${when(next.length, `<div class="asks">${next.map((one) => `<button class="sub" ${act("ask", one)}>${one}</button>`).join("")}</div>`)}</div>`;
    }
    return "";
  }

  function controls() {
    if (see.mode === "pen") {
      const drawn = see.strokes.length > 0;
      return `<div class="penbar"><button class="plain" ${act("pen", "off")}>やめる</button><button class="plain" ${act("unstroke")} ${when(!drawn, "disabled")}>${Draw.icon("undo")}1本消す</button><button class="sub" ${act("askhere")} ${when(!drawn, "disabled")}>ここについて聞く</button><button class="go" ${act("keep")} ${when(!drawn, "disabled")}>メモに残す</button></div>`;
    }
    const name = see.about && Model.things[see.about].name;
    return `<form class="askbar" data-form="ask"><button type="button" class="sub penbutton" ${act("pen", "on")}>${Draw.icon("pen")}<span>書く</span></button><div class="box">${when(name, `<button type="button" class="about" ${act("noabout")} aria-label="${name}についての質問をやめる">${name}${Draw.icon("close")}</button>`)}<input name="q" aria-label="質問" placeholder="${name ? "について聞く" : "この家について聞く"}" autocomplete="off" enterkeyhint="send"></div><button class="go">聞く</button></form>`;
  }
  function tip() {
    if (see.mode === "pen" && !see.strokes.length) return "気になる所を囲んだり、文字を書いたりしてください";
    if (see.mode === "look" && !see.knows) return "画面を引っぱると、まわりが見えます。物を押すと、大きさが分かります";
    return "";
  }
  // 見え方の設定。めったに使わないので、下の操作とは分ける
  const settings = (look) => `<h2>見え方</h2><label class="field"><span>目の高さ <output>${look.eye} cm</output></span><input type="range" name="eye" min="80" max="180" step="5" value="${look.eye}"></label><fieldset class="field"><legend>見回す速さ</legend><div class="seg">${["ゆっくり", "ふつう", "速い"].map((name) => `<button ${act("speed", name)} ${pressed(look.speed === name)}>${name}</button>`).join("")}</div></fieldset><div class="acts"><button class="sub" ${act("restart")}>最初の場所に戻る</button><button class="go" ${act("closesheet")}>閉じる</button></div>`;

  return { see, shell, scene, where, mapbox, panel, controls, tip, settings };
})();
