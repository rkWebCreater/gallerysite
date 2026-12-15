/** カード切り替え時の「送り出し（outgoing）」と「差し込み（deal-in）」アニメーション状態を管理するフック */
import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/motion';
import { wrapIndex } from './deckGeometry';

export interface OutgoingState {
  sectionIndex: number;
  startX: number;
  startY: number;
  flyDirection: -1 | 1; // -1は左へ、1は右へ飛ばす
  key: number;
}

interface UseDeckTransitionsOptions {
  activeIndex: number;
  count: number;
}

export function useDeckTransitions({ activeIndex, count }: UseDeckTransitionsOptions) {
  const [outgoing, setOutgoing] = useState<OutgoingState | null>(null);
  const [dealInKey, setDealInKey] = useState<number | null>(null);

  const animSeqRef = useRef<number>(0);
  const prevActiveRef = useRef<number>(activeIndex);
  // スワイプ完了時の状態更新で useEffect が二重アニメーションを起こさないためのフラグ
  const internalSwipeChangeRef = useRef<boolean>(false);

  const triggerOutgoingCard = useCallback(
    (sectionIndex: number, startX: number, startY: number, flyDirection: -1 | 1) => {
      const nextKey = ++animSeqRef.current;
      setOutgoing({
        sectionIndex,
        startX,
        startY,
        flyDirection,
        key: nextKey,
      });
    },
    []
  );

  const triggerSwipeOutgoing = useCallback(
    (
      sectionIndex: number,
      startX: number,
      startY: number,
      flyDirection: -1 | 1,
      nextIndex: number
    ) => {
      internalSwipeChangeRef.current = true;
      prevActiveRef.current = nextIndex;
      triggerOutgoingCard(sectionIndex, startX, startY, flyDirection);
    },
    [triggerOutgoingCard]
  );

  const finishOutgoing = useCallback((key: number) => {
    setOutgoing((curr) => (curr?.key === key ? null : curr));
  }, []);

  const clearDealIn = useCallback(() => {
    setDealInKey(null);
  }, []);

  // ドラッグ以外の操作（目次・ボタン・キーボード）による切り替えをアニメーションする
  useEffect(() => {
    const prev = prevActiveRef.current;
    if (prev === activeIndex) return;
    prevActiveRef.current = activeIndex;

    if (internalSwipeChangeRef.current) {
      internalSwipeChangeRef.current = false;
      return;
    }

    // 循環配列上で移動距離が短い方向（進む/戻る）へ自然にアニメーションを切り替える
    const forwardSteps = wrapIndex(activeIndex - prev, count);
    const backwardSteps = wrapIndex(prev - activeIndex, count);
    const isForward = forwardSteps <= backwardSteps;

    if (isForward) {
      triggerOutgoingCard(prev, 0, 0, -1);
    } else if (!prefersReducedMotion()) {
      setDealInKey(++animSeqRef.current);
    }
  }, [activeIndex, count, triggerOutgoingCard]);

  return {
    outgoing,
    dealInKey,
    triggerSwipeOutgoing,
    finishOutgoing,
    clearDealIn,
  };
}
