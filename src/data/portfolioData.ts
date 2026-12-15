/** ポートフォリオ全体の静的コンテンツ定義（プロフィール・6セクション構成・制作実績・提供領域） */
export type ArtworkVariant = 'nomad-cafe-info';

export interface WorkItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  role: string;
  /** 公開サイトのURL */
  url: string;
  artwork: ArtworkVariant;
  summary: string;
  challenge: string;
  outcome: string;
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

export interface DeckSectionMeta {
  id: 'intro' | 'works' | 'gallery' | 'about' | 'service' | 'contact';
  index: string;
  labelJa: string;
  shortJa: string;
  labelEn: string;
  kicker: string;
}

export type DeckSectionId = DeckSectionMeta['id'];

/** クリエイタープロフィール・見出し・活動方針・SNSリンク */
export const PORTFOLIO_PROFILE = {
  nameJa: 'RK',
  nameEn: 'RK',
  monogram: 'RK',
  roleEn: 'Designer & Creator — Web / Visual / Video',
  roleJa: 'デザイナー / クリエイター（Web・ビジュアル・映像）',
  edition: 'RK PORTFOLIO — 2026',
  availability: 'Webデザイン・ビジュアル制作・動画クリエイティブ',
  headline: '使う人の視点に立った情報設計と、余白が際立つビジュアル表現。',
  lead: 'カフェ情報Webサービス「nomad-cafe-info」の制作をはじめ、これまでに手がけたデザイン画像や動画作品をカードデッキ形式で掲載しています。',
  bioParagraphs: [
    'Webデザイン・UI設計から、グラフィック画像・動画制作まで幅広く手がけるクリエイター「RK」のポートフォリオです。',
    '日常の中で実際に役立つWebサービスづくりと、視覚的な心地よさ・伝わりやすさを両立するクリエイティブ制作をテーマに活動しています。',
  ],
  principles: [
    {
      label: '01 / Practical & Intuitive',
      text: '迷わず目的の情報にたどり着ける、整理されたレイアウトと直感的な操作感。',
    },
    {
      label: '02 / Clean Visual Craft',
      text: '余白とタイポグラフィを活かし、コンテンツそのものが際立つデザイン設計。',
    },
    {
      label: '03 / Still & Motion',
      text: '静止画のグラフィックから動画・モーション表現まで、媒体に合わせた最適な見せ方を追求。',
    },
  ],
  socials: [
    { label: 'GitHub', handle: 'github.com/rkWebCreater', href: 'https://github.com/rkWebCreater/' },
  ],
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
    labelJa: '制作実績',
    shortJa: '実績',
    labelEn: 'Works',
    kicker: 'FEATURED WEB PROJECT',
  },
  {
    id: 'gallery',
    index: '03',
    labelJa: 'ギャラリー',
    shortJa: '作品集',
    labelEn: 'Design & Video',
    kicker: 'VISUAL & MOTION ARCHIVE',
  },
  {
    id: 'about',
    index: '04',
    labelJa: '私について',
    shortJa: '紹介',
    labelEn: 'About RK',
    kicker: 'PROFILE & APPROACH',
  },
  {
    id: 'service',
    index: '05',
    labelJa: '領域・スキル',
    shortJa: 'スキル',
    labelEn: 'Service',
    kicker: 'DESIGN, WEB & VIDEO',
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

/** 02 制作実績カードに掲載する代表プロジェクト一覧 */
export const SELECTED_WORKS: WorkItem[] = [
  {
    id: 'nomad-cafe-info',
    number: 'Work 01',
    slug: 'nomad-cafe-info',
    title: 'Nomad Cafe Info',
    subtitle: 'ノマドワーカー・PC作業者のための電源 & Wi-Fiカフェ情報サイト',
    category: 'Web Service / UI Design & Development',
    year: '2026',
    role: 'Planning, UI/UX Design, Frontend Development',
    url: 'https://nomad-cafe-info.vercel.app/',
    artwork: 'nomad-cafe-info',
    summary:
      'Wi-Fiの有無や電源席、店内の作業しやすさなど、ノマドワーカーが本当に知りたい実用情報を分かりやすく整理しています。',
    challenge:
      '移動中やスマートフォンからでも一目で設備条件（Wi-Fi・電源・雰囲気・アクセス）を比較できるよう、情報の優先順位を整理したカードUIとノイズの少ない配色で設計しました。',
    outcome:
      '「今すぐ作業できるカフェを見つけたい」というニーズに直結する検索・閲覧体験を構築。日常的に使いやすい実用性とクリーンなデザインを両立させたプロジェクトです。',
    deliverables: [
      'Concept & Planning',
      'Information Architecture',
      'UI / UX Design',
      'Responsive Web Development',
    ],
  },
];

/** 05 領域・スキルカードに掲載する提供分野グループ */
export const SERVICE_GROUPS: ServiceGroup[] = [
  {
    id: 'web',
    index: '01',
    titleEn: 'Web Design & UI Development',
    titleJa: 'Webサイト・UI設計・実装',
    description:
      '「Nomad Cafe Info」のような実用Webサービスの画面設計から、レスポンシブ対応のフロントエンド実装まで一貫して制作します。',
    items: ['UI / UX Design', 'Responsive Layout', 'HTML / CSS / TypeScript', 'React'],
  },
  {
    id: 'visual',
    index: '02',
    titleEn: 'Graphic & Visual Design',
    titleJa: 'デザイン画像・グラフィック制作',
    description:
      'キービジュアル、バナー、SNSクリエイティブ、タイポグラフィを用いたグラフィックなど、目的に合わせたビジュアルをデザインします。',
    items: ['Key Visuals', 'Banner & Social Graphics', 'Typography', 'Layout & Composition'],
  },
  {
    id: 'video',
    index: '03',
    titleEn: 'Video & Motion Creation',
    titleJa: '動画編集・モーショングラフィックス',
    description:
      '静止画デザインのトーンを活かしたショート動画、プロモーション映像、モーショングラフィックスなどの映像表現を制作します。',
    items: ['Motion Graphics', 'Promo & Short Video', 'Video Editing', 'Visual Storytelling'],
  },
];
