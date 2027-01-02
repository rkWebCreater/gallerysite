/** ポートフォリオ全体の静的コンテンツ定義（5セクション構成・重複なしの簡潔なコピー設計） */
import ankerPoster from '../assets/gallery/posters/PV_Anker_100W_CM_ja.jpg';
import ankerPosterEn from '../assets/gallery/posters/PV_Anker_100W_CM_en.jpg';
import roastLabPoster from '../assets/gallery/posters/PV_RoastLab_Coffee_Sub_Ad_ja.jpg';
import vertiCutPoster from '../assets/gallery/posters/short-video-editor-demo.jpg';
import ankerVideoEn from '../assets/gallery/videos/PV_Anker_100W_CM_en.mp4';
import ankerVideoJa from '../assets/gallery/videos/PV_Anker_100W_CM_ja.mp4';
import roastLabVideo from '../assets/gallery/videos/PV_RoastLab_Coffee_Sub_Ad_ja.mp4';
import vertiCutVideo from '../assets/gallery/videos/short-video-editor-demo.mp4';
import ankerVideoNoNarration from '../assets/gallery/variants/PV_Anker_100W_CM_ja_no_narration.mp4';
import { getCurrentYear } from '../utils/date';
import type { VideoVariant } from './galleryData';

export type ArtworkVariant = 'nomad-cafe-info';

export type WorkVideoVariant = VideoVariant;

export interface WorkItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  subtitle: string;
  shortCategory: string;
  category: string;
  year: string;
  role: string;
  /** 制作期間の目安 */
  period: string;
  /** 制作体制・担当範囲 */
  team: string;
  /** 使用ツール・技術スタック */
  tools: string[];
  /** 公開サイトのURL（任意） */
  url?: string;
  /** GitHubリポジトリまたはプロフィールURL（任意） */
  repoUrl?: string;
  /** プレースホルダーSVGアートワーク（imageSrc未指定時に使用） */
  artwork?: ArtworkVariant;
  /** サムネイル・ポスター画像（実画面スクショ等） */
  imageSrc?: string;
  /** 縦長（9:16等）メディアの場合はぼかし背景＋containで切り抜きを防止 */
  isPortraitMedia?: boolean;
  /** モーダル内で再生可能な代表動画URL（任意） */
  videoSrc?: string;
  /** 動画の言語・バージョン切り替え候補（任意） */
  videoVariants?: WorkVideoVariant[];
  challenge: string;
  approach: string;
  outcome: string;
}

export interface CapabilityPillar {
  id: string;
  index: string;
  titleJa: string;
  summary: string;
  tags: string[];
  isPrimary?: boolean;
}

export interface DeckSectionMeta {
  id: 'intro' | 'works' | 'gallery' | 'about' | 'contact';
  index: string;
  labelJa: string;
  shortJa: string;
  labelEn: string;
  kicker: string;
}

export type DeckSectionId = DeckSectionMeta['id'];

/** クリエイタープロフィール・見出し・連絡先（各カードで重複させず役割ごとに参照する） */
export const PORTFOLIO_PROFILE = {
  nameJa: 'RK',
  nameEn: 'RK',
  monogram: 'RK',
  roleEn: 'Web Designer / Ad Video Creator',
  roleJa: 'Webデザイン・フロントエンド実装 / Web広告動画制作',
  edition: `PORTFOLIO — ${getCurrentYear()}`,
  headline: '伝わるWebデザイン・実装と、成果につながる広告動画。',
  lead: 'UIデザイン・React / TS 実装から、縦型広告の企画・編集、制作自動化まで一貫して対応いたします。',
  coverScopeTags: ['Web Design / UI', 'React / TypeScript', '9:16 Ad Video', 'Python / FFmpeg'],
  bioSummary:
    'Webデザイン・フロントエンド実装と、スマホ視聴に最適化した縦型Web広告動画の両軸で制作を行っています。視認性や導線を意識したUI・構成設計から、React / TS 実装、制作自動化まで一貫対応します。',
  socials: [
    { label: 'GitHub', handle: 'github.com/rkWebCreater', href: 'https://github.com/rkWebCreater/' },
  ],
  /**
   * お問い合わせ設定
   * ・email を設定すると「メールで問い合わせる」と「アドレスコピー」ボタンが自動で有効になります
   * ・inquiryFormUrl に Google フォーム等の URL を設定するとフォームボタンが表示されます
   */
  contact: {
    email: '',
    inquiryFormUrl: '',
    responseTime: '通常24時間以内に返信いたします。',
    acceptableTopics: [
      'Web広告・縦型動画',
      'Web制作・UI実装',
      '日英展開・制作自動化',
      '採用・業務委託（リモート可）',
    ],
  },
};

