import React from 'react';
import { SELECTED_WORKS, type WorkItem } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import { WorkArtwork } from '../../artwork';
import styles from './WorksCardView.module.css';

interface WorksCardViewProps {
  onOpenWork: (work: WorkItem) => void;
}

export const WorksCardView: React.FC<WorksCardViewProps> = ({ onOpenWork }) => {
  return (
    <div className={primitives.sectionLayout}>
      <div className={primitives.sectionHeading}>
        <h2 className={primitives.sectionTitle}>
          <span className={primitives.sectionTitleEn} lang="en">
            Works
          </span>
          <span className={primitives.sectionTitleJa}>代表実績</span>
        </h2>
        <p className={primitives.sectionCaption}>
          クリックで動画再生・制作詳細を表示します。
        </p>
      </div>

      <ul className={styles.worksGrid} role="list">
        {SELECTED_WORKS.map((work) => {
          const hasVideo = Boolean(
            work.videoSrc || (work.videoVariants && work.videoVariants.length > 0)
          );
          const hasVariants = Boolean(work.videoVariants && work.videoVariants.length > 1);
          const mediaBadgeLabel = hasVideo
            ? hasVariants
              ? '▶ 動画 · 日/英'
              : '▶ 動画'
            : work.url
              ? 'LIVE'
              : null;

          return (
            <li key={work.id} className={styles.workTile}>
              <article className={styles.workCard}>
                <div
                  className={cx(
                    styles.workMedia,
                    work.isPortraitMedia && styles.workMediaPortrait
                  )}
                  aria-hidden="true"
                >
                  {work.imageSrc ? (
                    work.isPortraitMedia ? (
                      <>
                        <img
                          src={work.imageSrc}
                          alt=""
                          className={styles.workMediaBackdrop}
                          decoding="async"
                          draggable={false}
                        />
                        <img
                          src={work.imageSrc}
                          alt=""
                          className={styles.workMediaImgContain}
                          decoding="async"
                          draggable={false}
                        />
                      </>
                    ) : (
                      <img
                        src={work.imageSrc}
                        alt=""
                        className={styles.workMediaImgCover}
                        decoding="async"
                        draggable={false}
                      />
                    )
                  ) : work.artwork ? (
                    <WorkArtwork variant={work.artwork} />
                  ) : null}

                  {mediaBadgeLabel && (
                    <span
                      className={cx(
                        styles.mediaBadge,
                        hasVideo ? styles.mediaBadgeDark : styles.mediaBadgeLive
                      )}
                    >
                      {mediaBadgeLabel}
                    </span>
                  )}
                </div>

                <div className={styles.workContent}>
                  <div className={styles.workTopline}>
                    <span className={styles.workNum} lang="en">
                      {work.number}
                    </span>
                    <span className={styles.workDot} aria-hidden="true">
                      ·
                    </span>
                    <span className={styles.workCategory}>{work.shortCategory}</span>
                  </div>

                  <h3 className={styles.workTitle}>
                    <button
                      type="button"
                      className={styles.workTrigger}
                      onClick={() => onOpenWork(work)}
                      aria-label={`${work.title} の${hasVideo ? '動画・詳細' : '詳細'}を開く`}
                    >
                      {work.title}
                    </button>
                  </h3>

                  <p className={styles.workSubtitle}>{work.subtitle}</p>

                  <div className={styles.workFooter}>
                    <span className={styles.detailHint} aria-hidden="true">
                      詳細を見る →
                    </span>
                    {work.url && (
                      <a
                        href={work.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.liveLink}
                      >
                        <span>公開サイト</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
