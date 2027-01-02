/** カードデッキのドラッグ／スワイプ・キーボード操作・横ホイール操作を統合管理するカスタムフック */
import { useCallback, useEffect, useRef } from 'react';
import type React from 'react';
import type { DeckSectionMeta } from '../../data/portfolioData';
import styles from './CardDeck.module.css';
import {
  DRAG_LOCK_THRESHOLD,
  DRAG_PILL_THRESHOLD,
  DRAG_ROTATION_FACTOR,
  DRAG_Y_DAMPING,
  MAX_VISIBLE_STACK,
  SWIPE_DISTANCE_THRESHOLD,
  SWIPE_VELOCITY_THRESHOLD,
  WHEEL_COOLDOWN_MS,
  formatCardTransform,
  getStackGeometry,
  lerp,
  wrapIndex,
} from './deckGeometry';

type PillMode = 'hidden' | 'next' | 'prev';

interface GestureState {
  pointerId: number | null;
  downX: number;
  downY: number;
  dragOriginX: number;
  dragOriginY: number;
  currentDx: number;
  currentDy: number;
  lastX: number;
  lastTime: number;
  velocityX: number;
  captured: boolean;
  lockedAxis: 'x' | 'y' | null;
}

const INITIAL_GESTURE_STATE: GestureState = {
  pointerId: null,
  downX: 0,
  downY: 0,
  dragOriginX: 0,
  dragOriginY: 0,
  currentDx: 0,
  currentDy: 0,
  lastX: 0,
  lastTime: 0,
  velocityX: 0,
  captured: false,
  lockedAxis: null,
};

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

interface UseDeckGesturesOptions {
  sections: DeckSectionMeta[];
  activeIndex: number;
  isCompact: boolean;
  isModalOpen: boolean;
  onNavigate: (nextIndex: number) => void;
  onDragStart?: () => void;
  onSwipeCommit: (
    sectionIndex: number,
    startX: number,
    startY: number,
    flyDirection: -1 | 1,
    nextIndex: number
  ) => void;
  deckWrapperRef: React.RefObject<HTMLDivElement | null>;
  deckStackRef: React.RefObject<HTMLDivElement | null>;
  cardRefs: React.RefObject<Map<string, HTMLElement>>;
  dragPillRef: React.RefObject<HTMLDivElement | null>;
}

