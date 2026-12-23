/** ギャラリー一覧の1作品カード：軽量ポスターを即時表示し、マウスホバー時のみ遅延で動画プレビューを重ねる */
import React, { useEffect, useRef, useState } from 'react';
import type { GalleryItem } from '../../data/galleryData';
import primitives from '../../styles/primitives.module.css';
import { cx } from '../../utils/classNames';
import { prefersReducedMotion } from '../../utils/motion';
import { GalleryPlaceholderIcon } from '../ui/Icons';
import styles from './MediaGallery.module.css';

interface GalleryCardThumbProps {
  item: GalleryItem;
  onOpen: () => void;
  /** ライトボックス表示中は一覧側 <video> のマウントを止め、同一URLのキャッシュ競合を防ぐ */
  isLightboxOpen?: boolean;
}

const HOVER_PREVIEW_DELAY_MS = 280;

export const GalleryCardThumb: React.FC<GalleryCardThumbProps> = ({
  item,
  onOpen,
  isLightboxOpen = false,
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);// <video> のマウントを維持しつつ src を切り替えることで、ライトボックス側と同一URLのデコーダ・通信キャッシュが競合しないようにする
  const hoverTimerRef = useRef<number | null>(null); // マウスホバー時の動画プレビュー開始を遅延させるタイマーID
  const [mediaError, setMediaError] = useState(false);// <video> または <img> の読み込みエラーを検知し、プレースホルダー表示に切り替える
  const [isHoverPreviewing, setIsHoverPreviewing] = useState(false);// マウスホバー時に動画プレビューを重ねて再生中かどうか
  const [isVideoReady, setIsVideoReady] = useState(false);// <video> の再生準備が整い、フェードイン表示できる状態かどうか
  const [isTallImage, setIsTallImage] = useState(false);

  // 動画プレビュー用の軽量ポスター画像。未指定の場合はサムネイルを代用する
  const previewPoster = item.poster ?? item.thumbSrc;

  // 一覧表示では <video> をマウントせず軽量静止画のみ描画し、ドラッグ・スクロール負荷を抑える
  const hasPosterOverlayMode = item.type === 'video' && Boolean(item.src) && Boolean(previewPoster);

  // サムネイルや動画URLが切り替わった場合は、動画プレビュー状態をリセットする
  useEffect(() => {
    setMediaError(false);
    setIsHoverPreviewing(false);
    setIsVideoReady(false);
    const img = imgRef.current;
    if (item.type === 'image' && img && img.complete && img.naturalWidth > 0) {
      setIsTallImage(img.naturalHeight > img.naturalWidth * 1.4);
    } else {
      setIsTallImage(false);
    }
  }, [item.src, item.type, item.poster, item.thumbSrc]);

  const cancelHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cancelHoverTimer();
    };
  }, []);

  // マウスホバーが離れた場合は動画プレビューを停止する
  const stopPreview = () => {
    cancelHoverTimer();
    const video = videoRef.current;
    if (video) {
      if (!video.paused) {
        video.pause();
      }
      // ライトボックス側と同一URLのデコーダ・通信キャッシュが競合しないよう即座に解放する
      video.removeAttribute('src');
      video.load();
    }
    setIsHoverPreviewing(false);
    setIsVideoReady(false);
  };

  useEffect(() => {
    if (!isLightboxOpen) return;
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
  }, [isLightboxOpen]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    // タッチ端末のタップ発火による無駄な動画デコードを防ぎ、マウスホバー時のみ再生する
    if (e.pointerType !== 'mouse') return;
    if (item.type !== 'video' || !item.src || mediaError) return;
    if (prefersReducedMotion()) return;

    cancelHoverTimer();
    // ドラッグ開始やカーソル通過だけで大容量動画のデコードが始まらないよう短い遅延を入れる
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      if (hasPosterOverlayMode) {
        setIsVideoReady(false);
        setIsHoverPreviewing(true);
      } else {
        videoRef.current?.play().catch(() => {
          // 自動再生が許可されない場合や読み込み前は何もしない
        });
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
        <span className={styles.frame}>
          {item.src && !mediaError ? (
            hasPosterOverlayMode ? (
              <>
                {/* 静止画サムネイルを常に残し、動画の描画準備が整ってから重ねてフェードインする */}
                <img
                  className={styles.media}
                  src={previewPoster}
                  alt={item.alt || item.title}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  width={640}
                  height={420}
                  onError={() => setMediaError(true)}
                />
                {isHoverPreviewing && !isLightboxOpen && (
                  <video
                    ref={videoRef}
                    className={cx(
                      styles.media,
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
                className={cx(styles.media, isTallImage && styles.mediaTop)}
                src={item.src}
                alt={item.alt || item.title}
                loading="eager"
                decoding="async"
                draggable={false}
                width={640}
                height={420}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  setIsTallImage(img.naturalHeight > img.naturalWidth * 1.4);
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
