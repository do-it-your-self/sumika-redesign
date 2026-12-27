// Model：データと、その計算。画面のことは知らない。
// 項目は sumika の今の API が返すものだけを使う（物件、費用、駅、会話、メモ、測った値）。
const Model = (() => {
  // 部屋の形は、上から見た図の上の点。図の大きさは、横 250、縦 300
  const FLOORS = [[["LDK", 0, 0, 150, 190], ["台所", 0, 190, 150, 110], ["玄関", 150, 30, 100, 90], ["洗面", 150, 210, 100, 90]], [["洋室1", 0, 60, 130, 110], ["洋室2", 130, 150, 120, 150]]];
  let nextId = 100;
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const ROOMS = (floors) => FLOORS.slice(0, floors).flatMap((rooms, floor) => rooms.map(([name, ...size]) => ({ id: nextId++, name, floor, outline: box(...size) })));

  const homes = [
    { id: 1, name: "緑が見えるデッキの家", address: "〇〇県〇〇市見本町 1-2", deal: "賃貸", price: 128000, fee: 0, deposit: 2, key: 1, layout: "3LDK", area: 98.5, station: "見本町", walk: 12, age: 12, facing: "南", movein: "相談", contract: "普通借家 2年", conditions: "ペット相談、子どもと入居できる", equipment: "追いだき、食洗機、床下収納、エアコン", cats: ["庭付き", "駐車場 2台"], art: "gable", pics: ["outside", "LDK", "台所"], floors: 2, rooms: ROOMS(2), plans: {}, docs: [], on: true },
    { id: 2, name: "見本町の平屋", address: "〇〇県〇〇市見本町 4-8", deal: "売却", price: 24800000, fee: null, deposit: null, key: null, layout: "2LDK", area: 72.3, station: "見本町", walk: 9, age: 21, facing: "南東", movein: "すぐ", contract: "", conditions: "", equipment: "システムキッチン、物置", cats: ["平屋"], art: "flat", pics: ["outside"], floors: 1, rooms: ROOMS(1), plans: {}, docs: [], on: true },
    { id: 3, name: "川沿いの二階建て", address: "〇〇県〇〇市川端 210", deal: "賃貸", price: 96000, fee: 3000, deposit: 1, key: 1, layout: "4DK", area: 88.1, station: "川端", walk: 18, age: 34, facing: "西", movein: "すぐ", contract: "普通借家 2年", conditions: "2人で入居できる", equipment: "ガスコンロ、押入れ", cats: [], art: "", pics: [], floors: 2, rooms: [], plans: {}, docs: [], on: true },
    { id: 4, name: "公園前のマンション 302", address: "〇〇県〇〇市公園通 3-1", deal: "賃貸", price: 89000, fee: 6000, deposit: 1, key: 0, layout: "2LDK", area: 58.4, station: "見本町", walk: 5, age: 8, facing: "東", movein: "2027年2月", contract: "普通借家 2年", conditions: "ペット相談", equipment: "オートロック、宅配ボックス、エレベーター", cats: ["駅まで5分"], art: "block", pics: ["outside", "LDK", "玄関", "台所"], floors: 1, rooms: ROOMS(1), plans: {}, docs: [], on: true },
    { id: 5, name: "駅前通りの角部屋", address: "〇〇県〇〇市駅前 3-15", deal: "賃貸", price: null, fee: null, deposit: null, key: null, layout: "1LDK", area: 41.7, station: "", walk: null, age: null, facing: "", movein: "", contract: "", conditions: "", equipment: "", cats: [], art: "", pics: [], floors: 1, rooms: [], plans: {}, docs: [], on: false },
  ];

  const BLANK = { ...homes[4], fee: null, deposit: null, key: null };
  // 資料。間取り図に使う画像も、ここから選ぶ
  homes[0].docs = [
    { id: 1, title: "間取り図", note: "", files: [{ name: "間取り図 1階.png", plan: 0 }, { name: "間取り図 2階.png", plan: 1 }] },
    { id: 2, title: "設備の一覧", note: "LDK のエアコンと食洗機は、そのまま使えます。", files: [{ name: "設備の一覧.pdf" }] },
    { id: 3, title: "ごみの出し方", note: "燃えるごみは、火曜と金曜の朝 8 時まで。", files: [] },
  ];
  homes[0].plans = { 0: { file: "間取り図 1階.png", from: [0, 0], to: [250, 300] } };
  homes[1].docs = [{ id: 4, title: "建物の図面", note: "", files: [{ name: "図面.pdf" }] }];
  homes[3].docs = [{ id: 5, title: "管理規約", note: "", files: [{ name: "管理規約.pdf" }] }, { id: 6, title: "間取り図", note: "", files: [{ name: "302号室.png", plan: 0 }] }];

  // 防犯の指摘。重さと根拠は、今の API が測った値から出す
  const security = {
    1: { notes: [
      { thing: "window", room: "LDK", level: "高", text: "デッキから、そのまま手が届く大きな窓です。補助の鍵を付けるか、雨戸を閉める習慣があると安心です。", evidence: ["外の地面から下端まで約 0.42 m", "幅約 2.94 m"] },
      { thing: "kwindow", room: "台所", level: "中", text: "地面から届く高さです。面格子があるか、確かめてください。", evidence: ["外の地面から下端まで約 1.38 m", "幅約 0.90 m"] },
      { thing: "entrance", room: "玄関", level: "中", text: "鍵が 2 つあるか、確かめてください。", evidence: ["外の地面から下端まで約 0.18 m", "幅約 0.86 m、高さ約 2.10 m"] },
    ], unknown: [{ thing: "door", room: "LDK" }] },
  };

  // 内見で押せる物。大きさは「測った値」（facts）から出す
  const things = {
    window: { name: "デッキへ出る窓", room: "LDK", sizes: [["幅", "2.94 m", "±0.18"]], missing: "高さは、下がソファに隠れていて測れていません", asks: ["カーテンの幅はどのくらい要る？", "前に家具を置ける？"] },
    aircon: { name: "エアコン", room: "LDK", sizes: [["幅", "0.80 m", "±0.05"]], missing: "", asks: ["最初から付いている？"] },
    sofa: { name: "ソファ", room: "LDK", sizes: [["幅", "1.86 m", "±0.10"], ["奥行き", "0.82 m", "±0.09"]], missing: "", asks: ["同じ所に2 mのソファは入る？"] },
    table: { name: "机", room: "LDK", sizes: [["幅", "1.40 m", "±0.06"], ["高さ", "0.71 m", "±0.03"]], missing: "", asks: ["4人で座れる？"] },
    door: { name: "廊下へのドア", room: "LDK", sizes: [["幅", "0.78 m", "±0.04"], ["高さ", "2.01 m", "±0.05"]], missing: "", asks: ["冷蔵庫は通る？"] },
    fridge: { name: "冷蔵庫を置く所", room: "台所", sizes: [["幅", "0.74 m", "±0.05"]], missing: "奥行きは、まだ測れていません", asks: ["幅 68 cmの冷蔵庫は入る？"] },
    sink: { name: "流し台", room: "台所", sizes: [["幅", "2.55 m", "±0.08"], ["高さ", "0.85 m", "±0.03"]], missing: "", asks: ["食洗機は付いている？"] },
    kwindow: { name: "台所の窓", room: "台所", sizes: [["幅", "0.90 m", "±0.05"]], missing: "", asks: ["開けられる？"] },
    entrance: { name: "玄関のドア", room: "玄関", sizes: [["幅", "0.86 m", "±0.04"], ["高さ", "2.10 m", "±0.05"]], missing: "", asks: ["ベビーカーは通る？"] },
    shoes: { name: "靴の棚", room: "玄関", sizes: [["幅", "1.20 m", "±0.06"]], missing: "", asks: ["何足くらい入る？"] },
  };

  // 答えは見本。why は、答えのもとになったもの
  const replies = {
    "カーテンの幅はどのくらい要る？": ["窓の幅は約 2.94 m です。左右に少しずつ足して、3.1 m くらいのレールとカーテンが目安です。", "測った幅から計算"],
    "前に家具を置ける？": ["床の近くまで開く窓なので、前に置くとデッキへ出にくくなります。低い家具を端に寄せるなら置けます。", "画面を見て判断"],
    "最初から付いている？": ["設備の一覧に、LDK のエアコンが載っています。", "資料「設備の一覧」"],
    "同じ所に2 mのソファは入る？": ["今のソファは幅が約 1.86 m です。右の壁まで約 0.5 m 空いているので、2 m でも置けそうです。", "測った幅から計算"],
    "4人で座れる？": ["幅が約 1.40 m あるので、向かい合わせで 4 人座れます。", "測った幅から判断"],
    "冷蔵庫は通る？": ["ドアの幅は約 0.78 m です。幅 70 cm くらいまでの冷蔵庫なら通せます。", "測った幅から計算"],
    "幅 68 cmの冷蔵庫は入る？": ["置く所の幅は約 0.74 m（±0.05）です。68 cm なら入りますが、左右のすき間は 3 cm ほどです。", "測った幅から計算"],
    "食洗機は付いている？": ["設備の一覧に、食洗機が載っています。", "資料「設備の一覧」"],
    "開けられる？": ["左右に開く窓です。網戸も付いています。", "画面を見て判断"],
    "ベビーカーは通る？": ["ドアの幅は約 0.86 m です。ふつうのベビーカー（幅 60 cm 以下）なら通れます。", "測った幅から計算"],
    "何足くらい入る？": ["棚は 5 段で、1 段に 5 足ほどです。25 足くらいが目安です。", "画面を見て判断"],
    "この部屋の広さは？": ["LDK は約 18.6 畳です。台所は別に約 11 m² あります。", "部屋の地図"],
    "ごみはいつ出せる？": ["燃えるごみは火曜と金曜の朝 8 時までです。", "資料「ごみの出し方」"],
    "日当たりはいい？": ["大きな窓が南を向いています。前が庭なので、昼は日が入りやすい家です。", "物件の情報"],
  };
  const starters = ["この部屋の広さは？", "日当たりはいい？", "ごみはいつ出せる？"];

  let records = [
    { id: 1, home: 1, kind: "ask", room: "LDK", thing: "window", text: "カーテンの幅はどのくらい要る？", at: "12月25日 15:12" },
    { id: 2, home: 1, kind: "memo", room: "LDK", thing: "window", at: "12月25日 15:20", path: "M745 170C1000 120 1330 130 1420 220C1450 480 1420 690 1380 730C1100 760 820 750 750 700C720 500 715 300 760 165" },
    { id: 3, home: 1, kind: "ask", room: "台所", thing: "fridge", text: "幅 68 cmの冷蔵庫は入る？", at: "12月24日 20:40" },
    { id: 4, home: 1, kind: "memo", room: "台所", thing: "fridge", at: "12月24日 20:48", path: "M300 250C420 200 610 210 640 300C660 520 650 760 600 800C480 830 330 820 300 760C270 560 270 380 310 245" },
    { id: 5, home: 4, kind: "ask", room: "玄関", thing: "entrance", text: "ベビーカーは通る？", at: "12月22日 11:05" },
  ];
  let nextRecord = 6;

  const none = { word: "", deal: "", max: "", rooms: "", pet: false, sort: "new" };
  const state = {
    find: { ...none }, compare: [], onlyDiff: false,
    recordKind: "all", openRecord: 1, editing: "",
    draft: { name: "", address: "", layout: "", area: "", deal: "賃貸", price: "", scan: "" }, errors: {},
  };

  const home = (id) => homes.find((one) => one.id === Number(id));
  const yen = (value) => value.toLocaleString("ja-JP") + "円";
  // 毎月いくら払うか。家賃と管理費を足す
  const monthly = (one) => (one.price ?? 0) + (one.fee ?? 0);
  // 入るときに払うお金の目安。敷金・礼金と、最初の月の分
  const upfront = (one) => one.price * (one.deposit + one.key) + monthly(one);

  // まだ入っていない値は、空の文字にする
  const stationOf = (one) => (one.station ? `${one.station}駅 徒歩${one.walk ?? "—"}分` : "");
  const ageOf = (one) => (one.age === null ? "" : `築${one.age}年`);
  const basics = (one) => [one.layout, `${one.area} m²`, stationOf(one)].filter(Boolean).join("・");
  const hasUpfront = (one) => one.deal === "賃貸" && one.price !== null && one.deposit !== null && one.key !== null;

  function priceOf(one) {
    if (one.price === null) return { lead: one.deal, main: "価格は未定", note: "" };
    if (one.deal === "売却") return { lead: "売却", main: (one.price / 10000).toLocaleString("ja-JP") + "万円", note: "" };
    let note = "管理費なし";
    if (one.fee) note = `家賃 ${yen(one.price)} ＋ 管理費 ${yen(one.fee)}`;
    return { lead: "毎月", main: yen(monthly(one)), note };
  }

  function search() {
    const { word, deal, max, rooms, pet, sort } = state.find;
    const found = homes.filter((one) => {
      if (!one.on) return false;
      if (word && ![one.name, one.address, one.station, one.layout, ...one.cats].join(" ").includes(word.trim())) return false;
      if (deal && one.deal !== deal) return false;
      if (max && (one.deal !== "賃貸" || one.price === null || monthly(one) > Number(max))) return false;
      if (rooms && Number(one.layout[0]) < Number(rooms)) return false;
      return !pet || one.conditions.includes("ペット");
    });
    const by = { new: (a, b) => a.id - b.id, area: (a, b) => b.area - a.area, walk: (a, b) => a.walk - b.walk,
      // 毎月の家賃と、買う値段は比べられないので、賃貸を先に並べる
      price: (a, b) => (a.deal === b.deal ? monthly(a) - monthly(b) : a.deal === "賃貸" ? -1 : 1) };
    return found.sort(by[sort]);
  }

  // いま効いている条件。1 つずつ外せるように、名前と項目を返す
  function conditions() {
    const { word, deal, max, rooms, pet } = state.find;
    const list = [];
    if (word) list.push(["word", `「${word}」`]);
    if (deal) list.push(["deal", deal]);
    if (max) list.push(["max", `毎月 ${Number(max) / 10000}万円まで`]);
    if (rooms) list.push(["rooms", `${rooms}部屋以上`]);
    if (pet) list.push(["pet", "ペット相談"]);
    return list;
  }
  function clearCondition(key) {
    if (key) state.find[key] = none[key];
    else state.find = { ...none, sort: state.find.sort };
  }

  // 比べる表の行。[見出し, 物件から値を作る関数]
  const compareRows = [
    ["毎月／価格", (one) => priceOf(one).main],
    ["入るときの目安", (one) => (hasUpfront(one) ? yen(upfront(one)) : "—")],
    ["間取り", (one) => one.layout],
    ["広さ", (one) => `${one.area} m²`],
    ["駅から", (one) => stationOf(one) || "—"],
    ["築年数", (one) => ageOf(one) || "—"],
    ["向き", (one) => one.facing || "—"],
    ["入居", (one) => one.movein || "—"],
    ["契約", (one) => one.contract || "—"],
    ["条件", (one) => one.conditions || "—"],
    ["設備", (one) => one.equipment || "—"],
  ].map(([label, read]) => ({ label, read }));

  // 物件の管理：まだ入っていない物。次に何をすればよいかを出す
  function gaps(one) {
    const list = [];
    if (one.price === null) list.push("価格");
    if (!one.pics.length) list.push("写真");
    if (!one.station) list.push("駅");
    if (!one.rooms.length) list.push("部屋の名前");
    if (!one.docs.length) list.push("資料");
    return list;
  }

  /* ---- 部屋と間取り図 ---- */
  // 同じ名前があれば、後ろに番号を付ける
  function freeName(one, name) {
    const used = one.rooms.map((room) => room.name);
    if (!used.includes(name)) return name;
    let count = 2;
    while (used.includes(name + count)) count += 1;
    return name + count;
  }
  function addRoom(one, floor, name, outline) {
    const room = { id: nextId++, name: freeName(one, name), floor, outline };
    one.rooms = [...one.rooms, room];
    return room;
  }
  const newDoc = (title, files, note = "") => ({ id: nextId++, title, note, files });
  const images = (one) => one.docs.flatMap((doc) => doc.files).filter((file) => /\.(png|jpe?g|webp)$/i.test(file.name));
  // 資料から消した画像は、地図にも出さない
  function planOn(one, floor) {
    const plan = one.plans[floor], file = plan && images(one).find((image) => image.name === plan.file);
    return file ? { ...plan, image: file, height: file.ratio ? 250 * file.ratio : 300 } : null;
  }
  // 画像の 2 点が、図の 2 点に重なるように置く。今の API の保存の形（離れた 2 か所）と同じ考え方
  function placing([p, q], [from, to]) {
    const ix = q[0] - p[0], iy = q[1] - p[1], fx = to[0] - from[0], fy = to[1] - from[1], long = ix * ix + iy * iy;
    const along = (fx * ix + fy * iy) / long, across = (fy * ix - fx * iy) / long;
    return [along, across, -across, along, from[0] - along * p[0] + across * p[1], from[1] - across * p[0] - along * p[1]];
  }
  const through = ([a, b, c, d, e, f], [x, y]) => [a * x + c * y + e, b * x + d * y + f];
  const planCorners = (plan) => [[0, 0], [250, 0], [250, plan.height], [0, plan.height]];
  const planMatrix = (plan) => placing([[0, 0], [250, plan.height]], [plan.from, plan.to]);

  const answer = (question) => replies[question] ?? ["これは試作なので、用意した質問にだけ答えます。下の例から選んでみてください。", "試作の返事"];
  function addRecord(record) {
    const saved = { id: nextRecord++, at: "いま", ...record };
    records = [saved, ...records];
    return saved;
  }
  const removeRecord = (id) => { records = records.filter((one) => one.id !== id); };
  const putBack = (record) => { records = [record, ...records].sort((a, b) => b.id - a.id); };

  function checkDraft() {
    const { name, address, layout, area, price, scan } = state.draft;
    const errors = {};
    if (!name.trim()) errors.name = "物件の名前を入れてください";
    if (!address.trim()) errors.address = "住所を入れてください";
    if (!/^\d+[SLDKR]+$/i.test(layout.trim())) errors.layout = "「2LDK」のように入れてください";
    if (!(Number(area) > 0)) errors.area = "広さを数字で入れてください（例：64.8）";
    if (price && !/^[\d,]+$/.test(price)) errors.price = "数字だけで入れてください（例：98000）";
    if (!scan) errors.scan = "内見に使うスキャンを選んでください";
    state.errors = errors;
    return Object.keys(errors);
  }
  function register(on) {
    const { name, address, layout, area, deal, price, scan } = state.draft;
    const amount = price ? Number(price.replaceAll(",", "")) : null;
    homes.push({ ...BLANK, pics: [], rooms: [], plans: {}, docs: [], cats: [], id: homes.length + 1, name, address, layout: layout.toUpperCase(), area: Number(area), deal, price: amount, scan, on });
    state.draft = { name: "", address: "", layout: "", area: "", deal: "賃貸", price: "", scan: "" };
  }

  return { box, security, addRoom, freeName, newDoc, images, planOn, placing, through, planCorners, planMatrix, homes, things, starters, state, compareRows, home, yen, stationOf, ageOf, basics, hasUpfront, monthly, upfront, priceOf, search, conditions, clearCondition, gaps, answer, addRecord, removeRecord, putBack, checkDraft, register, records: () => records };
})();
