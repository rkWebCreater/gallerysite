import React from 'react';
import styles from './AmbientBackdrop.module.css';

interface MarqueeSegment {
  text: string;
  outline?: boolean;
}

const MARQUEE_SEGMENTS: MarqueeSegment[] = [
  { text: 'CRAFTED BY RK' },
  { text: 'WEB DESIGN', outline: true },
  { text: 'VISUAL CRAFT' },
  { text: 'MOTION & VIDEO', outline: true },
  { text: 'CREATIVE ARCHIVE 2026' },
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

export const AmbientBackdrop: React.FC = () => {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      {/* 極薄のドット方眼 */}
      <div className={styles.dotGrid} />

      {/* 建築図面風の四隅レジストレーションマーク（+） */}
      <span className={`${styles.crosshair} ${styles.crossTL}`} />
      <span className={`${styles.crosshair} ${styles.crossTR}`} />
      <span className={`${styles.crosshair} ${styles.crossBL}`} />
      <span className={`${styles.crosshair} ${styles.crossBR}`} />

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