export function useDeckGestures({
  sections,
  activeIndex,
  isCompact,
  isModalOpen,
  onNavigate,
  onDragStart,
  onSwipeCommit,
  deckWrapperRef,
  deckStackRef,
  cardRefs,
  dragPillRef,
}: UseDeckGesturesOptions) {
  const count = sections.length;
  const nextSection = sections[wrapIndex(activeIndex + 1, count)];
  const prevSection = sections[wrapIndex(activeIndex - 1, count)];

  // ドラッグ中は React state を更新せず ref + requestAnimationFrame で DOM を直接更新し 60fps を維持する
  const gestureRef = useRef<GestureState>({ ...INITIAL_GESTURE_STATE });
  const dragRafRef = useRef<number | null>(null);
  const pillModeRef = useRef<PillMode>('hidden');
  const wheelCooldownRef = useRef<number>(0);

  const cancelScheduledFrame = useCallback(() => {
    if (dragRafRef.current !== null) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
  }, []);

  const hideDragPill = useCallback(() => {
    if (pillModeRef.current === 'hidden') return;
    pillModeRef.current = 'hidden';
    dragPillRef.current?.classList.remove(styles.dragPillVisible);
  }, [dragPillRef]);

  const flushDragFrame = useCallback(() => {
    dragRafRef.current = null;
    const g = gestureRef.current;
    if (g.lockedAxis !== 'x') return;

    const dx = g.currentDx;
    const dy = g.currentDy;
    const dragProgress = Math.min(Math.abs(dx) / (SWIPE_DISTANCE_THRESHOLD * 1.5), 1);
    const visibleCount = Math.min(MAX_VISIBLE_STACK, count);

    for (let depth = 0; depth < visibleCount; depth++) {
      const section = sections[wrapIndex(activeIndex + depth, count)];
      const el = cardRefs.current.get(section.id);
      if (!el) continue;

      const isActive = depth === 0;
      const currentGeo = getStackGeometry(depth, isCompact);
      const promotedGeo = getStackGeometry(Math.max(depth - 1, 0), isCompact);

      const tx = isActive ? dx : lerp(currentGeo.x, promotedGeo.x, dragProgress);
      const ty = isActive ? dy : lerp(currentGeo.y, promotedGeo.y, dragProgress);
      const sc = isActive ? 1 : lerp(currentGeo.scale, promotedGeo.scale, dragProgress);
      const rot = isActive
        ? dx * DRAG_ROTATION_FACTOR
        : lerp(currentGeo.rotate, promotedGeo.rotate, dragProgress);
      const op = isActive ? 1 : lerp(currentGeo.opacity, promotedGeo.opacity, dragProgress);

      el.style.transform = formatCardTransform(tx, ty, sc, rot);
      el.style.opacity = String(op);
    }

    // 状態が切り替わった瞬間だけピルのDOMを更新し、毎フレームの再レイアウトを防ぐ
    const nextPillMode: PillMode =
      Math.abs(dx) > DRAG_PILL_THRESHOLD ? (dx < 0 ? 'next' : 'prev') : 'hidden';

    if (nextPillMode !== pillModeRef.current) {
      pillModeRef.current = nextPillMode;
      const pill = dragPillRef.current;
      if (pill) {
        if (nextPillMode === 'hidden') {
          pill.classList.remove(styles.dragPillVisible);
        } else {
          pill.textContent =
            nextPillMode === 'next'
              ? `次へ: ${nextSection.index} ${nextSection.labelJa} →`
              : `← 前へ: ${prevSection.index} ${prevSection.labelJa}`;
          pill.classList.add(styles.dragPillVisible);
        }
      }
    }
  }, [activeIndex, cardRefs, count, dragPillRef, isCompact, nextSection, prevSection, sections]);

  const scheduleDragFrame = useCallback(() => {
    if (dragRafRef.current === null) {
      dragRafRef.current = window.requestAnimationFrame(flushDragFrame);
    }
  }, [flushDragFrame]);

  const endDragStyles = useCallback(
    (mode: 'snapback' | 'commit-left' | 'commit-right') => {
      cancelScheduledFrame();
      hideDragPill();

      const activeSection = sections[activeIndex];
      const activeEl = activeSection ? cardRefs.current.get(activeSection.id) : undefined;
      activeEl?.classList.remove(styles.isDragging);

      // 右スワイプ確定時は旧depth 0がdepth 1に、4枚以下で左スワイプ確定時は末尾(depth count-1)に下がるため、
      // transition解除前に裏の定位置へ即時スナップして二重表示の残像を防ぐ
      if (
        activeEl &&
        (mode === 'commit-right' || (mode === 'commit-left' && count <= MAX_VISIBLE_STACK))
      ) {
        const targetDepth = mode === 'commit-right' ? 1 : count - 1;
        const backingGeo = getStackGeometry(targetDepth, isCompact);
        activeEl.style.transform = formatCardTransform(
          backingGeo.x,
          backingGeo.y,
          backingGeo.scale,
          backingGeo.rotate
        );
        activeEl.style.opacity = String(backingGeo.opacity);
        void activeEl.offsetWidth;
      }

      deckStackRef.current?.classList.remove(styles.deckStackDragging);

      if (mode === 'snapback') {
        const visibleCount = Math.min(MAX_VISIBLE_STACK, count);
        for (let depth = 0; depth < visibleCount; depth++) {
          const section = sections[wrapIndex(activeIndex + depth, count)];
          const el = cardRefs.current.get(section.id);
          if (!el) continue;

          const geo = getStackGeometry(depth, isCompact);
          el.style.transform = formatCardTransform(geo.x, geo.y, geo.scale, geo.rotate);
          el.style.opacity = String(geo.opacity);
        }
      }
    },
    [
      activeIndex,
      cancelScheduledFrame,
      cardRefs,
      count,
      deckStackRef,
      hideDragPill,
      isCompact,
      sections,
    ]
  );

  // ドラッグ中にモーダルが開いた場合や外部からactiveIndexが変わった場合にスタイル残留を防ぐ
  useEffect(() => {
    if (gestureRef.current.pointerId === null) return;
    gestureRef.current = { ...INITIAL_GESTURE_STATE };
    endDragStyles('snapback');
  }, [activeIndex, isModalOpen, endDragStyles]);

  useEffect(() => {
    return () => {
      cancelScheduledFrame();
    };
  }, [cancelScheduledFrame]);

  // キーボードでカードを切り替える
  useEffect(() => {
    if (count <= 1) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isModalOpen || isEditableElement(e.target)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate(wrapIndex(activeIndex + 1, count));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate(wrapIndex(activeIndex - 1, count));
      } else if (e.key === 'Home') {
        e.preventDefault();
        if (activeIndex !== 0) onNavigate(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        if (activeIndex !== count - 1) onNavigate(count - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, count, isModalOpen, onNavigate]);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (isModalOpen || count <= 1) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (isEditableElement(e.target)) return;

    gestureRef.current = {
      pointerId: e.pointerId,
      downX: e.clientX,
      downY: e.clientY,
      dragOriginX: e.clientX,
      dragOriginY: e.clientY,
      currentDx: 0,
      currentDy: 0,
      lastX: e.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      captured: false,
      lockedAxis: null,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const g = gestureRef.current;
    if (g.pointerId !== e.pointerId) return;

    if (!g.lockedAxis) {
      const rawDx = e.clientX - g.downX;
      const rawDy = e.clientY - g.downY;
      if (Math.abs(rawDx) < DRAG_LOCK_THRESHOLD && Math.abs(rawDy) < DRAG_LOCK_THRESHOLD) return;

      // 横移動が縦移動を明確に上回ったときだけ横ドラッグへロックし、縦スクロールとの誤爆を防ぐ
      if (Math.abs(rawDx) > Math.abs(rawDy) * 1.15) {
        g.lockedAxis = 'x';
        // 軸ロック時点を原点にして初回の飛び跳ねをなくす
        g.dragOriginX = e.clientX;
        g.dragOriginY = e.clientY;
        g.lastX = e.clientX;
        g.lastTime = performance.now();

        try {
          e.currentTarget.setPointerCapture(e.pointerId);
          g.captured = true;
        } catch {
          // ポインターがすでに離されている場合は何もしない
        }

        window.getSelection()?.removeAllRanges();
        onDragStart?.();
        e.currentTarget.classList.remove(styles.isDealingIn);
        e.currentTarget.classList.add(styles.isDragging);
        deckStackRef.current?.classList.add(styles.deckStackDragging);
      } else {
        g.lockedAxis = 'y';
        g.pointerId = null;
        return;
      }
    }

    if (g.lockedAxis !== 'x') return;

    const now = performance.now();
    const dt = Math.max(now - g.lastTime, 1);
    const instantVx = (e.clientX - g.lastX) / dt;
    g.velocityX = g.velocityX * 0.55 + instantVx * 0.45;
    g.lastX = e.clientX;
    g.lastTime = now;

    g.currentDx = e.clientX - g.dragOriginX;
    g.currentDy = (e.clientY - g.dragOriginY) * DRAG_Y_DAMPING;

    // 1フレームに1回だけDOMを更新して高ポーリングレート入力によるカクつきを防ぐ
    scheduleDragFrame();
  };

  const finishGesture = (e: React.PointerEvent<HTMLElement>, cancelled = false) => {
    const g = gestureRef.current;
    if (g.pointerId !== e.pointerId) return;

    if (g.captured) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // 何もしない
      }
    }

    const wasDragging = g.lockedAxis === 'x';
    const dx = wasDragging ? e.clientX - g.dragOriginX : 0;
    const dy = wasDragging ? (e.clientY - g.dragOriginY) * DRAG_Y_DAMPING : 0;
    const vx = g.velocityX;

    gestureRef.current = { ...INITIAL_GESTURE_STATE };

    if (!wasDragging || cancelled) {
      if (wasDragging) {
        endDragStyles('snapback');
      }
      return;
    }

    const swipeLeft =
      dx < -SWIPE_DISTANCE_THRESHOLD || (dx < -24 && vx < -SWIPE_VELOCITY_THRESHOLD);
    const swipeRight =
      dx > SWIPE_DISTANCE_THRESHOLD || (dx > 24 && vx > SWIPE_VELOCITY_THRESHOLD);

    if (swipeLeft) {
      const nextIdx = wrapIndex(activeIndex + 1, count);
      endDragStyles('commit-left');
      onSwipeCommit(activeIndex, dx, dy, -1, nextIdx);
      onNavigate(nextIdx);
    } else if (swipeRight) {
      const prevIdx = wrapIndex(activeIndex - 1, count);
      endDragStyles('commit-right');
      onSwipeCommit(activeIndex, dx, dy, 1, prevIdx);
      onNavigate(prevIdx);
    } else {
      endDragStyles('snapback');
    }
  };

  const handleLostPointerCapture = (e: React.PointerEvent<HTMLElement>) => {
    const g = gestureRef.current;
    if (g.pointerId !== e.pointerId || !g.captured) return;
    // Alt+Tab や通知ダイアログ等でポインターキャプチャが強制解除された場合も安全にスナップバック
    g.captured = false;
    finishGesture(e, true);
  };

  // 縦スクロールをメインスレッドでブロックしないよう passive: true のネイティブリスナーで横ホイールのみ検知
  useEffect(() => {
    const wrapper = deckWrapperRef.current;
    if (!wrapper) return;

    const handleWheel = (e: WheelEvent) => {
      if (isModalOpen || count <= 1) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.35) return;
      if (Math.abs(e.deltaX) < 30) return;

      const now = Date.now();
      if (now - wheelCooldownRef.current < WHEEL_COOLDOWN_MS) return;
      wheelCooldownRef.current = now;

      if (e.deltaX > 0) {
        onNavigate(wrapIndex(activeIndex + 1, count));
      } else {
        onNavigate(wrapIndex(activeIndex - 1, count));
      }
    };

    wrapper.addEventListener('wheel', handleWheel, { passive: true });
    return () => {
      wrapper.removeEventListener('wheel', handleWheel);
    };
  }, [activeIndex, count, deckWrapperRef, isModalOpen, onNavigate]);

  return {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp: (e: React.PointerEvent<HTMLElement>) => finishGesture(e, false),
    handlePointerCancel: (e: React.PointerEvent<HTMLElement>) => finishGesture(e, true),
    handleLostPointerCapture,
  };
}
