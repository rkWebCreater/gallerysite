/** ポートフォリオ全体の静的コンテンツ定義（プロフィール・6セクション構成・代表実績4件・対応領域） */
import ankerPoster from '../assets/gallery/posters/PV_Anker_100W_CM_ja.jpg';
import roastLabPoster from '../assets/gallery/posters/PV_RoastLab_Coffee_Sub_Ad_ja.jpg';
import vertiCutPoster from '../assets/gallery/posters/short-video-editor-demo.jpg';
import ankerVideoEn from '../assets/gallery/videos/PV_Anker_100W_CM_en.mp4';
import ankerVideoJa from '../assets/gallery/videos/PV_Anker_100W_CM_ja.mp4';
import roastLabVideo from '../assets/gallery/videos/PV_RoastLab_Coffee_Sub_Ad_ja.mp4';
import vertiCutVideo from '../assets/gallery/videos/short-video-editor-demo.mp4';
import ankerVideoNoNarration from '../assets/gallery/variants/PV_Anker_100W_CM_ja_no_narration.mp4';

export type ArtworkVariant = 'nomad-cafe-info';

export interface WorkVideoVariant {
  id: string;
  label: string;
  src: string;
}

export interface WorkItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  subtitle: string;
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
  summary: string;
  challenge: string;
  approach: string;
  outcome: string;
  points: string[];
  deliverables: string[];
}

export interface ServiceGroup {
  id: string;
  index: string;
  titleEn: string;
  titleJa: string;
  description: string;
  items: string[];
}

export interface ToolGroup {
  category: string;
  tools: string[];
}

export interface ProfileFact {
  label: string;
  value: string;
}

export interface DeckSectionMeta {
  id: 'intro' | 'works' | 'gallery' | 'about' | 'service' | 'contact';
  index: string;
  labelJa: string;
  shortJa: string;
  labelEn: string;
  kicker: string;
}

export type DeckSectionId = DeckSectionMeta['id'];

/** クリエイタープロフィール・見出し・リモート稼働情報・ツール一覧・連絡先 */
export const PORTFOLIO_PROFILE = {
  nameJa: 'RK',
  nameEn: 'RK',
  monogram: 'RK',
  roleEn: 'Web Ad Video Creator & Web Developer',
  roleJa: 'Web広告動画制作 / Web制作・フロントエンド開発',
  edition: 'RK PORTFOLIO — 2026',
  availability: 'フルリモート案件・採用のご相談受付中（Web広告動画 / Web制作）',
  headline: 'Web広告の縦型動画からWeb制作・ツール開発まで、成果につながるクリエイティブを一貫制作。',
  lead: 'SNS・Web広告向けの縦型プロモーション動画制作と、React / TypeScript によるWebサービス・制作自動化ツール開発を手がけています。企画構成からA/Bテスト・多言語展開を見据えた設計まで、フルリモートで完結対応します。',
  /** 表紙に表示する2つの専門柱 */
  focusPillars: [
    {
      label: '01',
      title: 'Web広告・SNS縦型動画',
      detail: '企画〜編集・日英量産',
    },
    {
      label: '02',
      title: 'Web制作・UI実装',
      detail: 'React / TS・制作ツール開発',
    },
  ],
  /**
   * 採用担当が一目で確認できる基本プロフィール
   * ※ 職歴・実務年数を追記したい場合はこの配列に `{ label: '実務経験', value: '...' }` を追加してください
   */
  profileFacts: [
    { label: '稼働形態', value: 'フルリモート対応' },
    { label: '対応領域', value: 'Web広告動画 / Web制作・UI実装' },
    { label: '対応範囲', value: '企画・構成・デザイン・実装・改善' },
    { label: '連絡・進行', value: 'テキスト非同期進行・GitHub管理' },
  ] satisfies ProfileFact[],
  bioParagraphs: [
    '「成果につながるWeb広告動画」と「使いやすいWeb制作・ツール開発」の両輪で活動するクリエイター、RKです。',
    'SNS縦型広告（Shorts / Reels / TikTok）では、冒頭フック・比較訴求・不安解消・CTAまでを一気通貫で設計。背景映像とテキスト層を分離した制作構造により、訴求軸のA/Bテストや日英2言語展開にも短納期で対応できます。',
    'さらに React / TypeScript / Python（FFmpeg）を活かして、編集ワークフロー自体やWebアプリを自作できるため、制作・修正・量産までフルリモート環境でも高い自走力で完遂します。',
  ],
  principles: [
    {
      label: '01 / Business Goal First',
      text: '媒体特性・ターゲット・訴求軸を言語化し、冒頭フックからCTA／導線まで成果逆算で設計。',
    },
    {
      label: '02 / Async & Transparent',
      text: '絵コンテ・構成案・ドキュメントで事前に認識を合わせ、フルリモートでも手戻りの少ない進行を徹底。',
    },
    {
      label: '03 / Scalable & Automated',
      text: 'テキストと映像の分離設計や自作ツール活用により、A/Bテスト差し替えや日英展開を短納期で対応。',
    },
  ],
  /**
   * 実務で使用できる技術・ツール一覧
   * ※ Premiere Pro / After Effects / Photoshop / Slack / Notion 等、対応できるツールがあれば該当グループへ追記してください
   */
  toolGroups: [
    {
      category: 'Web制作・フロントエンド',
      tools: ['HTML / CSS', 'TypeScript', 'React', 'Vite', 'Figma', 'Responsive UI'],
    },
    {
      category: 'Web広告・動画制作',
      tools: [
        '縦型広告構成（9:16）',
        'モーショングラフィックス',
        '色調補正・SE同期',
        'VertiCut（自作編集ツール）',
        'VOICEVOX',
      ],
    },
    {
      category: '自動化・リモート進行',
      tools: ['Python（Pillow / NumPy）', 'FFmpeg', 'Git / GitHub', 'AI活用ワークフロー'],
    },
  ] satisfies ToolGroup[],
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
    responseTime: '通常24時間以内にご返信いたします。',
    acceptableTopics: [
      'フルリモート求人・業務委託のご相談',
      'SNS・Web広告向け縦型プロモーション動画の制作',
      'Webサイト・LP・UI実装／フロントエンド開発',
      '日英2言語展開・A/Bテスト量産ワークフローの構築',
    ],
  },
};

