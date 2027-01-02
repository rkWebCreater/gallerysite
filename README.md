# RK Portfolio — Card-Deck Portfolio Site

React 19 + Vite + TypeScript で構築した、カードスワイプ型の個人ポートフォリオサイトです。  
あとから自分で見返しても迷わず更新・保守できるよう、目的別の逆引きガイドと全ファイルの役割をまとめています。

---

## よく使うコマンド

```bash
npm run dev        # ローカル開発サーバ起動（ギャラリー編集UIが有効）
npm run typecheck  # TypeScript の型チェック
npm run build      # 本番用ビルド（dist/ に静的ファイルを出力）
npm run preview    # 本番ビルド結果のローカル確認
```

GitHub 経由で公開サイトを更新するとき：
```bash
git add .
git commit -m "更新内容のメモ"
git push
```

---

## 目的別・逆引きガイド（「ここを変えたいときは？」）

| やりたいこと | 触るファイル |
| --- | --- |
| プロフィール・肩書き・GitHubリンク・制作実績（Nomad Cafe Info等）の文章を変える | `src/data/portfolioData.ts` |
| ギャラリーに画像・動画を追加する／説明文を変える | `npm run dev` の画面内「＋ 追加 / 編集 DEV」ボタン、または `src/assets/gallery/gallery-meta.json` |
| サイト全体の配色（背景色・文字色・青アクセント）を変える | `src/styles/tokens.css`（あわせて `index.html` の `theme-color`、`public/favicon.svg`） |
| ブラウザタブのアイコン（ファビコン）を変える | `public/favicon.svg` |
| ページタイトル・OGP・Google Fonts を変える | `index.html` |
| 表紙カード右側のSVGグラフィック・動きを変える | `src/components/artwork/CoverPlateArtwork.tsx` と `EditorialArtwork.module.css` |
| スマホ下部のフローティングナビやPC目次の見た目を変える | `src/components/navigation/TableOfContents.module.css` |
| カードスワイプの重なり方・ドラッグ感度を変える | `src/components/deck/deckGeometry.ts` |

> **ファイル拡張子の見方（React の基本）**
> - `.tsx`：画面の構造（HTMLにあたる部分＋動き）
> - `.module.css`：その画面部品専用のスタイル（他ファイルとクラス名が衝突しない）
> - `.ts`：データ定義や計算ロジック（見た目を持たない裏方）

---

## フォルダ・ファイル構成と各ファイルの役割

### ルート直下（プロジェクト設定）
| パス | 役割 |
| --- | --- |
| `index.html` | HTMLの土台。タイトル・OGP・Google Fonts・ファビコンの読み込み |
| `package.json` | 使用ライブラリ一覧と `npm run ...` コマンド定義 |
| `vite.config.ts` | Vite ビルド設定（OGP/canonical 絶対URL変換・動画ポスター自動同期・開発専用ギャラリープラグインの登録） |
| `tsconfig.json` | TypeScript の型チェック設定 |
| `.gitignore` | Git に上げないファイル（`node_modules`, `dist` 等）の指定 |
| `public/favicon.svg` | ブラウザタブに表示されるカスタム SVG ファビコン |
| `vite-plugins/galleryEditorPlugin.ts` | `npm run dev` 時だけ動くローカル編集API（画像/動画の自動軽量化・サムネイル生成・JSON保存）。本番ビルドには含まれません |

### `src/`（アプリ本体）
| パス | 役割 |
| --- | --- |
| `src/main.tsx` | React アプリの起動入口（**1行目の `import './styles/index.css'` は CSS `@layer` の順序保証のため先頭に固定**） |
| `src/App.tsx` / `App.module.css` | ページ全体の骨組み（ヘッダー・目次・カードデッキ・URLハッシュ同期・制作詳細モーダル管理） |
| `src/vite-env.d.ts` | Vite 固有の型定義 |

### `src/data/`（コンテンツ・データ定義 ※普段いちばん触る場所）
| パス | 役割 |
| --- | --- |
| `portfolioData.ts` | プロフィール、目次構成（現在4枚表示・`SHOW_CONTACT_CARD` で05を切替）、代表実績（Works）、対応領域（Skills）、SNSリンク |
| `galleryData.ts` | `src/assets/gallery/` 内の画像・動画・サムネイル・`gallery-meta.json` を自動読み込みして一覧化する処理 |

### `src/assets/gallery/`（ギャラリーの実ファイル）
| パス | 役割 |
| --- | --- |
| `images/*.webp`, `*.png` | ギャラリーに表示される制作画像ファイル（Webデザイン・バナー等） |
| `videos/*.mp4` | ギャラリーに表示される制作動画ファイル（PV・デモ動画等） |
| `posters/*.jpg` | ギャラリー一覧の描画・ドラッグを軽量化するための静止画サムネイル（自動生成） |
| `variants/*.mp4` | ギャラリー動画の別バージョン（ナレーションなし等・言語/Ver.切替で参照） |
| `gallery-meta.json` | 各作品のタイトル・カテゴリ・制作年・説明文・使用ツール |
| `README.md` | ギャラリー追加手順・命名ルールのメモ |

### `src/styles/`（サイト共通のスタイル設計）
`!important` を一切使わず、CSS Cascade Layers（`@layer tokens, base, primitives, components, utilities;`）で優先度を管理しています。

