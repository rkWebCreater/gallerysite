import React, { useId } from 'react';
import type { WorkItem } from '../../../data/portfolioData';
import { useVideoVariantPlayer } from '../../../hooks/useVideoVariantPlayer';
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
  const {
    videoRef,
    variants,
    activeVariant,
    effectiveSrc: effectiveVideoSrc,
    effectivePoster,
    selectVariant: handleSelectVariant,
    handleLoadedMetadata,
  } = useVideoVariantPlayer({
    resetKey: work?.id,
    baseSrc: work?.videoSrc,
    basePoster: work?.imageSrc,
    variants: work?.videoVariants,
  });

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
              Work {work.number}
            </span>
            <span aria-hidden="true">·</span>
            <span lang="en">{work.year}</span>
            <span aria-hidden="true">·</span>
            <span>{work.shortCategory}</span>
          </>
        )
      }
    >
      {work && (
        <>
          {variants && (
            <div className={styles.variantBar} role="group" aria-label="言語・バージョン切り替え">
              <span className={styles.variantLabel}>言語・バージョン</span>
              <div className={styles.variantButtons}>
                {variants.map((variant) => {
                  const isCurrent = activeVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      className={cx(styles.variantBtn, isCurrent && styles.variantBtnActive)}
                      aria-pressed={isCurrent}
                      onClick={() => handleSelectVariant(variant.id)}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div
            className={cx(
              styles.visual,
              effectiveVideoSrc && styles.visualVideo,
              work.isPortraitMedia && !effectiveVideoSrc && styles.visualPortrait
            )}
          >
            {effectiveVideoSrc ? (
              <video
                ref={videoRef}
                key={effectiveVideoSrc}
                className={styles.videoPlayer}
                src={effectiveVideoSrc}
                poster={effectivePoster}
                controls
                playsInline
                preload="metadata"
                onLoadedMetadata={handleLoadedMetadata}
              />
            ) : work.imageSrc ? (
              <img src={work.imageSrc} alt={work.title} className={styles.imagePreview} />
            ) : work.artwork ? (
              <WorkArtwork variant={work.artwork} />
            ) : null}
          </div>

          <div className={styles.titleRow}>
            <div className={styles.titleBlock}>
              <h2 id={titleId} className={styles.title}>
                {work.title}
              </h2>
              <p className={styles.subtitle}>{work.subtitle}</p>
            </div>

            {(work.url || work.repoUrl) && (
              <div className={styles.actionGroup}>
                {work.url && (
                  <a
                    href={work.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cx(primitives.button, primitives.buttonSolid, primitives.buttonSmall)}
                  >
                    <span>サイトを開く</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
                {work.repoUrl && (
                  <a
                    href={work.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cx(primitives.button, primitives.buttonGhost, primitives.buttonSmall)}
                  >
                    <span>GitHub</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
              </div>
            )}
          </div>

          <dl className={styles.specs}>
            <div>
              <dt>担当範囲</dt>
              <dd>{work.role}</dd>
            </div>
            <div>
              <dt>制作期間</dt>
              <dd>{work.period}</dd>
            </div>
            <div>
              <dt>体制</dt>
              <dd>{work.team}</dd>
            </div>
          </dl>

          <div className={styles.story}>
            <section className={styles.storyItem}>
              <h3>課題</h3>
              <p>{work.challenge}</p>
            </section>
            <section className={styles.storyItem}>
              <h3>工夫</h3>
              <p>{work.approach}</p>
            </section>
            <section className={styles.storyItem}>
              <h3>成果</h3>
              <p>{work.outcome}</p>
            </section>
          </div>

          <div className={styles.deliverables}>
            <span className={styles.deliverablesLabel} lang="en">
              Tools &amp; Stack
            </span>
            <ul className={primitives.tagList} role="list">
              {work.tools.map((tool) => (
                <li key={tool} className={primitives.tagChip}>
                  {tool}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </ModalDialog>
  );
};