/** カードデッキに表示する 6 セクションの目次・見出し定義（並び順がそのままカード順になる） */
export const DECK_SECTIONS: DeckSectionMeta[] = [
  {
    id: 'intro',
    index: '01',
    labelJa: '表紙',
    shortJa: '表紙',
    labelEn: 'Cover',
    kicker: 'RK PORTFOLIO',
  },
  {
    id: 'works',
    index: '02',
    labelJa: '代表実績',
    shortJa: '実績',
    labelEn: 'Works',
    kicker: 'FEATURED PROJECTS',
  },
  {
    id: 'gallery',
    index: '03',
    labelJa: '作品一覧',
    shortJa: '作品',
    labelEn: 'Gallery',
    kicker: 'SELECTED ARCHIVE',
  },
  {
    id: 'about',
    index: '04',
    labelJa: '経歴・強み',
    shortJa: '強み',
    labelEn: 'About',
    kicker: 'PROFILE & REMOTE FIT',
  },
  {
    id: 'service',
    index: '05',
    labelJa: '対応領域',
    shortJa: '領域',
    labelEn: 'Service',
    kicker: 'AD VIDEO & WEB DEV',
  },
  {
    id: 'contact',
    index: '06',
    labelJa: 'お問い合わせ',
    shortJa: '連絡',
    labelEn: 'Contact',
    kicker: 'LINKS & INQUIRIES',
  },
];

