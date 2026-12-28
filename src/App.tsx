/** ポートフォリオのルートコンポーネント：URLハッシュ同期・カード切り替え・モーダル開閉状態を一元管理する */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import styles from './App.module.css';
import { AmbientBackdrop } from './components/artwork';
import {
  AboutCardView,
  ContactCardView,
  GalleryCardView,
  IntroCardView,
  ServiceCardView,
  WorkDetailDialog,
  WorksCardView,
} from './components/cards';
import { CardDeck } from './components/deck';
import { TableOfContents } from './components/navigation';
import {
  DECK_SECTIONS,
  PORTFOLIO_PROFILE,
  type DeckSectionId,
  type DeckSectionMeta,
  type WorkItem,
} from './data/portfolioData';
import utilities from './styles/utilities.module.css';
import { cx } from './utils/classNames';
import { prefersReducedMotion } from './utils/motion';

/** URLハッシュ（#works など）を DECK_SECTIONS のインデックスへ変換する */
function findSectionIndexByHash(hash: string): number {
  const normalized = hash.replace(/^#/, '').trim().toLowerCase();
  if (!normalized) return -1;
  // 旧ハッシュ（#capabilities）からのアクセスも後方互換で #service へ案内
  const targetId = normalized === 'capabilities' ? 'service' : normalized;
  return DECK_SECTIONS.findIndex((s) => s.id === targetId);
}

/** 初期表示するカード位置を現在のURLハッシュから決定する（未指定・不明時は 01 表紙） */
function getInitialSectionIndex(): number {
  if (typeof window === 'undefined') return 0;
  const idx = findSectionIndexByHash(window.location.hash);
  return idx >= 0 ? idx : 0;
}

export const App: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(getInitialSectionIndex);
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [isGalleryLightboxOpen, setIsGalleryLightboxOpen] = useState<boolean>(false);
  const [announcement, setAnnouncement] = useState<string>('');
  const previousActiveIndexRef = useRef(activeIndex);
  const mainDeckRef = useRef<HTMLElement | null>(null);

  const activeSection = DECK_SECTIONS[activeIndex];
  // モーダル表示中は背景マーキー停止とカードデッキのキーボード/ホイール操作無効化を連動させる
  const isModalOpen = selectedWork !== null || isGalleryLightboxOpen;

  useEffect(() => {
    const handleHashChange = () => {
      const idx = findSectionIndexByHash(window.location.hash);
      if (idx >= 0) {
        setActiveIndex((prev) => (prev === idx ? prev : idx));
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  /** スマホ（window）と PC（アクティブカード内部 .cardBody）の双方を先頭へ戻す */
  const scrollToTop = useCallback(() => {
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
    const activeCardBody = mainDeckRef.current?.querySelector<HTMLElement>(
      '[data-depth="0"] [data-card-body="true"]'
    );
    activeCardBody?.scrollTo({ top: 0, behavior });
  }, []);

  useEffect(() => {
    document.title = `${activeSection.index} ${activeSection.labelJa} | ${PORTFOLIO_PROFILE.nameEn} Portfolio`;
    if (previousActiveIndexRef.current !== activeIndex) {
      previousActiveIndexRef.current = activeIndex;
      setAnnouncement(`カード ${activeSection.index}：${activeSection.labelJa} を表示しています`);

      // 現在表示中のカードをURLハッシュへ静かに反映（共有リンク対応）
      const nextUrl =
        activeIndex === 0
          ? `${window.location.pathname}${window.location.search}`
          : `${window.location.pathname}${window.location.search}#${activeSection.id}`;
      window.history.replaceState(null, '', nextUrl);

      // セクション切り替え時に画面・カード内を一番上へスムーズにスクロール
      scrollToTop();
    }
  }, [activeIndex, activeSection, scrollToTop]);

  const handleNavigate = useCallback(
    (nextIndex: number) => {
      if (!DECK_SECTIONS[nextIndex]) return;
      if (nextIndex === activeIndex) {
        // 同じナビゲーションボタンをもう一度押した場合も先頭へ戻す
        scrollToTop();
        return;
      }
      setActiveIndex(nextIndex);
    },
    [activeIndex, scrollToTop]
  );

  const handleNavigateById = useCallback(
    (id: DeckSectionId) => {
      const idx = DECK_SECTIONS.findIndex((s) => s.id === id);
      if (idx >= 0) handleNavigate(idx);
    },
    [handleNavigate]
  );

  const renderCardContent = useCallback(
    (section: DeckSectionMeta, isActive: boolean) => {
      switch (section.id) {
        case 'intro':
          return (
            <IntroCardView
              onOpenWork={(work) => setSelectedWork(work)}
              onJumpToWorks={() => handleNavigateById('works')}
              onJumpToGallery={() => handleNavigateById('gallery')}
              onJumpToAbout={() => handleNavigateById('about')}
            />
          );
        case 'works':
          return <WorksCardView onOpenWork={(work) => setSelectedWork(work)} />;
        case 'gallery':
          return (
            <GalleryCardView
              isActive={isActive}
              onLightboxOpenChange={setIsGalleryLightboxOpen}
            />
          );
        case 'about':
          return <AboutCardView />;
        case 'service':
          return <ServiceCardView />;
        case 'contact':
          return <ContactCardView />;
      }
    },
    [handleNavigateById]
  );

  return (
    <div className={styles.pageShell}>
      <AmbientBackdrop paused={isModalOpen} />

      <a href="#main-deck" className={cx(utilities.skipLink, utilities.visuallyHidden)}>
        メインカードへスキップ
      </a>

      {/* デザイン上は表紙カード内にロゴを配置しつつ、SEO・支援技術向けにページ唯一の h1 を保持する */}
      <h1 className={utilities.visuallyHidden}>
        {PORTFOLIO_PROFILE.nameEn} — Portfolio
      </h1>

      <div className={styles.workspaceGrid}>
        <TableOfContents
          sections={DECK_SECTIONS}
          activeIndex={activeIndex}
          onSelect={handleNavigate}
        />

        <main id="main-deck" ref={mainDeckRef} className={styles.deckStage} tabIndex={-1}>
          <CardDeck
            sections={DECK_SECTIONS}
            activeIndex={activeIndex}
            onNavigate={handleNavigate}
            renderCardContent={renderCardContent}
            isModalOpen={isModalOpen}
          />
        </main>
      </div>

      <p className={utilities.visuallyHidden} aria-live="polite">
        {announcement}
      </p>

      <WorkDetailDialog work={selectedWork} onClose={() => setSelectedWork(null)} />
    </div>
  );
};

export default App;
