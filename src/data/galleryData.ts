/** ギャラリー作品の自動検出・メタデータ結合・先頭固定＆ランダム並び替えロジック */
import galleryMetaJson from '../assets/gallery/gallery-meta.json';

export type GalleryMediaType = 'image' | 'video';

export interface GalleryMediaVariant {
  id: string;
  label: string;
  src: string;
}

export interface GalleryItem {
  id: string;
  type: GalleryMediaType;
  title: string;
  category: string;
  year?: string;
  description?: string;
  tools?: string[];
  /**
   * 画像または動画のパス・URL
   * 例: '/gallery/poster-01.jpg' や '/gallery/motion-01.mp4'
   * （public/gallery/ フォルダに置いたファイルは '/gallery/ファイル名' で参照できます）
   */
  src?: string;
  /** 動画のサムネイル画像パス（任意） */
  poster?: string;
  /** 一覧グリッド用の軽量サムネイル画像パス（任意・未指定時は src を使用） */
  thumbSrc?: string;
  /** 画像の代替テキスト（省略時は title を使用） */
  alt?: string;
  /** `src/assets/gallery/` 内の実ファイル名（ローカル開発用エディタで使用） */
  assetFilename?: string;
  /** テンプレートプレビュー枠かどうか（実ファイル追加時に自動で非表示になります） */
  isTemplateSlot?: boolean;
  /** 動画の別バージョン切り替え候補（例：ナレーションあり / なし） */
  variants?: GalleryMediaVariant[];
}

export interface GalleryAssetMeta {
  title?: string;
  category?: string;
  year?: string;
  description?: string;
  tools?: string[];
  alt?: string;
}

const GALLERY_ASSET_META = galleryMetaJson as Record<string, GalleryAssetMeta>;

/**
 * `public/gallery/` 配下のファイルや外部URLを個別登録したい場合はこちらに追加してください。
 * `src/assets/gallery/` に置いたファイルは自動検出され、
 * `npm run dev` の画面上の編集フォーム（`src/assets/gallery/gallery-meta.json`）から更新できます。
 */
export const CUSTOM_GALLERY_ITEMS: GalleryItem[] = [];

// src/assets/gallery/images/ および videos/ 配下の画像・動画ファイルを自動検出
const discoveredModules = import.meta.glob<string>(
  [
    '../assets/gallery/images/*.{png,jpg,jpeg,webp,avif,gif,svg,PNG,JPG,JPEG,WEBP,AVIF,GIF,SVG}',
    '../assets/gallery/videos/*.{mp4,webm,mov,m4v,MP4,WEBM,MOV,M4V}',
  ],
  { eager: true, import: 'default' }
);

// 同名 .txt / .md を説明文（description）として自動検出（README.md は除外）
const discoveredSidecarTexts = import.meta.glob<string>(
  [
    '../assets/gallery/*.{txt,md,TXT,MD}',
    '../assets/gallery/images/*.{txt,md,TXT,MD}',
    '../assets/gallery/videos/*.{txt,md,TXT,MD}',
  ],
  { eager: true, query: '?raw', import: 'default' }
);

// src/assets/gallery/posters/ 配下の動画用サムネイル画像を自動検出
const discoveredPosters = import.meta.glob<string>(
  '../assets/gallery/posters/*.{jpg,jpeg,webp,png,JPG,JPEG,WEBP,PNG}',
  { eager: true, import: 'default' }
);

// src/assets/gallery/variants/ 配下の動画バリアント（ナレーション有無など）を自動検出
// videos/ 直下とは分離し、一覧の重複カード化と不要なポスター自動生成を防ぐ
const discoveredVariants = import.meta.glob<string>(
  '../assets/gallery/variants/*.{mp4,webm,mov,m4v,MP4,WEBM,MOV,M4V}',
  { eager: true, import: 'default' }
);

const VIDEO_EXT_REGEX = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

function getFilename(filePath: string): string {
  return filePath.split('/').pop() ?? filePath;
}

function stripExtension(filename: string): string {
  return filename.replace(/\.[^.]+$/, '');
}

export function formatTitleFromFilename(filePath: string): string {
  const withoutExt = stripExtension(getFilename(filePath));
  return withoutExt.replace(/[-_]+/g, ' ').trim() || 'Untitled Work';
}

const sidecarDescriptions: Record<string, string> = Object.entries(discoveredSidecarTexts).reduce<
  Record<string, string>
>((acc, [path, content]) => {
  const filename = getFilename(path);
  if (filename.toLowerCase() === 'readme.md') return acc;
  const trimmed = content.trim();
  if (trimmed) {
    acc[stripExtension(filename).toLowerCase()] = trimmed;
  }
  return acc;
}, {});

const posterUrlMap: Record<string, string> = Object.entries(discoveredPosters).reduce<
  Record<string, string>
>((acc, [path, url]) => {
  const baseName = stripExtension(getFilename(path)).toLowerCase();
  acc[baseName] = url;
  return acc;
}, {});

const variantUrlMap: Record<string, string> = Object.entries(discoveredVariants).reduce<
  Record<string, string>
>((acc, [path, url]) => {
  acc[getFilename(path).toLowerCase()] = url;
  return acc;
}, {});

/** 動画バリアント（ナレーションあり / なし等）の切り替え定義 */
const VIDEO_VARIANT_CONFIG: Record<
  string,
  {
    primaryLabel: string;
    alternates: Array<{ id: string; label: string; filename: string }>;
  }
