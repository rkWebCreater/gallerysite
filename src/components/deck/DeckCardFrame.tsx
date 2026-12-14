import React from 'react';
import type { DeckSectionMeta } from '../../data/portfolioData';
import styles from './CardDeck.module.css';

interface DeckCardFrameProps {
  section: DeckSectionMeta;
  children: React.ReactNode;
}

export const DeckCardFrame: React.FC<DeckCardFrameProps> = ({ section, children }) => (
  <>
    <header className={styles.cardChrome}>
      <div className={styles.cardChromeMeta}>
        <span className={styles.cardChromeIndex}>{section.index}</span>
        <span className={styles.cardChromeDivider} aria-hidden="true">
          /
        </span>
        <span className={styles.cardChromeKicker} lang="en">
          {section.kicker}
        </span>
      </div>
      <span className={styles.cardChromeLabel}>{section.labelJa}</span>
    </header>
    <div className={styles.cardBody} data-card-body="true">
      {children}
    </div>
  </>
);
