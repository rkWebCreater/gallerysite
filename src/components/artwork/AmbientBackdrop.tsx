import React from 'react';
import { cx } from '../../utils/classNames';
import { getCurrentYear } from '../../utils/date';
import styles from './AmbientBackdrop.module.css';

const CROSSHAIR_CORNERS = [styles.crossTL, styles.crossTR, styles.crossBL, styles.crossBR] as const;

interface MarqueeSegment {
  text: string;
  outline?: boolean;
}

const MARQUEE_SEGMENTS: MarqueeSegment[] = [
  { text: 'CRAFTED BY RK' },
  { text: 'WEB DESIGN', outline: true },
  { text: 'VISUAL CRAFT' },
  { text: 'MOTION & VIDEO', outline: true },
  { text: `CREATIVE ARCHIVE ${getCurrentYear()}` },
  { text: 'PRACTICAL UI', outline: true },
];

const MarqueePhraseGroup: React.FC = () => (
  <span className={styles.marqueeGroup}>
    {MARQUEE_SEGMENTS.map((seg) => (
      <React.Fragment key={seg.text}>
        <span className={seg.outline ? styles.wordOutline : styles.wordFilled}>{seg.text}</span>
        <span className={styles.separator}>·</span>
      </React.Fragment>
    ))}
  </span>
);

interface AmbientBackdropProps {
  /** モーダル／動画再生中など背面のGPU負荷を抑えたいときにマーキーを一時停止 */
  paused?: boolean;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ paused = false }) => {
  return (
    <div className={cx(styles.backdrop, paused && styles.paused)} aria-hidden="true">
      {/* 極薄のドット方眼 */}
      <div className={styles.dotGrid} />

      {/* 建築図面風の四隅レジストレーションマーク（+） */}
      {CROSSHAIR_CORNERS.map((cornerClass) => (
        <span key={cornerClass} className={cx(styles.crosshair, cornerClass)} />
      ))}

      {/* -7deg 斜めタイポ帯の無限マーキー */}
      <div className={styles.bandWrapper}>
        <div className={styles.band} lang="en">
          <div className={styles.marqueeTrack}>
            <MarqueePhraseGroup />
            <MarqueePhraseGroup />
          </div>
        </div>
      </div>
    </div>
  );
};
