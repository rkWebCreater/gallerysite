/** ギャラリー作品の自動検出・メタデータ結合・精鋭化フィルタ・固定順並び替えロジック */
import galleryMetaJson from '../assets/gallery/gallery-meta.json';

export type GalleryMediaType = 'image' | 'video';
export type GalleryGroup = 'ad-video' | 'web-app' | 'visual';

export interface VideoVariant {
  id: string;
  label: string;
  src: string;
  poster?: string;
}

export type GalleryMediaVariant = VideoVariant;

export interface GalleryItem {
  id: string;
  type: GalleryMediaType;
  group: GalleryGroup;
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
  /** 動画の別バージョン切り替え候補（例：日本語 / English / ナレーションなし） */
  variants?: GalleryMediaVariant[];
  /** サムネイル左上に表示するバリアントバッジ（例：'日/英'、'日/英・3 Ver.'） */
  variantBadge?: string;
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

// variants/ 配下・videos/ 配下のどちらにあってもバリアントURLを解決できるよう統合マップを作成
const mediaUrlMap: Record<string, string> = {
  ...Object.entries(discoveredModules).reduce<Record<string, string>>((acc, [path, url]) => {
    acc[getFilename(path).toLowerCase()] = url;
    return acc;
  }, {}),
  ...variantUrlMap,
};

/**
 * ポートフォリオの品質統一のため一覧から非表示にする過去作
 * （未使用の過去作は archive/gallery-images/ へ退避済み）
 */
const HIDDEN_GALLERY_FILENAMES = new Set<string>();

/** 動画バリアント（日英切替 / ナレーション有無等）の統合定義 */
const VIDEO_VARIANT_CONFIG: Record<
  string,
  {
    primaryLabel: string;
    badge: string;
    alternates: Array<{ id: string; label: string; filename: string }>;
  }
> = {
  'pv_anker_100w_cm_ja.mp4': {
    primaryLabel: '日本語（ナレあり）',
    badge: '日/英・3 Ver.',
    alternates: [
      {
        id: 'narration-off',
        label: '日本語（ナレなし）',
        filename: 'PV_Anker_100W_CM_ja_no_narration.mp4',
      },
      {
        id: 'en',
        label: 'English',
        filename: 'PV_Anker_100W_CM_en.mp4',
      },
    ],
  },
  'pv_botanica_lab_skincare_cm_ja.mp4': {
    primaryLabel: '日本語',
    badge: '日/英',
    alternates: [
      {
        id: 'en',
        label: 'English',
        filename: 'PV_Botanica_Lab_Skincare_CM_en.mp4',
      },
    ],
  },
  'pv_hotel_lume_tokyo_city_hotel_ja.mp4': {
    primaryLabel: '日本語',
    badge: '日/英',
    alternates: [
      {
        id: 'en',
        label: 'English',
        filename: 'PV_Hotel_Lume_Tokyo_City_Hotel_en.mp4',
      },
    ],
  },
  'pv_kiriya_stay_forest_hotel_ja.mp4': {
    primaryLabel: '日本語',
    badge: '日/英',
    alternates: [
      {
        id: 'en',
        label: 'English',
        filename: 'PV_Kiriya_Stay_Forest_Hotel_en.mp4',
      },
    ],
  },
  'pv_clearbill_manga_pr_ja.mp4': {
    primaryLabel: '日本語',
    badge: '日/英',
    alternates: [
      {
        id: 'en',
        label: 'English',
        filename: 'PV_ClearBill_Manga_PR_en.mp4',
      },
    ],
  },
  'pv_assetpath_nisa_manga_hooka_ja.mp4': {
    primaryLabel: '日本語',
    badge: '日/英',
    alternates: [
      {
        id: 'en',
        label: 'English',
        filename: 'PV_AssetPath_NISA_Manga_HookA_en.mp4',
      },
    ],
  },
};

// バリアントに統合された別ファイルは一覧の独立カードとしては除外する
const ALTERNATE_VARIANT_FILENAMES = new Set<string>(
  Object.values(VIDEO_VARIANT_CONFIG).flatMap((cfg) =>
    cfg.alternates.map((alt) => alt.filename.toLowerCase())
  )
);

/** ギャラリーの表示順（完全固定順。新規追加ファイルは各グループ内の末尾にファイル名順で自動追加） */
const ORDERED_GALLERY_FILENAMES = [
  'PV_Anker_100W_CM_ja.mp4',
  'pv-marketing-agency-ja.mp4',
  'PV_RoastLab_Coffee_Sub_Ad_ja.mp4',
  'PV_Koma_Vessel_Plan1_Order_ja.mp4',
  'PV_ClearBill_Manga_PR_ja.mp4',
  'PV_AssetPath_NISA_Manga_HookA_ja.mp4',
  'PV_Botanica_Lab_Skincare_CM_ja.mp4',
  'PV_Hotel_Lume_Tokyo_City_Hotel_ja.mp4',
  'PV_Kiriya_Stay_Forest_Hotel_ja.mp4',
  'PV_Recruit_Manufacturing_Day_ja.mp4',
  'short-video-editor-demo.mp4',
  'poketype-checker-demo.mp4',
  'optus.webp',
  'web-onigiri.webp',
  'banner-photo-app.webp',
] as const;

const GALLERY_GROUP_ORDER: Record<GalleryGroup, number> = {
  'ad-video': 0,
  'web-app': 1,
  visual: 2,
};

const galleryOrderMap = new Map<string, number>(
  ORDERED_GALLERY_FILENAMES.map((name, idx) => [name.toLowerCase(), idx])
);

const WEB_APP_FILENAMES = new Set<string>([
  'short-video-editor-demo.mp4',
  'poketype-checker-demo.mp4',
]);

function inferGalleryGroup(filename: string, isVideo: boolean, category?: string): GalleryGroup {
  const lowerName = filename.toLowerCase();
  const lowerCat = (category ?? '').toLowerCase();
  if (WEB_APP_FILENAMES.has(lowerName) || lowerCat.includes('web app') || lowerCat.includes('demo')) {
    return 'web-app';
  }
  if (isVideo) {
    return 'ad-video';
  }
  return 'visual';
}

export function applyGalleryAssetMeta(
  item: GalleryItem,
  meta?: GalleryAssetMeta,
  fallbackDescription?: string
): GalleryItem {
  const isVideo = item.type === 'video';
  const defaultCategory = isVideo ? 'Web Ad / Video' : 'Design / Visual';
  const category = meta?.category?.trim() || defaultCategory;
  const filename = item.assetFilename ?? item.id;
  const description = meta?.description?.trim() || fallbackDescription;

  return {
    ...item,
    group: inferGalleryGroup(filename, isVideo, category),
    title: meta?.title?.trim() || formatTitleFromFilename(filename),
    category,
    year: meta?.year?.trim() || undefined,
    description,
    tools: meta?.tools && meta.tools.length > 0 ? meta.tools : undefined,
    alt: meta?.alt?.trim() || undefined,
  };
}

const autoDiscoveredItems: GalleryItem[] = Object.entries(discoveredModules)
  .filter(([path]) => {
    const lowerFilename = getFilename(path).toLowerCase();
    return (
      !HIDDEN_GALLERY_FILENAMES.has(lowerFilename) &&
      !ALTERNATE_VARIANT_FILENAMES.has(lowerFilename)
    );
  })
  .map(([path, url], index) => {
    const isVideo = VIDEO_EXT_REGEX.test(path);
    const filename = getFilename(path);
    const lowerFilename = filename.toLowerCase();
    const baseName = stripExtension(filename);
    const meta = GALLERY_ASSET_META[filename] ?? GALLERY_ASSET_META[baseName];
    const matchedPoster = isVideo ? posterUrlMap[baseName.toLowerCase()] : undefined;

    let variants: GalleryMediaVariant[] | undefined;
    let variantBadge: string | undefined;

    if (isVideo) {
      const cfg = VIDEO_VARIANT_CONFIG[lowerFilename];
      if (cfg) {
        const resolvedAlternates: GalleryMediaVariant[] = cfg.alternates
          .map((alt): GalleryMediaVariant | null => {
            const altSrc = mediaUrlMap[alt.filename.toLowerCase()];
            if (!altSrc) return null;
            const altPoster = posterUrlMap[stripExtension(alt.filename).toLowerCase()];
            return { id: alt.id, label: alt.label, src: altSrc, poster: altPoster };
          })
          .filter((v): v is GalleryMediaVariant => v !== null);

        if (resolvedAlternates.length > 0) {
          variants = [
            { id: 'default', label: cfg.primaryLabel, src: url, poster: matchedPoster },
            ...resolvedAlternates,
          ];
          variantBadge = cfg.badge;
        }
      }
    }

    const baseItem: GalleryItem = {
      id: `auto-gallery-${index}-${path}`,
      type: isVideo ? 'video' : 'image',
      group: isVideo ? 'ad-video' : 'visual',
      title: formatTitleFromFilename(path),
      category: isVideo ? 'Web Ad / Video' : 'Design / Visual',
      poster: matchedPoster,
      thumbSrc: matchedPoster,
      assetFilename: filename,
      src: url,
      variants,
      variantBadge,
    };

    return applyGalleryAssetMeta(baseItem, meta, sidecarDescriptions[baseName.toLowerCase()]);
  });

/**
 * 実ファイルがまだ1件も追加されていない間だけ表示されるレイアウト確認用プレースホルダー枠。
 * `src/assets/gallery/` にファイルを置くと自動で消えます。
 */
const TEMPLATE_PREVIEW_SLOTS: GalleryItem[] = [
  {
    id: 'slot-image-01',
    type: 'image',
    group: 'visual',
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
    group: 'ad-video',
    title: 'Motion / Video Slot 01',
    category: 'Web Ad / Video',
    description:
      'src/assets/gallery/ に動画ファイル（MP4 / WebM / MOV）を追加すると、ホバー再生およびクリックでのフル画面プレイヤー再生に対応します。',
    tools: ['MP4 / WebM'],
    isTemplateSlot: true,
  },
  {
    id: 'slot-image-02',
    type: 'image',
    group: 'visual',
    title: 'Design Image Slot 02',
    category: 'Visual / Banner',
    description:
      '縦長ポスター・正方形グラフィック・横長バナーなど、ライトボックス拡大時には元の縦横比を保ったまま美しく表示されます。',
    tools: ['Original Aspect Ratio'],
    isTemplateSlot: true,
  },
];

function getAssetKey(item: GalleryItem): string {
  return item.assetFilename?.toLowerCase() ?? '';
}

function getOrderIndex(item: GalleryItem): number {
  return galleryOrderMap.get(getAssetKey(item)) ?? Number.MAX_SAFE_INTEGER;
}

function buildGalleryItems(): GalleryItem[] {
  const realItems = [...CUSTOM_GALLERY_ITEMS, ...autoDiscoveredItems];

  if (realItems.length === 0) {
    return [...TEMPLATE_PREVIEW_SLOTS];
  }

  return [...realItems].sort((a, b) => {
    const groupDiff = GALLERY_GROUP_ORDER[a.group] - GALLERY_GROUP_ORDER[b.group];
    if (groupDiff !== 0) return groupDiff;
    const orderDiff = getOrderIndex(a) - getOrderIndex(b);
    if (orderDiff !== 0) return orderDiff;
    return getAssetKey(a).localeCompare(getAssetKey(b), 'ja');
  });
}

/** ギャラリー作品一覧（Vite HMR でモジュール再評価された際に即時新しい参照になるよう事前計算） */
export const GALLERY_ITEMS: GalleryItem[] = buildGalleryItems();

/** ギャラリー作品を完全固定順で取得する（新規追加ファイルは各グループ末尾にファイル名順で配置） */
export function getGalleryItems(): GalleryItem[] {
  return [...GALLERY_ITEMS];
}
