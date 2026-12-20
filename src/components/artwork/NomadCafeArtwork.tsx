import React from 'react';
import styles from './EditorialArtwork.module.css';
import { useSvgIdPrefix } from './useSvgIdPrefix';

export const NomadCafeArtwork: React.FC = () => {
  const uid = useSvgIdPrefix('work');
  const bgGradId = `${uid}-cafe-bg`;
  const glowGradId = `${uid}-cafe-glow`;

  return (
    <svg
      viewBox="0 0 480 312"
      preserveAspectRatio="xMidYMid slice"
      className={styles.workArt}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--card-surface-2)" />
          <stop offset="100%" stopColor="var(--card-surface-3)" />
        </linearGradient>
        <radialGradient id={glowGradId} cx="76%" cy="26%" r="52%">
          <stop offset="0%" stopColor="var(--accent-blue-soft)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--accent-blue-soft)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="480" height="312" fill={`url(#${bgGradId})`} />
      <circle cx="360" cy="84" r="145" fill={`url(#${glowGradId})`} />

      {/* 街路や地図を思わせるグリッド線 */}
      <g stroke="var(--ink-primary)" strokeOpacity="0.07" strokeWidth="1">
        <line x1="56" y1="0" x2="56" y2="312" />
        <line x1="168" y1="0" x2="168" y2="312" />
        <line x1="280" y1="0" x2="280" y2="312" />
        <line x1="392" y1="0" x2="392" y2="312" />
        <line x1="0" y1="62" x2="480" y2="62" />
        <line x1="0" y1="250" x2="480" y2="250" />
      </g>

      {/* エディトリアル調のブラウザー画面プレビュー */}
      <rect
        x="44"
        y="40"
        width="392"
        height="232"
        rx="12"
        fill="var(--card-surface-0)"
        stroke="var(--ink-primary)"
        strokeOpacity="0.14"
        strokeWidth="1.2"
      />
      <line x1="44" y1="74" x2="436" y2="74" stroke="var(--ink-primary)" strokeOpacity="0.09" />

      {/* ウィンドウのボタンとURL欄 */}
      <circle cx="64" cy="57" r="3.5" fill="var(--accent-blue)" />
      <circle cx="76" cy="57" r="3.5" fill="var(--accent-blue-soft)" />
      <circle cx="88" cy="57" r="3.5" fill="var(--accent-sky)" />
      <rect x="112" y="48" width="184" height="18" rx="9" fill="var(--surface-subtle)" />
      <text
        x="126"
        y="60"
        fill="var(--ink-secondary)"
        fontSize="8.5"
        fontFamily="var(--font-serif-ja)"
        letterSpacing="0.8"
      >
        nomad-cafe-info
      </text>

      {/* UIカード左側のブランド表示と絞り込みタグ */}
      <text
        x="68"
        y="112"
        fill="var(--ink-primary)"
        fontSize="21"
        fontFamily="var(--font-serif-ja)"
        fontWeight="600"
        letterSpacing="0.6"
      >
        Nomad Cafe Info
      </text>
      <text
        x="68"
        y="129"
        fill="var(--ink-secondary)"
        fontSize="8.5"
        fontFamily="var(--font-serif-ja)"
        letterSpacing="1.4"
      >
        WORK-FRIENDLY CAFE DIRECTORY
      </text>

      {/* Wi-Fiタグ */}
      <rect x="68" y="146" width="74" height="24" rx="12" fill="var(--ink-primary)" />
      <path
        d="M81 160.5a5.5 5.5 0 0 1 7.6 0m-9.8-2.4a8.8 8.8 0 0 1 12 0"
        fill="none"
        stroke="var(--surface-subtle)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="84.8" cy="162.8" r="1.2" fill="var(--surface-subtle)" />
      <text
        x="96"
        y="161"
        fill="var(--surface-subtle)"
        fontSize="8.5"
        fontFamily="var(--font-serif-ja)"
        fontWeight="500"
      >
        Fast Wi-Fi
      </text>

      {/* 電源タグ */}
      <rect
        x="150"
        y="146"
        width="74"
        height="24"
        rx="12"
        fill="var(--card-surface-2)"
        stroke="var(--ink-primary)"
        strokeOpacity="0.16"
      />
      <line x1="164" y1="154" x2="164" y2="158" stroke="var(--ink-primary)" strokeWidth="1.4" strokeLinecap="round" />
      <line x1="169" y1="154" x2="169" y2="158" stroke="var(--ink-primary)" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M162 158h9v2.5a4.5 4.5 0 0 1-9 0Z" fill="var(--ink-primary)" />
      <text
        x="178"
        y="161"
        fill="var(--ink-primary)"
        fontSize="8.5"
        fontFamily="var(--font-serif-ja)"
        fontWeight="500"
      >
        Power OK
      </text>

      {/* 左下のカフェ情報カードのプレビュー */}
      <rect
        x="68"
        y="186"
        width="188"
        height="62"
        rx="8"
        fill="var(--surface-subtle)"
        stroke="var(--ink-primary)"
        strokeOpacity="0.1"
      />
      <circle cx="92" cy="217" r="13" fill="var(--accent-blue)" fillOpacity="0.14" />
      <circle cx="92" cy="215" r="4.5" fill="var(--accent-blue)" />
      <rect x="114" y="202" width="94" height="8" rx="4" fill="var(--ink-primary)" fillOpacity="0.82" />
      <rect x="114" y="216" width="122" height="6" rx="3" fill="var(--ink-primary)" fillOpacity="0.28" />
      <rect x="114" y="228" width="68" height="6" rx="3" fill="var(--accent-sky)" fillOpacity="0.45" />

      {/* 右側のシンプルなエスプレッソカップと地図ピン */}
      <rect
        x="278"
        y="94"
        width="134"
        height="154"
        rx="10"
        fill="var(--card-surface-3)"
        stroke="var(--ink-primary)"
        strokeOpacity="0.1"
      />
      <path
        d="M336 128c0-7 6-9 6-16m12 16c0-7 6-9 6-16"
        fill="none"
        stroke="var(--ink-secondary)"
        strokeOpacity="0.55"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M318 142h50v24a25 25 0 0 1-50 0Z" fill="var(--ink-primary)" />
      <path
        d="M368 148h8a8 8 0 0 1 0 16h-8"
        fill="none"
        stroke="var(--ink-primary)"
        strokeWidth="3.5"
      />
      <line
        x1="310"
        y1="195"
        x2="376"
        y2="195"
        stroke="var(--ink-primary)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text
        x="345"
        y="224"
        textAnchor="middle"
        fill="var(--ink-secondary)"
        fontSize="8"
        fontFamily="var(--font-serif-ja)"
        letterSpacing="2"
      >
        QUIET WORKSPACE
      </text>
    </svg>
  );
};
