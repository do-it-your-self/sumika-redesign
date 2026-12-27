// View：ログインとアカウントの画面。どれも同じ形にする。
const AccountViews = (() => {
  const S = Model.state, { esc, act, when } = Views;
  const page = (title, form, body) => `<main class="login" id="main"><form data-form="${form}" novalidate><p class="logo">sumika</p><h1>${title}</h1>${body}<p class="note">これは試作です。入れたものは、どこにも送りません。</p></form></main>`;
  const mail = () => `<label class="field"><span>メールアドレス</span><input name="mail" type="email" value="${esc(S.mail)}" autocomplete="off"></label>`;
  const show = '<label class="check"><input type="checkbox" data-show><span>パスワードを表示する</span></label>';
  // 決まりは、間違えてから知らせず、打っている間に満たしたかを見せる
  const newPass = (label) => `<label class="field"><span>${label}</span><input name="pass" type="password" data-rules autocomplete="off"></label><ul class="rules"><li data-rule="long">8文字以上</li><li data-rule="small">英語の小文字を入れる</li></ul>${show}`;
  const code = () => `<p>${esc(S.mail)} に、6けたの数字を送りました。</p><label class="field"><span>メールに書かれた数字</span><input name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label>`;
  const again = `<p class="acts"><button type="button" class="plain" ${act("resend")}>もう一度送る</button><button type="button" class="plain" ${act("mailagain")}>メールアドレスを直す</button></p>`;
  const toLogin = '<p class="acts"><a class="plain" href="#login">ログインに戻る</a></p>';

  const login = () => page("ログイン", "login", `${mail()}<label class="field"><span>パスワード</span><input name="pass" type="password" autocomplete="off"></label>${show}<button class="go">ログインする</button><p class="acts"><a class="plain" href="#reset">パスワードを忘れた</a><a class="plain" href="#signup">アカウントを作る</a></p>`);
  function signup() {
    if (S.sent) return page("メールを確かめる", "code", `${code()}<button class="go">確かめてログインする</button>${again}`);
    return page("アカウントを作る", "signup", `${mail()}${newPass("パスワード")}<button class="go">メールに数字を送る</button>${toLogin}`);
  }
  function reset() {
    if (S.sent) return page("新しいパスワードを決める", "newpass", `${code()}${newPass("新しいパスワード")}<button class="go">決めてログインする</button>${again}`);
    return page("パスワードを忘れた", "reset", `<p>アカウントのメールアドレスに、決め直すための数字を送ります。</p>${mail()}<button class="go">メールに数字を送る</button>${toLogin}`);
  }
  return { login, signup, reset };
})();
