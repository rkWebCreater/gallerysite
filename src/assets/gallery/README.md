# Gallery Assets Folder

このフォルダ（`src/assets/gallery/`）配下に制作したデザイン画像や動画を入れるだけで、ポートフォリオの「03 作品一覧」カードに自動で一覧表示されます。

## フォルダ構成

- `images/`：静止画（`.png`, `.jpg`, `.webp`, `.svg`, `.gif`）
- `videos/`：動画（`.mp4`, `.webm`, `.mov`, `.m4v`）
- `variants/`：動画の別バージョン（ナレーションなし版など、`galleryData.ts` の切替候補として参照）
- `posters/`：動画の一覧グリッド用サムネイル画像（`.jpg`、元動画と同名）。`videos/` の動画を追加・差し替え・削除すると `npm run dev` / `npm run build` 起動時（および開発サーバー起動中）に `ffmpeg` で自動同期されます。`images/` の静止画は元画像をそのままサムネイルに使用します
- `gallery-meta.json`：各作品のタイトル・カテゴリ・制作年・説明文・使用ツール

※ ファイル名は **英語・小文字・ハイフン区切り（kebab-case）** を推奨します（例: `web-onigiri.webp`, `pv-marketing-agency-ja.mp4`）。

## 作品の追加・説明文（description）の編集方法

### 1. ローカル開発画面の編集フォームから更新（おすすめ）
`npm run dev` で起動したブラウザ画面の「03 作品一覧」に表示される **「＋ 追加 / 編集 DEV」** ボタン（または各作品をクリックしたモーダル内の **「説明を編集 (DEV)」** ボタン）から、フォーム入力で以下を行えます。

- 新しい画像・動画のドラッグ＆ドロップ追加（画像は `images/` に保存、動画は `videos/` と `posters/` に保存）
- タイトル・カテゴリ・制作年・説明文（`description`）・使用ツールの編集（自動で `gallery-meta.json` に保存）

※ 編集 UI および保存用エンドポイントは `npm run dev` 時のみ有効で、本番ビルド（`npm run build`）には一切含まれません。

### 2. ファイルを直接編集する場合
- `src/assets/gallery/gallery-meta.json` にファイル名をキーとして追記する
- または、同じファイル名の `.txt` / `.md` ファイル（例: `web-onigiri.txt`）を同じフォルダに置く
