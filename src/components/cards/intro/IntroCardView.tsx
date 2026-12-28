import React from 'react';
import { PORTFOLIO_PROFILE, SELECTED_WORKS, type WorkItem } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import styles from './IntroCardView.module.css';

interface IntroCardViewProps {
  onOpenWork: (work: WorkItem) => void;
  onJumpToWorks: () => void;
  onJumpToGallery: () => void;
  onJumpToAbout: () => void;
}

export const IntroCardView: React.FC<IntroCardViewProps> = ({
  onOpenWork,
  onJumpToWorks,
  onJumpToGallery,
  onJumpToAbout,
}) => {
  const showSubName = PORTFOLIO_PROFILE.nameJa !== PORTFOLIO_PROFILE.nameEn;
  const featuredPortraitWorks = SELECTED_WORKS.filter((w) => w.isPortraitMedia).slice(0, 2);
  const featuredToolWork = SELECTED_WORKS.find((w) => w.id === 'verticut-editor');
  const featuredWebWork = SELECTED_WORKS.find((w) => w.id === 'nomad-cafe-info');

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

        <ul className={styles.pillarList} role="list" aria-label="専門領域">
          {PORTFOLIO_PROFILE.focusPillars.map((pillar) => (
            <li key={pillar.label} className={styles.pillarItem}>
              <span className={styles.pillarNum} lang="en">
                {pillar.label}
              </span>
              <span className={styles.pillarText}>
                <strong>{pillar.title}</strong>
                <span className={styles.pillarDetail}>{pillar.detail}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className={styles.introActions}>
          <button
            type="button"
            className={cx(primitives.button, primitives.buttonSolid)}
            onClick={onJumpToWorks}
          >
            <span>代表実績を見る</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            className={cx(primitives.button, primitives.buttonGhost)}
            onClick={onJumpToGallery}
          >
            <span>動画・作品一覧</span>
            <span aria-hidden="true">→</span>
          </button>
          <button
            type="button"
            className={cx(primitives.button, primitives.buttonGhost)}
            onClick={onJumpToAbout}
          >
            <span>経歴・スキル</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div className={styles.introVisual} aria-label="代表実績プレビュー">
        <div className={styles.showcaseHeader}>
          <span className={styles.showcaseEyebrow} lang="en">
            FEATURED WORKS
          </span>
          <span className={styles.showcaseHint}>クリックで再生・詳細</span>
        </div>

        <div className={styles.showcaseGrid}>
          {featuredPortraitWorks.map((work) => (
            <button
              key={work.id}
              type="button"
              className={styles.showcaseCard}
              onClick={() => onOpenWork(work)}
              aria-label={`${work.title} の詳細・動画を再生`}
            >
              <span className={cx(styles.showcaseThumb, styles.showcaseThumbPortrait)}>
                {work.imageSrc && (
                  <>
                    <img
                      src={work.imageSrc}
                      alt=""
                      aria-hidden="true"
                      className={styles.showcaseBackdrop}
                    />
                    <img
                      src={work.imageSrc}
                      alt={work.title}
                      className={styles.showcaseImgContain}
                    />
                  </>
                )}
                <span className={styles.playBadge} lang="en">
                  ▶ AD
                </span>
                {work.videoVariants && work.videoVariants.length > 1 && (
                  <span className={styles.langBadge}>日/英</span>
                )}
              </span>
              <span className={styles.showcaseTitle}>
                {work.id === 'roastlab-ad' ? 'ROAST LAB. 縦型広告' : 'Anker 100W CM'}
              </span>
            </button>
          ))}

          {featuredToolWork && (
            <button
              type="button"
              className={cx(styles.showcaseCard, styles.showcaseCardWide)}
              onClick={() => onOpenWork(featuredToolWork)}
              aria-label={`${featuredToolWork.title} の詳細・動画を再生`}
            >
              <span className={cx(styles.showcaseThumb, styles.showcaseThumbWide)}>
                {featuredToolWork.imageSrc && (
                  <img
                    src={featuredToolWork.imageSrc}
                    alt={featuredToolWork.title}
                    className={styles.showcaseImgCover}
                  />
                )}
                <span className={styles.playBadge} lang="en">
                  ▶ DEMO
                </span>
              </span>
              <span className={styles.showcaseRow}>
                <span className={styles.showcaseTitle}>VertiCut — 自作縦型動画編集アプリ</span>
                <span className={styles.showcaseMeta} lang="en">
                  React / TS / FFmpeg
                </span>
              </span>
            </button>
          )}
        </div>

        {featuredWebWork && (
          <button
            type="button"
            className={styles.webQuickLink}
            onClick={() => onOpenWork(featuredWebWork)}
          >
            <span className={styles.webQuickMeta}>
              <span className={styles.webQuickTag} lang="en">
                WEB APP
              </span>
              <span className={styles.webQuickTitle}>Nomad Cafe Info</span>
            </span>
            <span className={styles.webQuickArrow} aria-hidden="true">
              詳細を見る →
            </span>
          </button>
        )}
      </div>
    </div>
  );
};
