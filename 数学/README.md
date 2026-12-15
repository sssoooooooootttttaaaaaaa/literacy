# 数学ノート PDFビューア

## ローカル表示

このフォルダで次を実行して `http://localhost:8000` を開きます。

```powershell
python -m http.server 8000
```

## PDF一覧

GitHub Pages の Jekyll ビルドで `線形代数` と `微分積分` フォルダ内にあるPDFを検出し、`pdf-index.json` を自動生成します。PDFを追加したら、PDFファイルをGitHubへpushしてください。HTMLやJavaScriptの一覧を手で編集する必要はありません。

この仕組みはGitHub Pagesをリポジトリのブランチから公開する設定で動作します。GitHub ActionsなどでJekyllを使わずに公開している場合は、Liquidテンプレートを処理するビルド設定が必要です。

## ファイル構成

```text
数学/
├── index.html
├── style.css
├── app.js
├── pdf-index.json  # GitHub PagesがPDF一覧に変換
├── 線形代数/       # PDFを追加
├── 微分積分/       # PDFを追加
└── public/models/  # 3Dモデル
```