/** カードデッキの重なり配置・スワイプ判定しきい値・インデックス循環計算をまとめた純粋関数群 */

// スワイプ判定・ドラッグ演出・ホイール連続発火防止の調整定数
export const DRAG_LOCK_THRESHOLD = 6;
export const SWIPE_DISTANCE_THRESHOLD = 76;
export const SWIPE_VELOCITY_THRESHOLD = 0.42; // px/ms
export const MAX_VISIBLE_STACK = 4;
export const DRAG_PILL_THRESHOLD = 26;
export const DRAG_ROTATION_FACTOR = 0.032;
export const DRAG_Y_DAMPING = 0.16;
export const OUTGOING_DURATION_MS = 320;
export const WHEEL_COOLDOWN_MS = 560;

export interface StackGeometry {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  opacity: number;
}

export const COMPACT_DECK_MEDIA_QUERY = '(max-width: 720px)';

/** 奥行き（depth: 0=先頭）ごとのカード位置・拡大率・回転角・透明度を返す */
export function getStackGeometry(depth: number, compact = false): StackGeometry {
  if (compact) {
    // スマホ幅では左右にはみ出さず、真下方向へ控えめに重なるスタックにする
    switch (depth) {
      case 0:
        return { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 };
      case 1:
        return { x: 0, y: 9, scale: 0.968, rotate: 0, opacity: 1 };
      case 2:
        return { x: 0, y: 17, scale: 0.936, rotate: 0, opacity: 0.92 };
      case 3:
        return { x: 0, y: 24, scale: 0.904, rotate: 0, opacity: 0.68 };
      default:
        return { x: 0, y: 28, scale: 0.88, rotate: 0, opacity: 0 };
    }
  }

  switch (depth) {
    case 0:
      return { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 };
    case 1:
      return { x: 14, y: 12, scale: 0.972, rotate: 1.05, opacity: 1 };
    case 2:
      return { x: 27, y: 23, scale: 0.944, rotate: 1.95, opacity: 0.94 };
    case 3:
      return { x: 38, y: 33, scale: 0.916, rotate: 2.7, opacity: 0.72 };
    default:
      return { x: 44, y: 38, scale: 0.89, rotate: 3.1, opacity: 0 };
  }
}

/** GPUコンポジタで処理しやすい translate3d/scale/rotate の transform 文字列を生成する */
export function formatCardTransform(x: number, y: number, scale: number, rotate: number): string {
  return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(
    4
  )}) rotate(${rotate.toFixed(2)}deg)`;
}

/** 2値間を係数 t（0〜1）で線形補間する */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** 負数を含めて配列長 count の範囲（0〜count-1）へ安全に循環させる */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
}
