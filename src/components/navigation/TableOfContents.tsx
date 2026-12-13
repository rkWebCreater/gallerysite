import React from 'react';
import type { DeckSectionMeta } from '../../data/portfolioData';
import { cx } from '../../utils/classNames';
import styles from './TableOfContents.module.css';

interface TableOfContentsProps {
  sections: DeckSectionMeta[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({
  sections,
  activeIndex,
  onSelect,
}) => {
  return (
    <nav className={styles.toc} aria-label="目次">
      <div className={styles.header}>
        <span className={styles.eyebrow} lang="en">
          INDEX
        </span>
        <span className={styles.titleJa}>目次</span>
        <span className={styles.count} aria-hidden="true">
          {sections[activeIndex]?.index} / {String(sections.length).padStart(2, '0')}
        </span>
      </div>

      <ol className={styles.list} role="list">
        {sections.map((section, idx) => {
          const isActive = idx === activeIndex;
          return (
            <li key={section.id} className={styles.item}>
              <button
                type="button"
                className={cx(styles.button, isActive && styles.isActive)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`${section.index} ${section.labelJa}`}
                onClick={() => onSelect(idx)}
              >
                <span className={styles.num} aria-hidden="true">
                  {section.index}
                </span>
                <span className={styles.labelDesktop} aria-hidden="true">
                  {section.labelJa}
                </span>
                <span className={styles.labelMobile} aria-hidden="true">
                  {section.shortJa}
                </span>
                <span className={styles.sub} lang="en" aria-hidden="true">
                  {section.labelEn}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className={styles.hint} aria-hidden="true">
        <span className={styles.hintDot} />
        <span>スワイプ・矢印キーで切替</span>
      </div>
    </nav>
  );
};
