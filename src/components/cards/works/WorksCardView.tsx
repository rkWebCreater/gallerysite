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
        <div>
          <h2 className={primitives.sectionTitle}>
            <span className={primitives.sectionTitleEn} lang="en">
              Works
            </span>
            <span className={primitives.sectionTitleJa}>代表実績・プロジェクト（厳選4件）</span>
          </h2>
        </div>
        <p className={primitives.sectionCaption}>
          Web広告動画・自作編集ツール・公開Webサービスの詳細と実動画をご覧いただけます。
        </p>
      </div>

      <ul className={styles.worksGrid} role="list">
        {SELECTED_WORKS.map((work) => {
          const hasVideo = Boolean(work.videoSrc || (work.videoVariants && work.videoVariants.length > 0));
          const hasVariants = Boolean(work.videoVariants && work.videoVariants.length > 1);

          return (
            <li key={work.id} className={styles.workTile}>
              <article className={styles.workFeatureCard}>
                <button
                  type="button"
                  className={cx(styles.workMedia, work.isPortraitMedia && styles.workMediaPortrait)}
                  onClick={() => onOpenWork(work)}
                  aria-label={`${work.title} の${hasVideo ? '動画・詳細' : '詳細'}を開く`}
                >
                  {work.imageSrc ? (
                    work.isPortraitMedia ? (
                      <>
                        <img
                          src={work.imageSrc}
                          alt=""
                          aria-hidden="true"
                          className={styles.workMediaBackdrop}
                        />
                        <img
                          src={work.imageSrc}
                          alt={work.title}
                          className={styles.workMediaImgContain}
                        />
                      </>
                    ) : (
                      <img
                        src={work.imageSrc}
                        alt={work.title}
                        className={styles.workMediaImgCover}
                      />
                    )
                  ) : work.artwork ? (
                    <WorkArtwork variant={work.artwork} />
                  ) : null}

                  <span className={styles.workBadges}>
                    {hasVideo && (
                      <span className={cx(styles.mediaBadge, styles.mediaBadgeDark)} lang="en">
                        ▶ 再生可
                      </span>
                    )}
                    {hasVariants && (
                      <span className={cx(styles.mediaBadge, styles.mediaBadgeLight)}>
                        日/英対応
                      </span>
                    )}
                  </span>

                  <span className={styles.workYear} lang="en">
                    {work.year}
                  </span>
                </button>

                <div className={styles.workContent}>
                  <div className={styles.workTopline}>
                    <span className={styles.workNum} lang="en">
                      {work.number}
                    </span>
                    <span className={styles.workPeriod}>期間：{work.period}</span>
                  </div>

                  <h3 className={styles.workTitle}>{work.title}</h3>
                  <p className={styles.workSubtitle}>{work.subtitle}</p>

                  <ul className={styles.workTools} role="list" aria-label="使用ツール・技術">
                    {work.tools.slice(0, 4).map((tool) => (
                      <li key={tool} className={styles.workToolChip}>
                        {tool}
                      </li>
                    ))}
                  </ul>

                  <div className={styles.workActions}>
                    <button
                      type="button"
                      className={cx(
                        primitives.button,
                        primitives.buttonSolid,
                        primitives.buttonSmall
                      )}
                      onClick={() => onOpenWork(work)}
                    >
                      <span>{hasVideo ? '詳細・動画を見る' : '制作詳細を見る'}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                    {work.url && (
                      <a
                        href={work.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cx(
                          primitives.button,
                          primitives.buttonGhost,
                          primitives.buttonSmall,
                          styles.workSiteLink
                        )}
                      >
                        <span>サイトを開く</span>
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
