/** ギャラリー一覧の1作品カード：縦長メディアはぼかし背景＋containで上下切れを防止し、ホバー時のみ動画プレビューを重ねる */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { GalleryItem, GalleryMediaType } from '../../data/galleryData';
import primitives from '../../styles/primitives.module.css';
import { cx } from '../../utils/classNames';
import { prefersReducedMotion } from '../../utils/motion';
import { GalleryPlaceholderIcon } from '../ui/Icons';
import styles from './MediaGallery.module.css';

interface GalleryCardThumbProps {
  item: GalleryItem;
  onOpen: () => void;
  /** ファーストビュー付近のサムネイルは eager 読み込みにする */
  priority?: boolean;
  /** ライトボックス表示中は一覧側 <video> のマウントを止め、同一URLのキャッシュ競合を防ぐ */
  isLightboxOpen?: boolean;
}

const HOVER_PREVIEW_DELAY_MS = 280;
const PORTRAIT_ASPECT_RATIO = 1.15;
const TALL_IMAGE_ASPECT_RATIO = 1.4;
const NARROW_IMAGE_MAX_RATIO = 1.38;

function classifyMediaAspect(
  naturalWidth: number,
  naturalHeight: number,
  type: GalleryMediaType
) {
  const isPortraitMedia = naturalHeight > naturalWidth * PORTRAIT_ASPECT_RATIO;
  const isTallImage = type === 'image' && naturalHeight > naturalWidth * TALL_IMAGE_ASPECT_RATIO;
  const isContainImage =
    type === 'image' && !isTallImage && naturalWidth / naturalHeight < NARROW_IMAGE_MAX_RATIO;
  return { isPortraitMedia, isTallImage, isContainImage };
}

