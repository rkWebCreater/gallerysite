import React from 'react';
import { PORTFOLIO_PROFILE, SELECTED_WORKS } from '../../data/portfolioData';
import primitives from '../../styles/primitives.module.css';
import { cx } from '../../utils/classNames';
import { CoverPlateArtwork } from '../artwork';
import styles from './IntroCardView.module.css';

interface IntroCardViewProps {
  onJumpToWorks: () => void;
  onJumpToGallery: () => void;
}

export const IntroCardView: React.FC<IntroCardViewProps> = ({
  onJumpToWorks,
  onJumpToGallery,
}) => {
  const showSubName = PORTFOLIO_PROFILE.nameJa !== PORTFOLIO_PROFILE.nameEn;
  const featuredLabel = SELECTED_WORKS[0]?.slug ?? 'Works';

  return (
    <div className={styles.introLayout}>
      <div className={styles.introCopy}>
        <div className={styles.introBadge}>
          <span className={styles.introBadgeDot} aria-hidden="true" />
          <span>{PORTFOLIO_PROFILE.availability}</span>
        </div>

        <p className={styles.introRole} lang="en">
          {PORTFOLIO_PROFILE.roleEn}
        </p>

        <h2 className={styles.introName}>
          <span className={styles.introNameEn} lang="en">
            {PORTFOLIO_PROFILE.nameEn}
          </span>
          {showSubName && <span className={styles.introNameJa}>{PORTFOLIO_PROFILE.nameJa}</span>}
        </h2>

        <p className={styles.introHeadline}>{PORTFOLIO_PROFILE.headline}</p>
        <p className={styles.introLead}>{PORTFOLIO_PROFILE.lead}</p>

        <div className={styles.introActions}>
          <button
            type="button"
            className={cx(primitives.button, primitives.buttonSolid)}
            onClick={onJumpToWorks}
          >
            <span>Works</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            className={cx(primitives.button, primitives.buttonGhost)}
            onClick={onJumpToGallery}
          >
            <span>デザイン・動画ギャラリー</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <dl className={styles.introColophon}>
          <div>
            <dt lang="en">CREATOR</dt>
            <dd lang="en">{PORTFOLIO_PROFILE.nameEn}</dd>
          </div>
          <div>
            <dt lang="en">FEATURED</dt>
            <dd lang="en">{featuredLabel}</dd>
          </div>
          <div>
            <dt lang="en">ARCHIVE</dt>
            <dd>Web / Image / Video</dd>
          </div>
        </dl>
      </div>

      <div className={styles.introVisual}>
        <CoverPlateArtwork />
      </div>
    </div>
  );
};
