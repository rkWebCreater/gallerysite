# Gallery Assets Folder

このフォルダ（`src/assets/gallery/`）に制作したデザイン画像（`.png`, `.jpg`, `.webp`, `.svg`, `.gif`）や動画（`.mp4`, `.webm`, `.mov`）を入れるだけで、ポートフォリオの「03 ギャラリー」カードに自動で一覧表示されます。

## 作品の追加・説明文（description）の編集方法

### 1. ローカル開発画面の編集フォームから更新（おすすめ）
`npm run dev` で起動したブラウザ画面の「03 ギャラリー」に表示される **「＋ 追加 / 編集 DEV」** ボタン（または各作品をクリックしたモーダル内の **「説明を編集 (DEV)」** ボタン）から、フォーム入力で以下を行えます。

- 新しい画像・動画のドラッグ＆ドロップ追加（自動で `src/assets/gallery/` に保存）
- タイトル・カテゴリ・制作年・説明文（`description`）・使用ツールの編集（自動で `gallery-meta.json` に保存）

※ 編集 UI および保存用エンドポイントは `npm run dev` 時のみ有効で、本番ビルド（`npm run build`）には一切含まれません。

### 2. ファイルを直接編集する場合
- `src/assets/gallery/gallery-meta.json` にファイル名をキーとして追記する
- または、同じファイル名の `.txt` / `.md` ファイル（例: `onigiri_HP.txt`）をこのフォルダに置く
