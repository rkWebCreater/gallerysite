/** 各カード共通のヘッダー枠とスクロール領域（01 表紙のみロゴ・エディション表記に切り替える） */
import React from 'react';
import { PORTFOLIO_PROFILE, type DeckSectionMeta } from '../../data/portfolioData';
import styles from './CardDeck.module.css';

interface DeckCardFrameProps {
  section: DeckSectionMeta;
  children: React.ReactNode;
}

export const DeckCardFrame: React.FC<DeckCardFrameProps> = ({ section, children }) => {
  const isCover = section.id === 'intro';

  return (
    <>
      <header className={styles.cardChrome}>
        <div className={styles.cardChromeMeta}>
          {isCover ? (
            <>
              <span className={styles.cardChromeLogo} lang="en" aria-label="RK Portfolio">
                {PORTFOLIO_PROFILE.monogram}
              </span>
              <span className={styles.cardChromeDivider} aria-hidden="true">
                /
              </span>
              <span className={styles.cardChromeIndex}>{section.index}</span>
            </>
          ) : (
            <>
              <span className={styles.cardChromeIndex}>{section.index}</span>
              <span className={styles.cardChromeDivider} aria-hidden="true">
                /
              </span>
              <span className={styles.cardChromeKicker} lang="en">
                {section.kicker}
              </span>
            </>
          )}
        </div>

        {isCover ? (
          <span className={styles.cardChromeEdition} lang="en">
            {PORTFOLIO_PROFILE.edition}
          </span>
        ) : (
          <span className={styles.cardChromeLabel}>{section.labelJa}</span>
        )}
      </header>
      <div className={styles.cardBody} data-card-body="true">
        {children}
      </div>
    </>
  );
};
