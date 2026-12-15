# 数学ノート PDFビューア

## ローカルで表示

このフォルダでターミナルを開き、Python が使える場合は次を実行してください。

```bash
python -m http.server 8000
```

`http://localhost:8000` をブラウザで開きます。ES modules と GLB の読み込みがあるため、`index.html` を直接開かずローカルサーバーを使います。

## 公開時のファイル構成

ホスティング先の公開ルートに、以下をそのまま配置します。PDFは各科目フォルダ内に置き、GLBは `public/models/` 内に置いてください。サイトは各ファイルをURLで参照し、HTMLへの埋め込みはしません。

```text
数学/
├── index.html
├── style.css
├── app.js
├── 線形代数/
│   ├── senkeioyo_cs_08 (1).pdf
│   ├── senkeioyo_cs_09 (1).pdf
│   ├── senkeioyo_cs_10 (2).pdf
│   ├── senkeioyo_cs_11.pdf
│   └── senkeioyo_kimatumae kadai.pdf
├── 微分積分/
│   ├── biseki_2a_2026_08 (1).pdf
│   ├── biseki_2a_2026_09.pdf
│   ├── biseki_2a_2026_10 (1).pdf
│   ├── biseki_2a_2026_11.pdf
│   └── biseki_a_2026_kimatumae kadai.pdf
└── public/
    └── models/
        └── mahjong_ai_taco_bombardment.glb
```

PDFの日本語ファイル名や空白・括弧を変更する場合は、`app.js` の `documents` にある `path` も同じ名前へ更新してください。Three.js はCDNから読み込みます。


## PDF一覧の自動更新

サイトはGitHub APIから `数学/線形代数/` と `数学/微分積分/` 内のPDFを読み込みます。PDFを追加したらファイルをGitHubへpushするだけで一覧に反映され、`app.js` の一覧編集は不要です。公開リポジトリを前提としています。
