// Controller：ログインとアカウント。試作なので、どこにも送らずに次の画面へ進む。
(() => {
  const { S, $, acts, forms, redraw, toast, showError } = App;
  const RULES = { long: (text) => text.length >= 8, small: (text) => /[a-z]/.test(text) };
  // 誤りがあれば、後ろの欄から順に出して、最初の誤りの欄に戻る
  function check(form, wrong) {
    const found = wrong.filter(([name, test]) => form.elements[name] && !test(form.elements[name].value.trim()));
    for (const [name, , text] of found.reverse()) showError(form.elements[name], text);
    return !found.length;
  }
  const MAIL = ["mail", (text) => /^\S+@\S+\.\S+$/.test(text), "メールアドレスを、最後まで入れてください"];
  const NEW = ["pass", (text) => Object.values(RULES).every((rule) => rule(text)), "下の2つを満たすようにしてください"];
  const CODE = ["code", (text) => /^\d{6}$/.test(text), "6けたの数字を入れてください"];
  function send(form) { S.mail = form.elements.mail.value.trim(); S.sent = true; redraw(); $('[name="code"]').focus(); }
  function enter(text) { location.hash = "home"; setTimeout(() => toast(text), 50); }
  Object.assign(forms, {
    login(form) { if (check(form, [MAIL, ["pass", Boolean, "パスワードを入れてください"]])) enter("ログインしました"); },
    signup(form) { if (check(form, [MAIL, NEW])) send(form); },
    reset(form) { if (check(form, [MAIL])) send(form); },
    code(form) { if (check(form, [CODE])) enter("アカウントを作って、ログインしました"); },
    newpass(form) { if (check(form, [CODE, NEW])) enter("パスワードを決め直して、ログインしました"); },
  });
  acts.resend = () => toast("もう一度送りました");
  acts.mailagain = () => { S.sent = false; redraw(); $('[name="mail"]').focus(); };
  document.addEventListener("input", ({ target }) => {
    if (!("rules" in target.dataset)) return;
    for (const one of document.querySelectorAll("[data-rule]")) one.classList.toggle("met", RULES[one.dataset.rule](target.value));
  });
})();