export const GalleryCardThumb: React.FC<GalleryCardThumbProps> = ({
  item,
  onOpen,
  priority = false,
  isLightboxOpen = false,
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const [mediaError, setMediaError] = useState(false);
  const [isHoverPreviewing, setIsHoverPreviewing] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isPortraitMedia, setIsPortraitMedia] = useState(false);
  const [isTallImage, setIsTallImage] = useState(false);
  const [isContainImage, setIsContainImage] = useState(false);

  const previewPoster = item.poster ?? item.thumbSrc;
  const hasPosterOverlayMode = item.type === 'video' && Boolean(item.src) && Boolean(previewPoster);
  const imgLoading = priority ? 'eager' : 'lazy';

  useEffect(() => {
    setMediaError(false);
    setIsHoverPreviewing(false);
    setIsVideoReady(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      const aspect = classifyMediaAspect(img.naturalWidth, img.naturalHeight, item.type);
      setIsPortraitMedia(aspect.isPortraitMedia);
      setIsTallImage(aspect.isTallImage);
      setIsContainImage(aspect.isContainImage);
    } else {
      setIsPortraitMedia(false);
      setIsTallImage(false);
      setIsContainImage(false);
    }
  }, [item.src, item.type, item.poster, item.thumbSrc]);

  const cancelHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cancelHoverTimer();
    };
  }, [cancelHoverTimer]);

  const stopPreview = useCallback(() => {
    cancelHoverTimer();
    const video = videoRef.current;
    if (video) {
      if (!video.paused) {
        video.pause();
      }
      video.removeAttribute('src');
      video.load();
    }
    setIsHoverPreviewing(false);
    setIsVideoReady(false);
  }, [cancelHoverTimer]);

  useEffect(() => {
    if (isLightboxOpen) {
      stopPreview();
    }
  }, [isLightboxOpen, stopPreview]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (item.type !== 'video' || !item.src || mediaError) return;
    if (prefersReducedMotion()) return;

    cancelHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      if (hasPosterOverlayMode) {
        setIsVideoReady(false);
        setIsHoverPreviewing(true);
      } else {
        videoRef.current?.play().catch(() => {});
      }
    }, HOVER_PREVIEW_DELAY_MS);
  };

  const handleClick = () => {
    stopPreview();
    onOpen();
  };

  return (
    <li className={styles.card}>
      <button
        type="button"
        className={styles.cardButton}
        onClick={handleClick}
        onPointerDown={stopPreview}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={stopPreview}
        onBlur={stopPreview}
        aria-label={`${item.title}（${item.type === 'video' ? '動画' : '画像'}）を拡大表示`}
      >
        <span className={cx(styles.frame, isPortraitMedia && styles.framePortrait)}>
          {item.src && !mediaError ? (
            hasPosterOverlayMode ? (
              <>
                {isPortraitMedia && (
                  <img
                    className={styles.mediaBackdrop}
                    src={previewPoster}
                    alt=""
                    aria-hidden="true"
                    loading={imgLoading}
                    decoding="async"
                    draggable={false}
                  />
                )}
                <img
                  ref={imgRef}
                  className={cx(styles.media, isPortraitMedia && styles.mediaContain)}
                  src={previewPoster}
                  alt={item.alt || item.title}
                  loading={imgLoading}
                  decoding="async"
                  draggable={false}
                  width={640}
                  height={420}
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    const aspect = classifyMediaAspect(
                      img.naturalWidth,
                      img.naturalHeight,
                      item.type
                    );
                    setIsPortraitMedia(aspect.isPortraitMedia);
                  }}
                  onError={() => setMediaError(true)}
                />
                {isHoverPreviewing && !isLightboxOpen && (
                  <video
                    ref={videoRef}
                    className={cx(
                      styles.media,
                      isPortraitMedia && styles.mediaContain,
                      styles.videoOverlay,
                      isVideoReady && styles.videoOverlayVisible
                    )}
                    src={item.src}
                    muted
                    loop
                    autoPlay
                    playsInline
                    preload="auto"
                    width={640}
                    height={420}
                    onPlaying={() => setIsVideoReady(true)}
                    onError={() => {
                      setIsHoverPreviewing(false);
                      setIsVideoReady(false);
                    }}
                  />
                )}
              </>
            ) : item.type === 'video' ? (
              !isLightboxOpen ? (
                <video
                  ref={videoRef}
                  className={styles.media}
                  src={item.src}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  width={640}
                  height={420}
                  onError={() => setMediaError(true)}
                />
              ) : (
                <span className={cx(primitives.stripedPlaceholder, styles.slotPlaceholder)} aria-hidden="true">
                  <GalleryPlaceholderIcon type={item.type} className={styles.slotIcon} />
                  <span className={styles.slotBadge} lang="en">
                    PLAYING
                  </span>
                </span>
              )
            ) : (
              <img
                ref={imgRef}
                className={cx(
                  styles.media,
                  isTallImage && styles.mediaTop,
                  isContainImage && styles.mediaContain
                )}
                src={item.src}
                alt={item.alt || item.title}
                loading={imgLoading}
                decoding="async"
                draggable={false}
                width={640}
                height={420}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  const aspect = classifyMediaAspect(
                    img.naturalWidth,
                    img.naturalHeight,
                    item.type
                  );
                  setIsTallImage(aspect.isTallImage);
                  setIsContainImage(aspect.isContainImage);
                }}
                onError={() => setMediaError(true)}
              />
            )
          ) : (
            <span className={cx(primitives.stripedPlaceholder, styles.slotPlaceholder)} aria-hidden="true">
              <GalleryPlaceholderIcon type={item.type} className={styles.slotIcon} />
              <span className={styles.slotBadge} lang="en">
                {item.isTemplateSlot ? 'TEMPLATE SLOT' : 'MEDIA'}
              </span>
            </span>
          )}

          {item.variantBadge && (
            <span className={styles.variantBadge}>{item.variantBadge}</span>
          )}

          <span
            className={cx(styles.badge, item.type === 'video' && styles.badgeVideo)}
            lang="en"
          >
            {item.type === 'video' ? '▶ Video' : 'Image'}
          </span>
        </span>
      </button>
      <div className={styles.meta}>
        <span className={styles.category}>{item.category}</span>
        <h3 className={styles.title}>{item.title}</h3>
      </div>
    </li>
  );
};
