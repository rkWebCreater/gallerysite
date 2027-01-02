/** カードデッキ本体：最大4枚の重なりカード描画、ドラッグ操作、送り出しオーバーレイを統括する */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { DeckSectionMeta } from '../../data/portfolioData';
import { cx } from '../../utils/classNames';
import { prefersReducedMotion } from '../../utils/motion';
import styles from './CardDeck.module.css';
import { DeckCardFrame } from './DeckCardFrame';
import { DeckControls } from './DeckControls';
import {
  COMPACT_DECK_MEDIA_QUERY,
  DRAG_ROTATION_FACTOR,
  MAX_VISIBLE_STACK,
  OUTGOING_DURATION_MS,
  formatCardTransform,
  getStackGeometry,
  wrapIndex,
} from './deckGeometry';

const STACK_DEPTHS = Array.from(
  { length: MAX_VISIBLE_STACK },
  (_, i) => MAX_VISIBLE_STACK - 1 - i
);
import { useDeckGestures } from './useDeckGestures';
import { type OutgoingState, useDeckTransitions } from './useDeckTransitions';

interface OutgoingCardProps {
  outgoing: OutgoingState;
  section: DeckSectionMeta;
  onFinish: (key: number) => void;
  children: React.ReactNode;
}

/** 切り替えた直前のカードを Web Animations API で画面外へ飛ばす一時オーバーレイ */
const OutgoingCard: React.FC<OutgoingCardProps> = ({
  outgoing,
  section,
  onFinish,
  children,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof el.animate !== 'function') {
      onFinish(outgoing.key);
      return;
    }

    const reduced = prefersReducedMotion();
    const startRot = `${(outgoing.startX * DRAG_ROTATION_FACTOR).toFixed(2)}deg`;
    const endX = outgoing.flyDirection === -1 ? '-112%' : '112%';
    const endRot = outgoing.flyDirection === -1 ? '-8.5deg' : '8.5deg';

    const keyframes: Keyframe[] = reduced
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [
          {
            transform: `translate3d(${outgoing.startX.toFixed(2)}px, ${outgoing.startY.toFixed(
              2
            )}px, 0) rotate(${startRot})`,
            opacity: 1,
          },
          {
            transform: `translate3d(${endX}, 22px, 0) rotate(${endRot})`,
            opacity: 0,
          },
        ];

    const animation = el.animate(keyframes, {
      duration: reduced ? 150 : OUTGOING_DURATION_MS,
      easing: reduced ? 'ease-out' : 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    });

    animation.onfinish = () => onFinish(outgoing.key);
    return () => {
      animation.cancel();
    };
  }, [outgoing, onFinish]);

  return (
    <div
      ref={ref}
      className={cx(styles.deckCard, styles.deckCardOutgoing)}
      aria-hidden="true"
      inert
    >
      <DeckCardFrame section={section}>{children}</DeckCardFrame>
    </div>
  );
};

interface CardDeckProps {
  sections: DeckSectionMeta[];
  activeIndex: number;
  onNavigate: (nextIndex: number) => void;
  renderCardContent: (section: DeckSectionMeta, isActive: boolean) => React.ReactNode;
  isModalOpen: boolean;
}

