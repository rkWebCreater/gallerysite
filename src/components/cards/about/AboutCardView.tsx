import React from 'react';
import { CAPABILITY_PILLARS, PORTFOLIO_PROFILE } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import styles from './AboutCardView.module.css';

export const AboutCardView: React.FC = () => {
  return (
    <div className={primitives.sectionLayout}>
      <div className={primitives.sectionHeading}>
        <h2 className={primitives.sectionTitle}>
          <span className={primitives.sectionTitleEn} lang="en">
            Profile
          </span>
          <span className={primitives.sectionTitleJa}>プロフィール・対応領域</span>
        </h2>
        <p className={primitives.sectionCaption}>
          フルリモート対応 · 企画〜編集・実装まで一貫
        </p>
      </div>

      <div className={styles.bioBar}>
        <span className={styles.monogram} lang="en" aria-hidden="true">
          {PORTFOLIO_PROFILE.monogram}
        </span>
        <div className={styles.bioText}>
          <div className={styles.bioHead}>
            <span className={styles.bioName}>{PORTFOLIO_PROFILE.nameJa}</span>
            <span className={styles.bioRole}>{PORTFOLIO_PROFILE.roleJa}</span>
          </div>
          <p className={styles.bioSummary}>{PORTFOLIO_PROFILE.bioSummary}</p>
        </div>
      </div>

      <div className={styles.pillarGrid}>
        {CAPABILITY_PILLARS.map((pillar) => (
          <section
            key={pillar.id}
            className={cx(styles.pillarCard, pillar.isPrimary && styles.pillarCardPrimary)}
          >
            <div className={styles.pillarTop}>
              <span className={styles.pillarIndex} lang="en">
                {pillar.index}
              </span>
              {pillar.isPrimary && (
                <span className={styles.primaryTag} lang="en">
                  MAIN
                </span>
              )}
            </div>

            <h3 className={styles.pillarTitle}>{pillar.titleJa}</h3>
            <p className={styles.pillarSummary}>{pillar.summary}</p>

            <ul className={cx(primitives.tagList, styles.pillarTags)} role="list">
              {pillar.tags.map((tag) => (
                <li key={tag} className={cx(primitives.tagChip, styles.pillarTag)}>
                  {tag}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <ul className={styles.highlightStrip} role="list" aria-label="進行スタイル">
        {PORTFOLIO_PROFILE.remoteHighlights.map((item) => (
          <li key={item.label} className={styles.highlightItem}>
            <span className={styles.highlightLabel}>{item.label}</span>
            <span className={styles.highlightText}>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
