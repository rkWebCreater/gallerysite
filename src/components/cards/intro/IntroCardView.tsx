import React from 'react';
import { PORTFOLIO_PROFILE } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import { CoverPlateArtwork } from '../../artwork';
import styles from './IntroCardView.module.css';

interface IntroCardViewProps {
  onJumpToWorks: () => void;
  onJumpToGallery: () => void;
}

export const IntroCardView: React.FC<IntroCardViewProps> = ({
  onJumpToWorks,
  onJumpToGallery,
}) => {
  return (
    <div className={styles.coverLayout}>
      <div className={styles.coverMain}>
        <div className={styles.heroCol}>
          <div className={styles.badge}>
            <span className={styles.badgeDot} aria-hidden="true" />
            <span>{PORTFOLIO_PROFILE.availability}</span>
          </div>

          <div className={styles.hero}>
            <p className={styles.role} lang="en">
              {PORTFOLIO_PROFILE.roleEn}
            </p>

            <h2 className={styles.name} lang="en">
              {PORTFOLIO_PROFILE.nameEn}
            </h2>

            <p className={styles.headline}>{PORTFOLIO_PROFILE.headline}</p>
            <p className={styles.lead}>{PORTFOLIO_PROFILE.lead}</p>

            <div className={styles.actions}>
              <button
                type="button"
                className={cx(primitives.button, primitives.buttonSolid, styles.primaryCta)}
                onClick={onJumpToWorks}
              >
                <span>代表実績を見る</span>
                <span aria-hidden="true">→</span>
              </button>
              <button type="button" className={styles.secondaryLink} onClick={onJumpToGallery}>
                <span>作品一覧を見る</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>

        <div className={styles.visualCol}>
          <CoverPlateArtwork />
        </div>
      </div>

      <div className={styles.footerBar}>
        <ul className={styles.scopeList} role="list" aria-label="主な専門領域">
          {PORTFOLIO_PROFILE.coverScopeTags.map((tag, index) => (
            <li key={tag} className={styles.scopeItem}>
              {index > 0 && (
                <span className={styles.scopeSep} aria-hidden="true">
                  ·
                </span>
              )}
              <span lang="en">{tag}</span>
            </li>
          ))}
        </ul>
        <span className={styles.locationMeta} lang="en">
          Full Remote · Japan
        </span>
      </div>
    </div>
  );
};
