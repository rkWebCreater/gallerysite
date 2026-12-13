import React from 'react';
import styles from './EditorialArtwork.module.css';
import { useSvgIdPrefix } from './useSvgIdPrefix';

export const CoverPlateArtwork: React.FC = () => {
  const uid = useSvgIdPrefix('cover');
  const paperGradId = `${uid}-paper`;
  const accentGradId = `${uid}-accent`;
  const glowGradId = `${uid}-glow`;

  return (
    <div className={styles.coverPlate} aria-hidden="true">
      <svg viewBox="0 0 360 420" className={styles.coverPlateSvg}>
        <defs>
          <linearGradient id={paperGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--card-surface-1)" />
            <stop offset="100%" stopColor="var(--card-surface-3)" />
          </linearGradient>
          <linearGradient id={accentGradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--ink-primary)" />
            <stop offset="100%" stopColor="var(--accent-blue-deep)" />
          </linearGradient>
          <radialGradient id={glowGradId} cx="55%" cy="42%" r="48%">
            <stop offset="0%" stopColor="var(--accent-blue-soft)" stopOpacity="0.48" />
            <stop offset="65%" stopColor="var(--accent-blue-soft)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="var(--accent-blue-soft)" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="360" height="420" rx="14" fill={`url(#${paperGradId})`} />

        {/* 建築図面を思わせる細いグリッド */}
        <g stroke="var(--ink-primary)" strokeOpacity="0.09" strokeWidth="1">
          <line x1="48" y1="28" x2="48" y2="392" />
          <line x1="180" y1="28" x2="180" y2="392" />
          <line x1="312" y1="28" x2="312" y2="392" />
          <line x1="28" y1="76" x2="332" y2="76" />
          <line x1="28" y1="210" x2="332" y2="210" />
          <line x1="28" y1="344" x2="332" y2="344" />
        </g>

        <circle cx="198" cy="186" r="132" fill={`url(#${glowGradId})`} />

        <rect
          x="72"
          y="96"
          width="150"
          height="196"
          rx="4"
          fill="var(--card-surface-0)"
          stroke="var(--ink-primary)"
          strokeOpacity="0.14"
        />
        <circle cx="212" cy="184" r="66" fill={`url(#${accentGradId})`} />
        <text
          x="212"
          y="194"
          textAnchor="middle"
          fill="var(--surface-subtle)"
          fontSize="30"
          fontFamily="Cormorant Garamond, Georgia, serif"
          letterSpacing="3"
        >
          RK
        </text>
        <circle
          cx="212"
          cy="184"
          r="92"
          fill="none"
          stroke="var(--ink-primary)"
          strokeOpacity="0.22"
          strokeDasharray="3 4"
        />
        <line x1="72" y1="246" x2="286" y2="246" stroke="var(--accent-blue)" strokeWidth="1.5" />

        <text
          x="48"
          y="56"
          fill="var(--ink-secondary)"
          fontSize="9.5"
          fontFamily="Inter, sans-serif"
          letterSpacing="2.2"
        >
          RK — WEB / DESIGN / VIDEO
        </text>
        <text
          x="48"
          y="374"
          fill="var(--ink-secondary)"
          fontSize="9"
          fontFamily="Inter, sans-serif"
          letterSpacing="1.8"
        >
          CREATIVE ARCHIVE
        </text>
        <text
          x="292"
          y="374"
          fill="var(--ink-primary)"
          fontSize="10"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontStyle="italic"
        >
          2026
        </text>
      </svg>
    </div>
  );
};
