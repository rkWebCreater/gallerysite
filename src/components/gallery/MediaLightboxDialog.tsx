/** ギャラリー詳細ライトボックス：画像の拡大/幅フィット表示、動画再生、前後ナビゲーションとキーボード操作を提供する */
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { GalleryItem } from '../../data/galleryData';
import primitives from '../../styles/primitives.module.css';
import { cx } from '../../utils/classNames';
import { prefersReducedMotion } from '../../utils/motion';
import { wrapIndex } from '../deck/deckGeometry';
import { ModalDialog } from '../ui/ModalDialog';
import styles from './MediaLightboxDialog.module.css';

type ImageViewMode = 'fit' | 'width' | 'zoom';

const ZOOM_STEPS = [1, 1.5, 2, 2.5] as const;

interface MediaLightboxDialogProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  onEditInDev?: (filename: string) => void;
}

export const MediaLightboxDialog: React.FC<MediaLightboxDialogProps> = ({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
  onEditInDev,
}) => {
  const titleId = useId();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [mediaError, setMediaError] = useState(false);
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  const [viewMode, setViewMode] = useState<ImageViewMode>('fit');
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isTallImage, setIsTallImage] = useState<boolean>(false);
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const pendingVariantSwitchRef = useRef<{ time: number; shouldPlay: boolean } | null>(null);

  const item = activeIndex !== null ? items[activeIndex] ?? null : null;
  const count = items.length;
  const isVideoItem = item?.type === 'video';
  const videoVariants =
    isVideoItem && item?.variants && item.variants.length > 1 ? item.variants : null;
  const activeVariant = videoVariants
    ? videoVariants.find((v) => v.id === activeVariantId) ?? videoVariants[0]
    : null;
  const effectiveSrc = activeVariant?.src ?? item?.src;

  // 別作品へ切り替えたときのみバリアント選択と待機中のシーク状態をリセット
  useEffect(() => {
    setActiveVariantId(null);
    pendingVariantSwitchRef.current = null;
  }, [activeIndex]);

  // 作品切り替え時にズーム倍率・スクロール位置・読み込み状態を確実にリセット
  // 既にキャッシュ済みの画像/動画は即時読み込み完了扱いにし、スピナー残留を防ぐ
  useEffect(() => {
    setMediaError(false);
    setViewMode('fit');
    setZoomScale(1);
    setIsTallImage(false);
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
      stageRef.current.scrollLeft = 0;
    }

    if (!effectiveSrc) {
      setIsMediaLoading(false);
      return;
    }

    if (item?.type === 'image') {
      const img = imgRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        setIsTallImage(img.naturalHeight > img.naturalWidth * 1.4);
        setIsMediaLoading(false);
        return;
      }
    } else if (item?.type === 'video') {
      const video = videoRef.current;
      if (video) {
        video.muted = false;
        if (video.readyState >= 2) {
          setIsMediaLoading(false);
          return;
        }
      }
    }

    setIsMediaLoading(true);
  }, [effectiveSrc, item?.type, activeIndex]);

  // モーダルを閉じたら画面拡張状態もリセット
  useEffect(() => {
    if (activeIndex === null) {
      setIsExpanded(false);
    }
  }, [activeIndex]);

  const resetStageScroll = useCallback(() => {
    if (stageRef.current) {
      stageRef.current.scrollTop = 0;
      stageRef.current.scrollLeft = 0;
    }
  }, []);

  const handleFit = useCallback(() => {
    setViewMode('fit');
    setZoomScale(1);
    resetStageScroll();
  }, [resetStageScroll]);

  const handleFitWidth = useCallback(() => {
    setViewMode('width');
    setZoomScale(1);
    resetStageScroll();
  }, [resetStageScroll]);

  const handleZoomIn = useCallback(() => {
    const next = ZOOM_STEPS.find((step) => step > zoomScale) ?? ZOOM_STEPS[ZOOM_STEPS.length - 1];
    setZoomScale(next);
    setViewMode(next > 1 ? 'zoom' : 'fit');
  }, [zoomScale]);

  const handleZoomOut = useCallback(() => {
    const prev = [...ZOOM_STEPS].reverse().find((step) => step < zoomScale) ?? 1;
    setZoomScale(prev);
    setViewMode(prev > 1 ? 'zoom' : 'fit');
    if (prev === 1) {
      resetStageScroll();
    }
  }, [resetStageScroll, zoomScale]);

  useEffect(() => {
    if (activeIndex === null || !item) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'VIDEO' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (count > 1 && e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        onChangeIndex(wrapIndex(activeIndex + 1, count));
        return;
      }
      if (count > 1 && e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        onChangeIndex(wrapIndex(activeIndex - 1, count));
        return;
      }

      if (item.type === 'image' && item.src && !mediaError && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === '+' || e.key === '=') {
          e.preventDefault();
          handleZoomIn();
        } else if (e.key === '-') {
          e.preventDefault();
          handleZoomOut();
        } else if (e.key === '0') {
          e.preventDefault();
          handleFit();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, count, handleFit, handleZoomIn, handleZoomOut, item, mediaError, onChangeIndex]);

  /** 画像クリック時は縦長画像なら幅フィット、それ以外は150%拡大へトグルする */
  const handleImageClick = () => {
    if (viewMode === 'fit') {
      if (isTallImage) {
        handleFitWidth();
      } else {
        setZoomScale(1.5);
        setViewMode('zoom');
      }
    } else {
      handleFit();
    }
  };

  const handleSelectVariant = useCallback(
    (variantId: string) => {
      if (!videoVariants || activeVariant?.id === variantId) return;
      const video = videoRef.current;
      pendingVariantSwitchRef.current = {
        time: video ? video.currentTime || 0 : 0,
        shouldPlay: video ? !video.paused : !prefersReducedMotion(),
      };
      setActiveVariantId(variantId);
    },
    [activeVariant?.id, videoVariants]
  );

  const showPlaceholder = !effectiveSrc || mediaError;
  const isImageScrollable = item?.type === 'image' && !showPlaceholder && viewMode !== 'fit';
  const canZoomIn = zoomScale < ZOOM_STEPS[ZOOM_STEPS.length - 1];
  const canZoomOut = zoomScale > 1 || viewMode !== 'fit';

  return (
    <ModalDialog
      open={item !== null && activeIndex !== null}
      onClose={onClose}
      titleId={titleId}
      closeLabel="ギャラリー詳細を閉じる"
      dialogClassName={cx(
        styles.lightbox,
        isExpanded && styles.lightboxExpanded,
        isVideoItem && styles.lightboxVideo
      )}
      innerClassName={styles.inner}
      meta={
        item &&
        activeIndex !== null && (
          <>
            <span className={styles.typePill} lang="en">
              {item.type === 'video' ? '▶ VIDEO' : 'IMAGE'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.category}</span>
            {item.year && (
              <>
                <span aria-hidden="true">·</span>
                <span>{item.year}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className={styles.counter}>
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </>
        )
      }
    >
      {item && activeIndex !== null && (
        <>
          {!showPlaceholder && effectiveSrc && (
            <div
              className={styles.viewerToolbar}
              role="toolbar"
              aria-label={item.type === 'video' ? '動画表示・音声切り替え' : '表示サイズ調整'}
            >
              {videoVariants && (
                <div className={styles.viewerGroup} role="group" aria-label="言語・バージョン切り替え">
                  {videoVariants.map((variant) => {
                    const isCurrent = activeVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        className={cx(styles.viewerBtn, isCurrent && styles.viewerBtnActive)}
                        aria-pressed={isCurrent}
                        onClick={() => handleSelectVariant(variant.id)}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {item.type === 'image' && (
                <div className={styles.viewerGroup}>
                  <button
                    type="button"
                    className={cx(styles.viewerBtn, viewMode === 'fit' && styles.viewerBtnActive)}
                    aria-pressed={viewMode === 'fit'}
                    onClick={handleFit}
                  >
                    全体表示
                  </button>
                  <button
                    type="button"
                    className={cx(styles.viewerBtn, viewMode === 'width' && styles.viewerBtnActive)}
                    aria-pressed={viewMode === 'width'}
                    onClick={handleFitWidth}
                  >
                    幅に合わせる
                  </button>

                  <span className={styles.viewerDivider} aria-hidden="true" />

                  <button
                    type="button"
                    className={styles.viewerBtn}
                    disabled={!canZoomOut}
                    onClick={handleZoomOut}
                    aria-label="画像を縮小"
                  >
                    −
                  </button>
                  <span className={styles.zoomReadout} aria-live="polite">
                    {viewMode === 'width' ? '幅100%' : `${Math.round(zoomScale * 100)}%`}
                  </span>
                  <button
                    type="button"
                    className={styles.viewerBtn}
                    disabled={!canZoomIn}
                    onClick={handleZoomIn}
                    aria-label="画像を拡大"
                  >
                    ＋
                  </button>
                </div>
              )}

              <div className={styles.viewerGroup}>
                <button
                  type="button"
                  className={cx(styles.viewerBtn, isExpanded && styles.viewerBtnActive)}
                  aria-pressed={isExpanded}
                  onClick={() => setIsExpanded((prev) => !prev)}
                >
                  {isExpanded ? '通常サイズ' : '画面に広げる'}
                </button>
                {item.type === 'image' && (
                  <a
                    href={item.src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.viewerBtn}
                  >
                    原寸を開く ↗
                  </a>
                )}
              </div>
            </div>
          )}

          <div
            ref={stageRef}
            className={cx(
              styles.stage,
              isVideoItem && !showPlaceholder && styles.stageVideo,
              showPlaceholder && styles.stagePlaceholder,
              isMediaLoading && !showPlaceholder && !isVideoItem && styles.stageLoading,
              isExpanded && styles.stageExpanded,
              isImageScrollable && styles.stageScrollable
            )}
          >
            {!showPlaceholder && effectiveSrc ? (
              <>
                {item.type === 'video' ? (
                  <video
                    ref={videoRef}
                    key={effectiveSrc}
                    className={cx(styles.media, styles.mediaVideo)}
                    src={effectiveSrc}
                    poster={item.poster}
                    controls
                    playsInline
                    muted={false}
                    autoPlay={!prefersReducedMotion() && pendingVariantSwitchRef.current === null}
                    preload="auto"
                    onLoadedMetadata={(e) => {
                      const pending = pendingVariantSwitchRef.current;
                      if (!pending) return;
                      pendingVariantSwitchRef.current = null;
                      const video = e.currentTarget;
                      const safeTime = Number.isFinite(video.duration)
                        ? Math.min(pending.time, Math.max(0, video.duration - 0.05))
                        : pending.time;
                      video.currentTime = safeTime;
                      if (pending.shouldPlay) {
                        video.play().catch(() => {});
                      } else {
                        video.pause();
                      }
                    }}
                    // Safari や自動再生オフ環境でもローディング表示が残らないよう複数イベントで解除する
                    onLoadedData={() => setIsMediaLoading(false)}
                    onCanPlay={() => setIsMediaLoading(false)}
                    onPlaying={() => setIsMediaLoading(false)}
                    onError={() => {
                      setMediaError(true);
                      setIsMediaLoading(false);
                    }}
                  />
                ) : (
                  <img
                    ref={imgRef}
                    key={item.src}
                    className={cx(
                      styles.media,
                      viewMode === 'fit' ? styles.mediaClickable : styles.mediaZoomOut,
                      viewMode === 'width' && styles.mediaFitWidth,
                      viewMode === 'zoom' && styles.mediaZoomed
                    )}
                    style={
                      viewMode === 'zoom'
                        ? ({ '--zoom-scale': zoomScale } as React.CSSProperties)
                        : undefined
                    }
                    src={item.src}
                    alt={item.alt || item.title}
                    decoding="async"
                    onClick={handleImageClick}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      setIsTallImage(img.naturalHeight > img.naturalWidth * 1.4);
                      setIsMediaLoading(false);
                    }}
                    onError={() => {
                      setMediaError(true);
                      setIsMediaLoading(false);
                    }}
                  />
                )}
                {isMediaLoading && (
                  <div className={styles.loadingOverlay} role="status" aria-live="polite">
                    <span className={styles.loadingSpinner} aria-hidden="true" />
                    <span>{item.type === 'video' ? '動画を読み込み中…' : '画像を読み込み中…'}</span>
                  </div>
                )}
              </>
            ) : (
              <div className={cx(primitives.stripedPlaceholder, styles.placeholderBox)}>
                <span className={styles.placeholderBadge} lang="en">
                  {mediaError
                    ? 'MEDIA LOAD ERROR'
                    : item.type === 'video'
                      ? 'VIDEO PLAYER PREVIEW'
                      : 'IMAGE VIEWER PREVIEW'}
                </span>
                <p className={styles.placeholderText}>
                  {mediaError ? (
                    'メディアファイルを読み込めませんでした。ファイルパスや形式をご確認ください。'
                  ) : (
                    <>
                      <code className={cx(primitives.inlineCode, styles.inlineCodeOnStripe)}>
                        src/assets/gallery/
                      </code>{' '}
                      に画像・動画ファイルを入れると、ここに拡大表示されます。
                    </>
                  )}
                </p>
              </div>
            )}
          </div>

          <div className={styles.footer}>
            <div className={styles.info}>
              <h2 id={titleId} className={styles.title}>
                {item.title}
              </h2>
              {item.description && <p className={styles.desc}>{item.description}</p>}
              {item.tools && item.tools.length > 0 && (
                <ul className={primitives.tagList} role="list">
                  {item.tools.map((tool) => (
                    <li key={tool} className={primitives.tagChip}>
                      {tool}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className={styles.nav} role="group" aria-label="作品操作">
              {onEditInDev && item.assetFilename && (
                <button
                  type="button"
                  className={cx(primitives.button, primitives.buttonGhost, primitives.buttonSmall)}
                  onClick={() => onEditInDev(item.assetFilename!)}
                >
                  説明を編集 (DEV)
                </button>
              )}

              {count > 1 && (
                <>
                  <button
                    type="button"
                    className={cx(primitives.button, primitives.buttonGhost, primitives.buttonSmall)}
                    onClick={() => onChangeIndex(wrapIndex(activeIndex - 1, count))}
                    aria-label="前の作品を表示"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    className={cx(primitives.button, primitives.buttonGhost, primitives.buttonSmall)}
                    onClick={() => onChangeIndex(wrapIndex(activeIndex + 1, count))}
                    aria-label="次の作品を表示"
                  >
                    Next →
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </ModalDialog>
  );
};
