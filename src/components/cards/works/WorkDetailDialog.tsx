import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const pendingSwitchRef = useRef<{ time: number; shouldPlay: boolean } | null>(null);

  const variants = work?.videoVariants && work.videoVariants.length > 1 ? work.videoVariants : null;
  const activeVariant = variants
    ? variants.find((v) => v.id === activeVariantId) ?? variants[0]
    : null;
  const effectiveVideoSrc = activeVariant?.src ?? work?.videoSrc;

  useEffect(() => {
    setActiveVariantId(null);
    pendingSwitchRef.current = null;
  }, [work?.id]);

  const handleSelectVariant = useCallback(
    (variantId: string) => {
      if (!variants || activeVariant?.id === variantId) return;
      const video = videoRef.current;
      pendingSwitchRef.current = {
        time: video ? video.currentTime || 0 : 0,
        shouldPlay: video ? !video.paused : false,
      };
      setActiveVariantId(variantId);
    },
    [activeVariant?.id, variants]
  );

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
          {variants && (
            <div className={styles.variantBar} role="group" aria-label="言語・バージョン切り替え">
              <span className={styles.variantLabel}>言語・バージョン切替</span>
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
                poster={work.imageSrc}
                controls
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  const pending = pendingSwitchRef.current;
                  if (!pending) return;
                  pendingSwitchRef.current = null;
                  const video = e.currentTarget;
                  const safeTime = Number.isFinite(video.duration)
                    ? Math.min(pending.time, Math.max(0, video.duration - 0.05))
                    : pending.time;
                  video.currentTime = safeTime;
                  if (pending.shouldPlay) {
                    video.play().catch(() => {});
                  }
                }}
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
          </div>

          <dl className={styles.specs}>
            <div>
              <dt lang="en">Role</dt>
              <dd>{work.role}</dd>
            </div>
            <div>
              <dt lang="en">Period</dt>
              <dd>{work.period}</dd>
            </div>
            <div>
              <dt lang="en">Team</dt>
              <dd>{work.team}</dd>
            </div>
            <div>
              <dt lang="en">Year</dt>
              <dd>{work.year}</dd>
            </div>
          </dl>

          <div className={styles.story}>
            <section>
              <h3>Challenge / 課題・狙い</h3>
              <p>{work.challenge}</p>
            </section>
            <section>
              <h3>Approach / 設計・制作の工夫</h3>
              <p>{work.approach}</p>
            </section>
            <section>
              <h3>Outcome / 成果・運用メリット</h3>
              <p>{work.outcome}</p>
            </section>
            {work.points.length > 0 && (
              <section className={styles.pointsBox}>
                <h3>Key Points / アピールポイント</h3>
                <ul className={styles.pointsList} role="list">
                  {work.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            )}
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
