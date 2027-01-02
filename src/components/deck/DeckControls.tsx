/** カードの前後切り替えボタンと現在位置ドット（PCでは左縦配置、モバイルではカード下部に横配置） */
import React from 'react';
import type { DeckSectionMeta } from '../../data/portfolioData';
import { cx } from '../../utils/classNames';
import { ChevronLeftIcon, ChevronRightIcon } from '../ui/Icons';
import styles from './CardDeck.module.css';
import { wrapIndex } from './deckGeometry';

interface DeckControlsProps {
  sections: DeckSectionMeta[];
  activeIndex: number;
  onNavigate: (nextIndex: number) => void;
}

export const DeckControls: React.FC<DeckControlsProps> = ({
  sections,
  activeIndex,
  onNavigate,
}) => {
  const count = sections.length;
  if (count === 0) return null;
  const isSingle = count <= 1;
  const prevIndex = wrapIndex(activeIndex - 1, count);
  const nextIndex = wrapIndex(activeIndex + 1, count);
  const prevSection = sections[prevIndex];
  const nextSection = sections[nextIndex];

  return (
    <div className={styles.deckControls} role="group" aria-label="カード切り替え操作">
      <button
        type="button"
        className={styles.deckNavBtn}
        disabled={isSingle}
        onClick={() => onNavigate(prevIndex)}
        title={`前のカード: ${prevSection.index} ${prevSection.labelJa}`}
        aria-label={`前のカード: ${prevSection.index} ${prevSection.labelJa}`}
      >
        <span className={styles.deckNavIcon} aria-hidden="true">
          <ChevronLeftIcon />
        </span>
        <span className={styles.deckNavLabel}>Prev</span>
      </button>

      <div className={styles.deckDots} aria-hidden="true">
        {sections.map((sec, idx) => (
          <span
            key={sec.id}
            className={cx(styles.deckDot, idx === activeIndex && styles.deckDotActive)}
          />
        ))}
      </div>

      <button
        type="button"
        className={cx(styles.deckNavBtn, styles.deckNavBtnPrimary)}
        disabled={isSingle}
        onClick={() => onNavigate(nextIndex)}
        title={`次のカード: ${nextSection.index} ${nextSection.labelJa}`}
        aria-label={`次のカード: ${nextSection.index} ${nextSection.labelJa}`}
      >
        <span className={styles.deckNavLabel}>Next: {nextSection.shortJa}</span>
        <span className={styles.deckNavIcon} aria-hidden="true">
          <ChevronRightIcon />
        </span>
      </button>
    </div>
  );
};