/** 02 代表実績カードに掲載する精鋭4プロジェクト */
export const SELECTED_WORKS: WorkItem[] = [
  {
    id: 'roastlab-ad',
    number: 'Work 01',
    slug: 'roastlab-coffee-ad',
    title: 'D2Cコーヒー定期便「ROAST LAB.」縦型Web広告',
    subtitle: 'SNS広告の冒頭離脱を防ぎ、診断・初回購入へ導く25秒縦型クリエイティブ',
    category: 'Web Ad / Vertical Video',
    year: '2026',
    role: 'Planning, Copywriting, Motion Design, Editing',
    period: '約3日',
    team: '個人制作（企画・構成・編集）',
    tools: ['広告構成設計', 'モーショングラフィックス', 'VertiCut', 'Python / FFmpeg'],
    imageSrc: roastLabPoster,
    isPortraitMedia: true,
    videoSrc: roastLabVideo,
    summary:
      'SNS広告で最後まで視聴され、30秒診断CTAへ自然に誘導することを目的としたD2C定期便向け25秒の縦型広告サンプルです。',
    challenge:
      '定期便商材は「自分に合うか不安」「市販品との違いが分かりにくい」という心理的ハードルが高く、冒頭数秒でスワイプ離脱されやすいのが課題でした。',
    approach:
      '0–4.5秒で湯気×問いかけコピーによるフックを設計し、中盤で「市販豆 vs 焙煎48時間以内発送」の上下比較と3ステップ図解を配置。背景映像とテキスト層を分離し、A/Bテスト差し替えも容易な構成にしました。',
    outcome:
      '認知・比較・信頼獲得・オファー（初回50% OFF）をスマホ画面で一目で読める情報量に最適化。訴求軸の差し替えや日英展開を短納期で回せる運用型広告テンプレートとして完成させました。',
    points: [
      '0–4.5秒の冒頭フックから25秒のCTA着地まで逆算した構成設計',
      '上下比較カード・3ステップ図解による定期便の不安解消',
      'テキスト層と映像層を分離し、A/Bテストや2言語展開へ即応可能',
    ],
    deliverables: [
      'Ad Structure & Copywriting',
      'Vertical Motion Graphics (9:16)',
      'A/B Test-Ready Layout',
      'Audio / SE Sync',
    ],
  },
  {
    id: 'anker-100w-cm',
    number: 'Work 02',
    slug: 'anker-100w-spec-ad',
    title: 'Anker Prime 100W 縦型プロモーションCM（Spec Ad）',
    subtitle: 'スマホ撮影素材のみから60fps縦型CM・日英3パターンへ展開',
    category: 'Promo Video / Localization',
    year: '2026',
    role: 'Shooting, Retouching, Motion Graphics, Editing',
    period: '約4日（撮影〜日英書き出し）',
    team: '個人制作（撮影・レタッチ・編集）',
    tools: ['スマホ4K撮影', 'Python / FFmpeg', 'VertiCut', 'VOICEVOX'],
    imageSrc: ankerPoster,
    isPortraitMedia: true,
    videoSrc: ankerVideoJa,
    videoVariants: [
      { id: 'ja-voice', label: '日本語（ナレあり）', src: ankerVideoJa },
      { id: 'ja-no-voice', label: '日本語（ナレなし）', src: ankerVideoNoNarration },
      { id: 'en', label: 'English', src: ankerVideoEn },
    ],
    summary:
      '愛用品の充電器をスマホ1台（4K動画4カット＋写真1枚）で撮影し、1080×1920 / 60fps の縦型プロモーションCM（自主制作Spec Ad）へ仕上げました。',
    challenge:
      '特別な撮影スタジオや機材がないリモート前提の環境でも、商業広告レベルのプロダクト訴求・多言語展開を再現できることを示す必要がありました。',
    approach:
      '静止画からの背景切り抜き・色調補正をPython（Pillow / NumPy）で処理し、実写の指の動きに同期して3ポートが点灯するUI演出や『100W MAX』瞬間反転カットを設計。同一編集データから日英・ナレ有無の3パターンを生成しました。',
    outcome:
      '限られた素材でも構成・色調・SE同期で商品の質感を大きく高められることを実証。日本語（ナレーションあり／なし）・英語版の切り替え再生が可能です。',
    points: [
      'スマホ撮影素材のみからレタッチ・立体製品ビジュアルを合成',
      '指の動きに同期するUI演出とSE連動の60fps高速カット割り',
      '日本語（ナレあり/なし）・英語の3パターンを同一構成で出力',
    ],
    deliverables: [
      'Product Retouching & Composite',
      'Kinetic Typography (60fps)',
      'JA / EN Localization (3 Variations)',
      'Narration & SE Direction',
    ],
  },
  {
    id: 'verticut-editor',
    number: 'Work 03',
    slug: 'verticut-editor',
    title: 'VertiCut — 縦型広告動画専用 編集・量産アプリ',
    subtitle: 'GUI直感操作とCUI/AI一括編集を両立し、広告動画制作を高速化する自作ツール',
    category: 'Creative Tool / Frontend & Automation',
    year: '2026',
    role: 'Product Planning, UI/UX Design, Fullstack Development',
    period: '約2週間（設計・開発・実戦検証）',
    team: '個人開発（企画・UI設計・実装）',
    tools: ['React', 'TypeScript', 'Python / FFmpeg', 'GUI × CUI 自動化'],
    imageSrc: vertiCutPoster,
    isPortraitMedia: false,
    videoSrc: vertiCutVideo,
    repoUrl: 'https://github.com/rkWebCreater/',
    summary:
      'SNS広告動画の量産・修正コストを削減するために開発した縦型動画専用エディタ。Web制作技術と映像ワークフローを掛け合わせた代表プロダクトです。',
    challenge:
      '汎用編集ソフトではShorts / Reels / TikTok各媒体のセーフゾーン確認や、日英テキスト差し替え・細かな修正サイクルに都度大きな手作業コストがかかっていました。',
    approach:
      '3媒体共通セーフゾーンの常時表示ガイド、JSONベースのタイムライン・テロップ設計、GUI操作とCUI/AI一括処理の両立アーキテクチャを設計・実装。月額0円で運用でき、必要機能を随時追加できる構成にしました。',
    outcome:
      '本ポートフォリオ掲載の全プロモーション動画（ROAST LAB. / Anker / ホテルPV等）を実際にVertiCut上で編集・出力。ツール開発と実戦運用の両面で制作効率を実証しています。',
    points: [
      'Shorts / Reels / TikTok 3媒体の共通セーフゾーンを一発確認',
      'GUIでの視覚調整とCUI/AI一括編集・日英書き出しを両立',
      '掲載中の広告動画すべてを実戦制作・検証済み',
    ],
    deliverables: [
      'Tool Architecture & UI Design',
      'React / TypeScript Editor UI',
      'Python / FFmpeg Render Pipeline',
      'Multi-Platform Safe Zone Guide',
    ],
  },
  {
    id: 'nomad-cafe-info',
    number: 'Work 04',
    slug: 'nomad-cafe-info',
    title: 'Nomad Cafe Info — 電源・Wi-Fiカフェ検索Webサービス',
    subtitle: '移動中やスマホから作業しやすいカフェをすぐ比較・検索できる実用Webアプリ',
    category: 'Web Service / UI Design & Development',
    year: '2026',
    role: 'Planning, UI/UX Design, Frontend Development',
    period: '約1〜2週間（企画・UI設計・実装）',
    team: '個人開発（企画・UI設計・フロントエンド）',
    tools: ['React', 'TypeScript', 'Responsive CSS', 'UI / UX Design'],
    url: 'https://nomad-cafe-info.vercel.app/',
    repoUrl: 'https://github.com/rkWebCreater/',
    // 実画面のスクリーンショットを用意したら `src/assets/gallery/` に配置し、上部の import と imageSrc を差し替えるだけで表示できます
    artwork: 'nomad-cafe-info',
    summary:
      'Wi-Fiの有無や電源席、店内の作業しやすさなど、ノマドワーカーが本当に知りたい実用情報を分かりやすく整理・検索できる公開Webサービスです。',
    challenge:
      '既存の地図アプリや口コミサイトは情報が煩雑で、「今すぐPC作業できるカフェか」を移動中やスマートフォンから瞬時に判断しづらい課題がありました。',
    approach:
      '設備条件（Wi-Fi・電源・雰囲気・アクセス）の優先順位を整理し、一目で比較できるカードUIとノイズの少ない配色・レスポンシブレイアウトを設計しました。',
    outcome:
      '検索から店舗確認までの導線を短縮した実用的なWebサービスとして公開運用中。UI設計からフロントエンド実装・Vercelデプロイまで一貫して担当しています。',
    points: [
      'モバイル利用を前提にした情報優先度の整理とカードUI設計',
      '企画・デザイン・React実装・公開デプロイまで一貫対応',
      '実公開URLから実際の操作感を確認可能',
    ],
    deliverables: [
      'Concept & Information Architecture',
      'UI / UX Design',
      'Responsive Frontend Development',
      'Production Deploy (Vercel)',
    ],
  },
];