/** お問い合わせカード（05 Contact）の表示切替。true に戻すと再表示されます */
export const SHOW_CONTACT_CARD = false;

/** カードデッキに表示するセクションの目次・見出し定義 */
const ALL_DECK_SECTIONS: DeckSectionMeta[] = [
  {
    id: 'intro',
    index: '01',
    labelJa: '表紙',
    shortJa: '表紙',
    labelEn: 'Cover',
    kicker: 'COVER',
  },
  {
    id: 'works',
    index: '02',
    labelJa: '代表実績',
    shortJa: '実績',
    labelEn: 'Works',
    kicker: 'FEATURED WORKS',
  },
  {
    id: 'gallery',
    index: '03',
    labelJa: '作品一覧',
    shortJa: '作品',
    labelEn: 'Archive',
    kicker: 'ALL WORKS',
  },
  {
    id: 'about',
    index: '04',
    labelJa: 'プロフィール',
    shortJa: '経歴',
    labelEn: 'Profile',
    kicker: 'PROFILE & SKILLS',
  },
  {
    id: 'contact',
    index: '05',
    labelJa: 'お問い合わせ',
    shortJa: '連絡',
    labelEn: 'Contact',
    kicker: 'CONTACT',
  },
];

export const DECK_SECTIONS: DeckSectionMeta[] = SHOW_CONTACT_CARD
  ? ALL_DECK_SECTIONS
  : ALL_DECK_SECTIONS.filter((section) => section.id !== 'contact');

/** 04 プロフィールカードに表示する対応領域・スキル（旧 About + Service を統合） */
export const CAPABILITY_PILLARS: CapabilityPillar[] = [
  {
    id: 'web-dev',
    index: '01',
    titleJa: 'Webデザイン・UI実装',
    summary: 'LP・WebサイトのUI設計からReact / TS実装まで一貫制作',
    tags: ['UI / Webデザイン', 'Figma', 'React / TypeScript', 'HTML / CSS'],
    isPrimary: true,
  },
  {
    id: 'ad-video',
    index: '02',
    titleJa: 'Web広告・縦型動画',
    summary: 'フック設計から60fps編集・日英量産まで一貫制作',
    tags: ['9:16 広告構成', 'モーショングラフィックス', '色調補正・SE同期', '日英・A/Bテスト'],
    isPrimary: true,
  },
  {
    id: 'automation',
    index: '03',
    titleJa: '制作自動化・ツール開発',
    summary: '自作ツールと自動化基盤で制作・修正スピードを向上',
    tags: ['VertiCut（自作）', 'Python / FFmpeg', 'Git / GitHub', 'AIワークフロー'],
  },
];

