import React, { useId } from 'react';
import type { WorkItem } from '../../../data/portfolioData';
import primitives from '../../../styles/primitives.module.css';
import { cx } from '../../../utils/classNames';
import { WorkArtwork } from '../../artwork';
import { ModalDialog } from '../../ui/ModalDialog';
import styles from './WorkDetailDialog.module.css';

interface WorkDetailDialogProps {
  work: WorkItem | null;
  onClose: () => void;
}

export const WorkDetailDialog: React.FC<WorkDetailDialogProps> = ({ work, onClose }) => {
  const titleId = useId();

  return (
    <ModalDialog
      open={work !== null}
      onClose={onClose}
      titleId={titleId}
      closeLabel="プロジェクト詳細を閉じる"
      innerClassName={styles.inner}
      meta={
        work && (
          <>
            <span className={styles.num} lang="en">
              {work.number}
            </span>
            <span aria-hidden="true">·</span>
            <span lang="en">{work.year}</span>
            <span aria-hidden="true">·</span>
            <span lang="en">{work.category}</span>
          </>
        )
      }
    >
      {work && (
        <>
          <div className={styles.visual}>
            <WorkArtwork variant={work.artwork} />
          </div>

          <div className={styles.titleRow}>
            <div className={styles.titleBlock}>
              <h2 id={titleId} className={styles.title} lang="en">
                {work.title}
              </h2>
              <p className={styles.subtitle}>{work.subtitle}</p>
            </div>

            {work.url && (
              <a
                href={work.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cx(primitives.button, primitives.buttonSolid)}
              >
                <span>サイトを開く</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          <dl className={styles.specs}>
            <div>
              <dt lang="en">Project</dt>
              <dd lang="en">{work.slug}</dd>
            </div>
            <div>
              <dt lang="en">Role</dt>
              <dd lang="en">{work.role}</dd>
            </div>
            <div>
              <dt lang="en">Year</dt>
              <dd>{work.year}</dd>
            </div>
          </dl>

          <div className={styles.story}>
            <section>
              <h3>Overview / 概要</h3>
              <p>{work.summary}</p>
            </section>
            <section>
              <h3>UI &amp; Design Point / 設計のポイント</h3>
              <p>{work.challenge}</p>
            </section>
            <section>
              <h3>Features / 特徴</h3>
              <p>{work.outcome}</p>
            </section>
          </div>

          <div className={styles.deliverables}>
            <span className={styles.deliverablesLabel} lang="en">
              Scope &amp; Stack
            </span>
            <ul className={primitives.tagList} role="list">
              {work.deliverables.map((item) => (
                <li key={item} className={primitives.tagChip} lang="en">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </ModalDialog>
  );
};
