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

function findSectionIndexByHash(hash: string): number {
  const normalized = hash.replace(/^#/, '').trim().toLowerCase();
  if (!normalized) return -1;
  const targetId = normalized === 'service' ? 'capabilities' : normalized;
  return DECK_SECTIONS.findIndex((s) => s.id === targetId);
}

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

  const activeSection = DECK_SECTIONS[activeIndex];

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

  const scrollToTop = useCallback(() => {
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    window.scrollTo({ top: 0, behavior });
    const activeCardBody = document.querySelector<HTMLElement>(
      '#main-deck [data-depth="0"] [data-card-body="true"]'
    );
    activeCardBody?.scrollTo({ top: 0, behavior });
  }, []);

  useEffect(() => {
    document.title = `${activeSection.index} ${activeSection.labelJa} | ${PORTFOLIO_PROFILE.nameEn} Portfolio`;
    if (previousActiveIndexRef.current !== activeIndex) {
      previousActiveIndexRef.current = activeIndex;
      setAnnouncement(`カード ${activeSection.index}：${activeSection.labelJa} を表示しています`);

      // 現在表示中のカードをURLハッシュへ静かに反映（共有リンク対応）
      const hashSlug = activeSection.id === 'capabilities' ? 'service' : activeSection.id;
      const nextUrl =
        activeIndex === 0
          ? `${window.location.pathname}${window.location.search}`
          : `${window.location.pathname}${window.location.search}#${hashSlug}`;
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
              onJumpToWorks={() => handleNavigateById('works')}
              onJumpToGallery={() => handleNavigateById('gallery')}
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
        case 'capabilities':
          return <ServiceCardView />;
        case 'contact':
          return <ContactCardView />;
      }
    },
    [handleNavigateById]
  );

  return (
    <div className={styles.pageShell}>
      <AmbientBackdrop />

      <a href="#main-deck" className={cx(utilities.skipLink, utilities.visuallyHidden)}>
        メインカードへスキップ
      </a>

      <header className={styles.siteHeader}>
        <div className={styles.siteBrand}>
          <span className={styles.siteBrandMark} aria-hidden="true" lang="en">
            {PORTFOLIO_PROFILE.monogram}
          </span>
          <h1 className={styles.siteBrandTitle}>
            <span lang="en">{PORTFOLIO_PROFILE.nameEn}</span>
            <span className={styles.siteBrandSep} aria-hidden="true">
              —
            </span>
            <span>Portfolio</span>
          </h1>
        </div>

        <div className={styles.siteMeta}>
          <span className={styles.siteMetaRole}>{PORTFOLIO_PROFILE.roleJa}</span>
          <span className={styles.siteMetaEdition} lang="en">
            {PORTFOLIO_PROFILE.edition}
          </span>
        </div>
      </header>

      <div className={styles.workspaceGrid}>
        <TableOfContents
          sections={DECK_SECTIONS}
          activeIndex={activeIndex}
          onSelect={handleNavigate}
        />

        <main id="main-deck" className={styles.deckStage} tabIndex={-1}>
          <CardDeck
            sections={DECK_SECTIONS}
            activeIndex={activeIndex}
            onNavigate={handleNavigate}
            renderCardContent={renderCardContent}
            isModalOpen={selectedWork !== null || isGalleryLightboxOpen}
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
