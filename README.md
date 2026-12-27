# sumika-redesign

[sumika](https://github.com/do-it-your-self/sumika) のデザイン案を、案ごとにフォルダーを分けて置くリポジトリです。

## 見かた

リポジトリをダウンロードして、直下の `index.html` をブラウザーで開くと、案を選べます。サーバーは要りません。

| 案 | 内容 |
| --- | --- |
| [furusawa](proposals/furusawa/README.md) | AIっぽい見た目を直す2案。押して動かせる試作を、元の画面と見比べられる |
| [abeouga](proposals/abeouga/README.md) | 案を二つ作った。案3 は阿部が別に作っている OCR システムの画面の見た目を参考にさせて作らせた。案4 は、sumika の画面構成を元に、具体的な指示をせず、Fable の創発力に委ねたもの |

## 構成

```
index.html         案を選んで開く入口
current/           元の画面の写真（全案で共通）
proposals/<名前>/  案。1つにつき1フォルダー
```

## 案の足し方

1. `proposals/<名前>/` を作り、その中だけで完結させる。同じ人の別の案は `<名前>-2` のようにする
2. `README.md`（ねらいと、変えた所）と `index.html`（ブラウザーで開くもの）を置く。中の作り方は自由
3. 元の画面と比べるときは、`current/` の写真を `../../current/home-pc.jpg` のように読む
4. 上の表と、直下の `index.html` に、1行ずつ足す