/** 02 代表実績カードに掲載する精鋭4プロジェクト */
export const SELECTED_WORKS: WorkItem[] = [
  {
    id: 'roastlab-ad',
    number: '01',
    slug: 'roastlab-coffee-ad',
    title: 'ROAST LAB. 縦型Web広告',
    subtitle: '冒頭フックから30秒診断CTAまで設計したD2C広告',
    shortCategory: 'Web広告動画',
    category: 'Web Ad / Vertical Video',
    year: '2026',
    role: '企画・構成・モーション・編集',
    period: '約3日',
    team: '個人制作',
    tools: ['広告構成設計', 'モーショングラフィックス', 'VertiCut', 'Python / FFmpeg'],
    imageSrc: roastLabPoster,
    isPortraitMedia: true,
    videoSrc: roastLabVideo,
    challenge:
      '定期便は「自分に合うか不安」「市販品との違いが伝わらない」心理的ハードルが高く、冒頭で離脱されやすいのが課題でした。',
    approach:
      '冒頭4.5秒の湯気×問いかけで止め、中盤に比較カードと3ステップ図解を配置。映像と文字層を分離し、A/B差し替え可能な構成にしました。',
    outcome:
      '認知・比較・信頼・初回50% OFF訴求をスマホ画面で一目で読める情報量に整理。訴求軸の変更や日英展開に即応できる広告テンプレートに仕上がりました。',
  },
  {
    id: 'anker-100w-cm',
    number: '02',
    slug: 'anker-100w-cm',
    title: 'Anker Prime 100W 縦型CM',
    subtitle: 'スマホ撮影素材のみから60fps・日英3パターンへ展開',
    shortCategory: 'プロモCM・日英',
    category: 'Promo Video / Localization',
    year: '2026',
    role: '撮影・レタッチ・モーション・編集',
    period: '約4日',
    team: '個人制作',
    tools: ['スマホ4K撮影', 'Python / FFmpeg', 'VertiCut', 'VOICEVOX:玄野武宏'],
    imageSrc: ankerPoster,
    isPortraitMedia: true,
    videoSrc: ankerVideoJa,
    videoVariants: [
      { id: 'ja-voice', label: '日本語（ナレあり）', src: ankerVideoJa, poster: ankerPoster },
      {
        id: 'ja-no-voice',
        label: '日本語（ナレなし）',
        src: ankerVideoNoNarration,
        poster: ankerPoster,
      },
      { id: 'en', label: 'English', src: ankerVideoEn, poster: ankerPosterEn },
    ],
    challenge:
      '専用スタジオがない環境でも、商業品質のプロダクト訴求と多言語展開を再現できることを示す必要がありました。',
    approach:
      '静止画の切り抜き・色調補正をPythonで処理し、指の動きに同期した3ポート点灯UIと瞬間反転カットを設計。同一データから3パターンを生成しました。',
    outcome:
      '限られた素材でも構成・色調・SE同期で商品の質感を高められることを実証。日本語（ナレあり/なし）・英語版の切替再生に対応しています。（音声：VOICEVOX:玄野武宏）',
  },
  {
    id: 'verticut-editor',
    number: '03',
    slug: 'verticut-editor',
    title: 'VertiCut — 縦型動画編集アプリ',
    subtitle: '3媒体セーフゾーン対応・GUI×AI一括編集の自作ツール',
    shortCategory: '自作編集アプリ',
    category: 'Creative Tool / Automation',
    year: '2026',
    role: '企画・UI設計・フルスタック開発',
    period: '約2週間',
    team: '個人開発',
    tools: ['React', 'TypeScript', 'Python / FFmpeg', 'GUI × CUI 自動化'],
    imageSrc: vertiCutPoster,
    isPortraitMedia: false,
    videoSrc: vertiCutVideo,
    repoUrl: 'https://github.com/rkWebCreater/',
    challenge:
      '汎用編集ソフトではShorts / Reels / TikTok各媒体のセーフゾーン確認や、日英テキスト差し替えに大きな手作業コストが発生していました。',
    approach:
      '3媒体共通セーフゾーンガイド、JSONタイムライン、GUI直感操作とCUI/AI一括編集の両立アーキテクチャを設計・実装しました。',
    outcome:
      '掲載中の全プロモーション動画を実際にVertiCut上で編集・出力。ツール開発と実戦運用の両面で制作効率と修正速度を実証しています。',
  },
  {
    id: 'nomad-cafe-info',
    number: '04',
    slug: 'nomad-cafe-info',
    title: 'Nomad Cafe Info',
    subtitle: 'Wi-Fi・電源条件で探せるノマド向けカフェ検索アプリ',
    shortCategory: '公開Webアプリ',
    category: 'Web Service / UI & Dev',
    year: '2026',
    role: '企画・UI設計・フロントエンド実装',
    period: '約1〜2週間',
    team: '個人開発',
    tools: ['React', 'TypeScript', 'Responsive CSS', 'Vercel'],
    url: 'https://nomad-cafe-info.vercel.app/',
    repoUrl: 'https://github.com/rkWebCreater/',
    artwork: 'nomad-cafe-info',
    challenge:
      '地図アプリや口コミは情報が煩雑で、「今すぐPC作業できるカフェか」を移動中にスマホから瞬時に判断しづらい課題がありました。',
    approach:
      '設備条件（Wi-Fi・電源・雰囲気）の優先順位を整理し、一目で比較できるカードUIとノイズの少ないレスポンシブ設計に落とし込みました。',
    outcome:
      '検索から店舗確認までの導線を短縮したWebアプリとして公開運用中。企画・デザイン・実装・デプロイまで一貫して担当しています。',
  },
];