export const CardDeck: React.FC<CardDeckProps> = ({
  sections,
  activeIndex,
  onNavigate,
  renderCardContent,
  isModalOpen,
}) => {
  const count = sections.length;
  const deckWrapperRef = useRef<HTMLDivElement | null>(null);
  const deckStackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const dragPillRef = useRef<HTMLDivElement | null>(null);

  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(COMPACT_DECK_MEDIA_QUERY).matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(COMPACT_DECK_MEDIA_QUERY);
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const { outgoing, dealInKey, triggerSwipeOutgoing, finishOutgoing, clearDealIn } =
    useDeckTransitions({ activeIndex, count });

  const {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
    handleLostPointerCapture,
  } = useDeckGestures({
    sections,
    activeIndex,
    isCompact,
    isModalOpen,
    onNavigate,
    onDragStart: clearDealIn,
    onSwipeCommit: triggerSwipeOutgoing,
    deckWrapperRef,
    deckStackRef,
    cardRefs,
    dragPillRef,
  });

  if (count === 0) return null;

  const nextSection = sections[wrapIndex(activeIndex + 1, count)];

  // 表示中のカードを奥から手前に並べ、アクティブなカード（depth 0）を最前面にする
  const orderedIndices = STACK_DEPTHS.filter((depth) => depth < count).map((depth) => ({
    depth,
    sectionIndex: wrapIndex(activeIndex + depth, count),
  }));

  return (
    <div ref={deckWrapperRef} className={styles.deckWrapper}>
      <div ref={deckStackRef} className={styles.deckStack}>
        {/* ドラッグ中の方向表示（カードスタック中央基準・ref経由で直接更新） */}
        <div ref={dragPillRef} className={styles.dragPill} aria-hidden="true" />

        {orderedIndices.map(({ depth, sectionIndex }) => {
          const section = sections[sectionIndex];
          const isActive = depth === 0;
          const geo = getStackGeometry(depth, isCompact);

          const cardStyle: React.CSSProperties = {
            transform: formatCardTransform(geo.x, geo.y, geo.scale, geo.rotate),
            opacity: geo.opacity,
            zIndex: 40 - depth * 10,
          };

          const isDealIn = isActive && dealInKey !== null;

          return (
            <article
              key={section.id}
              ref={(el) => {
                if (el) {
                  cardRefs.current.set(section.id, el);
                } else {
                  cardRefs.current.delete(section.id);
                }
              }}
              data-depth={depth}
              className={cx(
                styles.deckCard,
                isActive ? styles.deckCardActive : styles.deckCardStacked,
                isDealIn && styles.isDealingIn
              )}
              style={cardStyle}
              inert={!isActive}
              aria-label={isActive ? `${section.index} ${section.labelJa}` : undefined}
              aria-hidden={!isActive ? true : undefined}
              onPointerDown={isActive ? handlePointerDown : undefined}
              onPointerMove={isActive ? handlePointerMove : undefined}
              onPointerUp={isActive ? handlePointerUp : undefined}
              onPointerCancel={isActive ? handlePointerCancel : undefined}
              onLostPointerCapture={isActive ? handleLostPointerCapture : undefined}
              onDragStart={isActive ? (e) => e.preventDefault() : undefined}
              onAnimationEnd={
                isDealIn
                  ? (e) => {
                      if (e.target === e.currentTarget) {
                        clearDealIn();
                      }
                    }
                  : undefined
              }
            >
              {/* 非アクティブカードの DOM / メディア負荷をゼロにするため、先頭カードのみ中身をマウントする */}
              {isActive && (
                <DeckCardFrame section={section}>
                  {renderCardContent(section, true)}
                </DeckCardFrame>
              )}
            </article>
          );
        })}

        {/* 右下から見えるカード部分をクリックして次へ進む */}
        {count > 1 && (
          <button
            type="button"
            className={styles.deckPeekTrigger}
            aria-label={`次のカード（${nextSection.labelJa}）をめくる`}
            tabIndex={-1}
            onClick={() => onNavigate(wrapIndex(activeIndex + 1, count))}
          />
        )}

        {/* カードを離した位置から外へ飛ばすレイヤー（Web Animations APIで0フレーム遅延開始） */}
        {outgoing && (
          <OutgoingCard
            key={outgoing.key}
            outgoing={outgoing}
            section={sections[outgoing.sectionIndex]}
            onFinish={finishOutgoing}
          >
            {renderCardContent(sections[outgoing.sectionIndex], false)}
          </OutgoingCard>
        )}
      </div>

      <DeckControls sections={sections} activeIndex={activeIndex} onNavigate={onNavigate} />
    </div>
  );
};
