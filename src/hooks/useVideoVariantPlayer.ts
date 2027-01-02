/** 動画の言語・バージョン切り替えと再生位置・再生状態の引き継ぎを共通化するフック */
import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { VideoVariant } from '../data/galleryData';

interface UseVideoVariantPlayerOptions {
  resetKey: string | number | null | undefined;
  baseSrc?: string;
  basePoster?: string;
  variants?: VideoVariant[];
  playWhenIdleOnSwitch?: () => boolean;
}

export function useVideoVariantPlayer({
  resetKey,
  baseSrc,
  basePoster,
  variants,
  playWhenIdleOnSwitch,
}: UseVideoVariantPlayerOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const [isSwitchingVariant, setIsSwitchingVariant] = useState(false);
  const pendingSwitchRef = useRef<{ time: number; shouldPlay: boolean } | null>(null);
  const playWhenIdleRef = useRef(playWhenIdleOnSwitch);
  playWhenIdleRef.current = playWhenIdleOnSwitch;

  const resolvedVariants = variants && variants.length > 1 ? variants : null;
  const activeVariant = resolvedVariants
    ? (resolvedVariants.find((v) => v.id === activeVariantId) ?? resolvedVariants[0])
    : null;
  const effectiveSrc = activeVariant?.src ?? baseSrc;
  const effectivePoster = isSwitchingVariant
    ? undefined
    : activeVariant
      ? (activeVariant.poster ??
        (activeVariant.id === resolvedVariants?.[0]?.id ? basePoster : undefined))
      : basePoster;

  useEffect(() => {
    setActiveVariantId(null);
    setIsSwitchingVariant(false);
    pendingSwitchRef.current = null;
  }, [resetKey]);

  const selectVariant = useCallback(
    (variantId: string) => {
      if (!resolvedVariants || activeVariant?.id === variantId) return;
      const video = videoRef.current;
      pendingSwitchRef.current = {
        time: video ? video.currentTime || 0 : 0,
        shouldPlay: video ? !video.paused : (playWhenIdleRef.current?.() ?? false),
      };
      setIsSwitchingVariant(true);
      setActiveVariantId(variantId);
    },
    [activeVariant?.id, resolvedVariants]
  );

  const handleLoadedMetadata = useCallback((e: React.SyntheticEvent<HTMLVideoElement>) => {
    const pending = pendingSwitchRef.current;
    if (!pending) return;
    pendingSwitchRef.current = null;
    setIsSwitchingVariant(false);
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
  }, []);

  return {
    videoRef,
    variants: resolvedVariants,
    activeVariant,
    effectiveSrc,
    effectivePoster,
    isSwitchingVariant,
    selectVariant,
    handleLoadedMetadata,
  };
}