| パス | 役割 |
| --- | --- |
| `index.css` | `@layer` の優先順位宣言と `tokens.css` / `base.css` の読み込み |
| `tokens.css` | 色・フォント・角丸などのデザイン変数（CSSカスタムプロパティ） |
| `base.css` | 背景グラデーション・文字サイズ・ボタン基本挙動などのベース設定 |
| `primitives.module.css` | ボタン・タグチップ・セクション見出し・モーダル枠などの共通部品スタイル |
| `utilities.module.css` | スクリーンリーダー用非表示（`.visuallyHidden`）やスキップリンク |

### `src/components/navigation/`（ナビゲーション）
| パス | 役割 |
| --- | --- |
| `TableOfContents.tsx` / `.module.css` | PC左サイドバー目次／タブレット上部バー／スマホ下部フローティングナビ |
| `index.ts` | フォルダの外部公開用エントリ |

### `src/components/deck/`（カードスワイプ・デッキ機構）
| パス | 役割 |
| --- | --- |
| `CardDeck.tsx` / `.module.css` | 積み重なったカードの描画・離脱アニメーション（Web Animations API） |
| `DeckCardFrame.tsx` | 各カード上部の番号・キッカー・ラベル枠 |
| `DeckControls.tsx` | カード下部の `Prev` / ドット / `Next` 操作バー |
| `deckGeometry.ts` | カードの重なり位置・角度・スワイプ判定しきい値（PC／スマホ別の座標定義） |
| `useDeckGestures.ts` | ドラッグ・タッチスワイプ・キーボード矢印・横ホイールの入力処理（rAF最適化） |
| `useDeckTransitions.ts` | カード切り替え時の送り出し／差し込みアニメーション状態管理 |
| `index.ts` | フォルダの外部公開用エントリ |

### `src/components/cards/`（5枚の各カード画面＋実績詳細）
カードごとにサブフォルダで分けており、`.tsx` と `.module.css` がペアで入っています。

| パス | 役割 |
| --- | --- |
| `intro/IntroCardView.*` | **01 表紙（Cover）** カード |
| `works/WorksCardView.*` | **02 代表実績（Works）** カード |
| `works/WorkDetailDialog.*` | 代表実績のクリック時に開く動画再生・制作詳細モーダル |
| `gallery/GalleryCardView.*` | **03 作品一覧（Archive）** カード枠 |
| `about/AboutCardView.*` | **04 プロフィール（Profile）** カード（経歴・対応領域・スキルを統合） |
| `contact/ContactCardView.*` | **05 お問い合わせ（Contact）** カード（現在 `SHOW_CONTACT_CARD = false` により非表示） |
| `index.ts` | フォルダの外部公開用エントリ |

### `src/components/gallery/`（ギャラリー機能）
| パス | 役割 |
| --- | --- |
| `MediaGallery.tsx` / `.module.css` | 種別フィルター（すべて／画像／動画）・一覧グリッド・モーダル制御 |
| `GalleryCardThumb.tsx` | 各サムネイルカード（静止画常駐＋マウスホバー時の動画フェードイン再生） |
| `MediaLightboxDialog.tsx` / `.module.css` | クリック時の拡大ビューア（全体表示・幅に合わせる・ズーム・画面拡張・動画再生） |
| `DevGalleryEditorDialog.tsx` / `.module.css` | ローカル開発専用（`import.meta.env.DEV`）のアップロード＆説明文編集ダイアログ |
| `index.ts` | フォルダの外部公開用エントリ |

### `src/components/artwork/`（SVGアートワーク・背景演出）
| パス | 役割 |
| --- | --- |
| `AmbientBackdrop.tsx` / `.module.css` | ページ全体の背景演出（極薄ドット方眼・四隅 `+` マーク・斜め英字マーキー） |
| `CoverPlateArtwork.tsx` | 表紙カード右側の動くSVG（ブループリント描画・ライトスキャン・回転リング・ミニカード） |
| `NomadCafeArtwork.tsx` | 「Nomad Cafe Info」用のSVGプレビューイラスト |
| `WorkArtwork.tsx` | 実績ごとのアートワーク切り替えラッパー |
| `EditorialArtwork.module.css` | 上記SVGのサイズ調整とアニメーション定義 |
| `useSvgIdPrefix.ts` | SVG `<defs>` の ID 重複を防ぐためのユニーク接頭辞フック |
| `index.ts` | フォルダの外部公開用エントリ |

### `src/components/ui/`（汎用UIパーツ）
| パス | 役割 |
| --- | --- |
| `ModalDialog.tsx` | ネイティブ `<dialog>` ベースの共通モーダル枠（背景クリック閉じ・Esc閉じ対応） |
| `Icons.tsx` | 閉じる・矢印・プレースホルダーなどの共通SVGアイコン |

### `src/hooks/`（共通カスタムフック）
| パス | 役割 |
| --- | --- |
| `useVideoVariantPlayer.ts` | 動画の言語・バージョン切り替えと再生位置・再生状態の引き継ぎ制御 |

### `src/utils/`（小さな共通関数）
| パス | 役割 |
| --- | --- |
| `classNames.ts` | 条件付きクラス名を結合する `cx()` ヘルパー |
| `date.ts` | 現在の西暦年を動的に取得する `getCurrentYear()` ヘルパー |
| `motion.ts` | OS の「視差効果を減らす（`prefers-reduced-motion`）」判定 |