> = {
  'pv_anker_100w_cm_ja.mp4': {
    primaryLabel: 'ナレーションあり',
    alternates: [
      {
        id: 'narration-off',
        label: 'ナレーションなし',
        filename: 'PV_Anker_100W_CM_ja_no_narration.mp4',
      },
    ],
  },
};

/** 先頭に固定表示するギャラリーファイル名（記載順に1番目・2番目へ配置） */
const PINNED_GALLERY_FILENAMES = [
  'PV_Anker_100W_CM_ja.mp4',
  'pv-marketing-agency-ja.mp4',
  'PV_RoastLab_Coffee_Sub_Ad_ja.mp4',
] as const;

const pinnedOrderMap = new Map<string, number>(
  PINNED_GALLERY_FILENAMES.map((name, idx) => [name.toLowerCase(), idx])
);

/** Fisher-Yates アルゴリズムで配列のコピーを偏りなくシャッフルする（元配列は変更しない） */
function shuffleItems<T>(list: readonly T[]): T[] {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const autoDiscoveredItems: GalleryItem[] = Object.entries(discoveredModules).map(
  ([path, url], index) => {
    const isVideo = VIDEO_EXT_REGEX.test(path);
    const filename = getFilename(path);
    const baseName = stripExtension(filename);
    const meta = GALLERY_ASSET_META[filename] ?? GALLERY_ASSET_META[baseName];
    const description = meta?.description?.trim() || sidecarDescriptions[baseName.toLowerCase()];

    const matchedPoster = isVideo ? posterUrlMap[baseName.toLowerCase()] : undefined;

    let variants: GalleryMediaVariant[] | undefined;
    if (isVideo) {
      const cfg = VIDEO_VARIANT_CONFIG[filename.toLowerCase()];
      if (cfg) {
        const resolvedAlternates: GalleryMediaVariant[] = cfg.alternates
          .map((alt) => {
            const altSrc = variantUrlMap[alt.filename.toLowerCase()];
            return altSrc ? { id: alt.id, label: alt.label, src: altSrc } : null;
          })
          .filter((v): v is GalleryMediaVariant => v !== null);

        if (resolvedAlternates.length > 0) {
          variants = [
            { id: 'default', label: cfg.primaryLabel, src: url },
            ...resolvedAlternates,
          ];
        }
      }
    }

    return {
      id: `auto-gallery-${index}-${path}`,
      type: isVideo ? 'video' : 'image',
      title: meta?.title?.trim() || formatTitleFromFilename(path),
      category: meta?.category?.trim() || (isVideo ? 'Video / Motion' : 'Design / Visual'),
      year: meta?.year?.trim() || undefined,
      description,
      tools: meta?.tools && meta.tools.length > 0 ? meta.tools : undefined,
      alt: meta?.alt?.trim() || undefined,
      poster: matchedPoster,
      thumbSrc: matchedPoster,
      assetFilename: filename,
      src: url,
      variants,
    };
  }
);

/**
 * 実ファイルがまだ1件も追加されていない間だけ表示されるレイアウト確認用プレースホルダー枠。
 * `src/assets/gallery/` にファイルを置くと自動で消えます。
 */
const TEMPLATE_PREVIEW_SLOTS: GalleryItem[] = [
  {
    id: 'slot-image-01',
    type: 'image',
    title: 'Design Image Slot 01',
    category: 'Graphic / UI Image',
    description:
      'src/assets/gallery/ に画像ファイル（PNG / JPG / WebP / SVG）を追加するか、開発モードの編集UIから登録するとここに作品が表示されます。',
    tools: ['PNG / JPG / WebP'],
    isTemplateSlot: true,
  },
  {
    id: 'slot-video-01',
    type: 'video',
    title: 'Motion / Video Slot 01',
    category: 'Video / Motion',
    description:
      'src/assets/gallery/ に動画ファイル（MP4 / WebM / MOV）を追加すると、ホバー再生およびクリックでのフル画面プレイヤー再生に対応します。',
    tools: ['MP4 / WebM'],
    isTemplateSlot: true,
  },
  {
    id: 'slot-image-02',
    type: 'image',
    title: 'Design Image Slot 02',
    category: 'Visual / Banner',
    description:
      '縦長ポスター・正方形グラフィック・横長バナーなど、ライトボックス拡大時には元の縦横比を保ったまま美しく表示されます。',
    tools: ['Original Aspect Ratio'],
    isTemplateSlot: true,
  },
];

/**
 * ファイル名を正規化する
 */
function getAssetKey(item: GalleryItem): string {
  return item.assetFilename?.toLowerCase() ?? '';
}

/**
 * pinned の優先順位を取得する
 */
function getPinnedOrder(item: GalleryItem): number {
  return pinnedOrderMap.get(getAssetKey(item)) ?? Number.MAX_SAFE_INTEGER;
}

/**
 * ギャラリー作品を取得する
 */
export function getGalleryItems(): GalleryItem[] {
  const realItems = [...CUSTOM_GALLERY_ITEMS, ...autoDiscoveredItems];

  if (realItems.length === 0) {
    return [...TEMPLATE_PREVIEW_SLOTS];
  }

  const pinned: GalleryItem[] = [];
  const rest: GalleryItem[] = [];

  for (const item of realItems) {
    const isPinned = pinnedOrderMap.has(getAssetKey(item));
    (isPinned ? pinned : rest).push(item);
  }

  pinned.sort((a, b) => getPinnedOrder(a) - getPinnedOrder(b));

  return [...pinned, ...shuffleItems(rest)];
}
