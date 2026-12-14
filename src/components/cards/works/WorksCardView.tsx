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
  const isSingle = SELECTED_WORKS.length === 1;

  return (
    <div className={primitives.sectionLayout}>
      <div className={primitives.sectionHeading}>
        <div>
          <h2 className={primitives.sectionTitle}>
            <span className={primitives.sectionTitleEn} lang="en">
              Works
            </span>
            <span className={primitives.sectionTitleJa}>Web制作・プロジェクト実績</span>
          </h2>
        </div>
        <p className={primitives.sectionCaption}>
          公開サイトへのアクセス、または制作背景・UI設計の詳細をご覧いただけます。
        </p>
      </div>

      <ul className={cx(styles.worksGrid, isSingle && styles.worksGridSingle)} role="list">
        {SELECTED_WORKS.map((work) => (
          <li key={work.id} className={styles.workTile}>
            <article
              className={cx(styles.workFeatureCard, isSingle && styles.workFeatureCardSingle)}
            >
              <div className={styles.workMedia}>
                <WorkArtwork variant={work.artwork} />
                <span className={styles.workYear} lang="en">
                  {work.year}
                </span>
              </div>

              <div className={styles.workContent}>
                <div className={styles.workTopline}>
                  <span className={styles.workNum} lang="en">
                    {work.number} — {work.slug}
                  </span>
                  <span className={styles.workCat} lang="en">
                    {work.category}
                  </span>
                </div>

                <h3 className={styles.workTitle} lang="en">
                  {work.title}
                </h3>
                <p className={styles.workSubtitle}>{work.subtitle}</p>
                <p className={styles.workSummary}>{work.summary}</p>

                <ul className={primitives.tagList} role="list">
                  {work.deliverables.map((tag) => (
                    <li key={tag} className={primitives.tagChip} lang="en">
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className={styles.workActions}>
                  {work.url && (
                    <a
                      href={work.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cx(primitives.button, primitives.buttonSolid, styles.workSiteLink)}
                    >
                      <span>{work.slug} を開く</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <button
                    type="button"
                    className={cx(primitives.button, primitives.buttonGhost)}
                    onClick={() => onOpenWork(work)}
                  >
                    <span>制作詳細を見る</span>
                  </button>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
};
