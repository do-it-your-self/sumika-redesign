// Controller：写真と資料。選んだファイルは、この画面の中で見せるだけで、どこにも送らない。
(() => {
  const { S, $, acts, forms, redraw, toast } = App;
  const gallery = $("#gallery");
  const IMAGE = ["image/jpeg", "image/png", "image/webp"], MB = 1024 * 1024;

  /* ---- 写真 ---- */
  let show = null, index = 0;
  function drawGallery() { App.refresh(gallery, ManageViews.gallery(show, index)); }
  Object.assign(acts, {
    gallery(text) { const [id, at] = text.split("/"); show = Model.home(id); index = Number(at); gallery.innerHTML = ManageViews.gallery(show, index); gallery.showModal(); },
    turn(step) { index = (index + Number(step) + show.pics.length) % show.pics.length; drawGallery(); },
    closegallery() { gallery.close(); },
    dropphoto(at) {
      const one = App.home(), before = one.pics;
      one.pics = before.filter((_, i) => i !== Number(at)); redraw();
      toast("写真を消しました", () => { one.pics = before; redraw(); });
    },
  });
  gallery.addEventListener("keydown", ({ key }) => { if (show.pics.length > 1 && key === "ArrowLeft") acts.turn(-1); if (show.pics.length > 1 && key === "ArrowRight") acts.turn(1); });
  // スマホでは、横に払っても次の写真へ移る
  let from = null;
  gallery.addEventListener("pointerdown", (event) => { from = event.clientX; });
  gallery.addEventListener("pointerup", (event) => { const far = event.clientX - from; if (show.pics.length > 1 && Math.abs(far) > 60) acts.turn(far > 0 ? -1 : 1); });

  function addPhotos(files) {
    const one = App.home(), before = one.pics, fine = files.filter((file) => IMAGE.includes(file.type) && file.size <= 20 * MB), room = 20 - before.length;
    one.pics = [...before, ...fine.slice(0, room).map((file) => ({ url: URL.createObjectURL(file) }))];
    const added = one.pics.length - before.length, left = files.length - added;
    redraw();
    const why = left ? `${left}枚は足せませんでした（画像だけ、1枚 20 MB まで、全部で 20枚まで）` : "";
    toast([added ? `${added}枚を足しました` : "", why].filter(Boolean).join("。"), added ? () => { one.pics = before; redraw(); } : null);
  }

  /* ---- 資料 ---- */
  const KINDS = /\.(pdf|png|jpe?g|webp)$/i;
  // 画像は、縦と横の比も読んでおく。間取り図として重ねるときに使う
  async function read(file) {
    if (!IMAGE.includes(file.type)) return { name: file.name };
    const url = URL.createObjectURL(file), image = new Image();
    image.src = url;
    try { await image.decode(); } catch { return { name: file.name }; }
    return { name: file.name, url, ratio: image.naturalHeight / image.naturalWidth };
  }
  async function accept(files) {
    const fine = files.filter((file) => KINDS.test(file.name));
    if (!fine.length) toast("足せるのは、PDF と画像（JPEG、PNG、WebP）だけです");
    return Promise.all(fine.map(read));
  }
  function change(one, next, text) {
    const before = one.docs;
    one.docs = next; redraw();
    toast(text, () => { one.docs = before; redraw(); });
  }
  const openDoc = () => App.home().docs.find((doc) => doc.id === S.openDoc);
  // ファイルを足したり外したりする前に、打っていた文字を取っておく
  function withText() { const form = $('[data-form="doc"]'); return { ...openDoc(), title: form.title.value.trim(), note: form.note.value }; }
  const replace = (one, doc) => one.docs.map((old) => (old.id === doc.id ? doc : old));

  async function addDocs(files) {
    const one = App.home(), read = await accept(files);
    if (read.length) change(one, [...read.map((file) => Model.newDoc(file.name.replace(KINDS, ""), [file])), ...one.docs], `資料を${read.length}件足しました`);
  }
  async function addFiles(files) {
    const one = App.home(), doc = withText(), read = await accept(files);
    if (read.length) change(one, replace(one, { ...doc, files: [...doc.files, ...read] }), `ファイルを${read.length}件足しました`);
  }
  async function addPlan(files) {
    const one = App.home(), read = await accept(files);
    if (!read.length) return;
    one.docs = [Model.newDoc(read[0].name.replace(KINDS, ""), read), ...one.docs];
    acts.useplan(read[0].name);
  }
  Object.assign(acts, {
    opendoc(id) { S.openDoc = S.openDoc === Number(id) ? 0 : Number(id); redraw(); },
    writedoc() { const one = App.home(), doc = Model.newDoc("", []); one.docs = [doc, ...one.docs.filter((old) => old.title)]; S.openDoc = doc.id; redraw(); $('[data-form="doc"] [name="title"]').focus(); },
    dropdoc(id) { const one = App.home(); $('[data-form="doc"]').removeAttribute("data-dirty"); S.openDoc = 0; change(one, one.docs.filter((doc) => doc.id !== Number(id)), "資料を消しました"); },
    dropfile(at) { const one = App.home(), doc = withText(); change(one, replace(one, { ...doc, files: doc.files.filter((_, i) => i !== Number(at)) }), "ファイルを外しました"); },
  });
  forms.doc = (form) => {
    const one = App.home(), doc = withText();
    if (!doc.title) { App.showError(form.title, "資料の名前を入れてください"); return; }
    delete form.dataset.dirty; S.openDoc = 0;
    change(one, replace(one, doc), "保存しました");
  };

  /* ---- ファイルの受け取り。選んでも、引っぱってきてもよい ---- */
  const TAKE = { photo: addPhotos, doc: addDocs, more: addFiles, plan: addPlan };
  document.addEventListener("change", ({ target }) => { if (target.dataset.file && target.files.length) TAKE[target.dataset.file]([...target.files]); });
  const dropTo = () => ({ photos: addPhotos, docs: addDocs, plans: addPlan })[App.screen()];
  document.addEventListener("dragover", (event) => { if (dropTo()) { event.preventDefault(); document.body.classList.add("dropping"); } });
  document.addEventListener("dragleave", (event) => { if (!event.relatedTarget) document.body.classList.remove("dropping"); });
  document.addEventListener("drop", (event) => { if (!dropTo()) return; event.preventDefault(); document.body.classList.remove("dropping"); if (event.dataTransfer.files.length) dropTo()([...event.dataTransfer.files]); });
})();