/** 05 対応領域カードに掲載する提供分野グループ */
export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: 'ad-video',
    index: '01',
    titleEn: 'Web Ad & Vertical Video',
    titleJa: 'Web広告・SNS縦型動画制作',
    description:
      'YouTube Shorts / Reels / TikTok 向けの広告・プロモーション動画を、フック・比較訴求・CTA設計から編集・SE同期・日英2言語展開まで一貫制作します。',
    items: [
      '9:16 縦型広告構成・コピー設計',
      'モーショングラフィックス（60fps）',
      '色調補正・SE同期・ナレーション',
      '日英ローカライズ・A/Bテスト差し替え',
    ],
  },
  {
    id: 'web-dev',
    index: '02',
    titleEn: 'Web Design & Frontend Dev',
    titleJa: 'Webサイト・Webアプリ設計＆実装',
    description:
      '「Nomad Cafe Info」のような実用WebサービスやLP・コーポレートサイトのUI設計から、React / TypeScript によるレスポンシブ実装まで対応します。',
    items: ['UI / UX 設計（Figma）', 'HTML / CSS / TypeScript', 'React / Vite', 'レスポンシブ実装・公開運用'],
  },
  {
    id: 'automation',
    index: '03',
    titleEn: 'Automation & Remote Workflow',
    titleJa: '制作自動化・リモート進行体制',
    description:
      '自作編集ツール「VertiCut」や Python / FFmpeg による自動化パイプラインを活かし、フルリモートでも迅速・高品質な修正サイクルを実現します。',
    items: [
      'Python（Pillow / NumPy）/ FFmpeg',
      'GUI × CUI 量産ワークフロー',
      'Git / GitHub ベース管理',
      '非同期テキストコミュニケーション',
    ],
  },
];
