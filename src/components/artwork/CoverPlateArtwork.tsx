import React from 'react';
import styles from './EditorialArtwork.module.css';
import { useSvgIdPrefix } from './useSvgIdPrefix';

export const CoverPlateArtwork: React.FC = () => {
  const uid = useSvgIdPrefix('cover');
  const paperGradId = `${uid}-paper`;
  const accentGradId = `${uid}-accent`;
  const glowGradId = `${uid}-glow`;
  const scanGradId = `${uid}-scan`;
  const plateClipId = `${uid}-clip`;

  return (
    <div className={styles.coverPlate} aria-hidden="true">
      <svg viewBox="0 0 360 420" className={styles.coverPlateSvg}>
        <defs>
          <clipPath id={plateClipId}>
            <rect width="360" height="420" rx="14" />
          </clipPath>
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
          <linearGradient id={scanGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="42%" stopColor="var(--accent-blue-soft)" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.45" />
            <stop offset="58%" stopColor="var(--accent-blue-soft)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#${plateClipId})`}>
          <rect width="360" height="420" rx="14" fill={`url(#${paperGradId})`} />

          {/* ブループリント描画：建築図面風のグリッド線がスッと描かれる */}
          <g stroke="var(--ink-primary)" strokeOpacity="0.1" strokeWidth="1" fill="none">
            <line
              x1="48"
              y1="28"
              x2="48"
              y2="392"
              pathLength={1}
              className={styles.blueprintLine}
              style={{ animationDelay: '0ms' }}
            />
            <line
              x1="180"
              y1="28"
              x2="180"
              y2="392"
              pathLength={1}
              className={styles.blueprintLine}
              style={{ animationDelay: '90ms' }}
            />
            <line
              x1="312"
              y1="28"
              x2="312"
              y2="392"
              pathLength={1}
              className={styles.blueprintLine}
              style={{ animationDelay: '180ms' }}
            />
            <line
              x1="28"
              y1="76"
              x2="332"
              y2="76"
              pathLength={1}
              className={styles.blueprintLine}
              style={{ animationDelay: '120ms' }}
            />
            <line
              x1="28"
              y1="210"
              x2="332"
              y2="210"
              pathLength={1}
              className={styles.blueprintLine}
              style={{ animationDelay: '210ms' }}
            />
            <line
              x1="28"
              y1="344"
              x2="332"
              y2="344"
              pathLength={1}
              className={styles.blueprintLine}
              style={{ animationDelay: '300ms' }}
            />
          </g>

          <circle cx="198" cy="186" r="132" fill={`url(#${glowGradId})`} />

          {/* ミニカード・スワイプ連動：3枚のカードが重なり呼吸するように揺らぐ */}
          <g>
            {/* 奥のカード（3枚目） */}
            <g className={styles.miniCardBack2}>
              <rect
                x="72"
                y="96"
                width="148"
                height="194"
                rx="6"
                fill="var(--card-surface-3)"
                stroke="var(--ink-primary)"
                strokeOpacity="0.14"
              />
            </g>

            {/* 中のカード（2枚目） */}
            <g className={styles.miniCardBack1}>
              <rect
                x="72"
                y="96"
                width="148"
                height="194"
                rx="6"
                fill="var(--card-surface-1)"
                stroke="var(--ink-primary)"
                strokeOpacity="0.15"
              />
            </g>

            {/* 最前面のミニカード（1枚目） */}
            <g className={styles.miniCardFront}>
              <rect
                x="72"
                y="96"
                width="148"
                height="194"
                rx="6"
                fill="var(--card-surface-0)"
                stroke="var(--ink-primary)"
                strokeOpacity="0.16"
              />
              {/* カード内部の繊細なレイアウト装飾線 */}
              <line
                x1="86"
                y1="118"
                x2="136"
                y2="118"
                stroke="var(--ink-primary)"
                strokeOpacity="0.14"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="86"
                y1="130"
                x2="118"
                y2="130"
                stroke="var(--accent-blue)"
                strokeOpacity="0.35"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <line
                x1="86"
                y1="268"
                x2="152"
                y2="268"
                stroke="var(--ink-primary)"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
            </g>
          </g>

          {/* RK エンブレム円 */}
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

          {/* 外側の破線リング＋軌道ドットが時計回りにゆっくり回転 */}
          <g className={styles.orbitRingGroup}>
            <circle
              cx="212"
              cy="184"
              r="92"
              fill="none"
              stroke="var(--ink-primary)"
              strokeOpacity="0.24"
              strokeDasharray="3 4"
            />
            <circle cx="212" cy="92" r="3" fill="var(--accent-blue)" />
          </g>

          {/* ブループリント描画：コバルトのアクセントライン */}
          <line
            x1="72"
            y1="246"
            x2="286"
            y2="246"
            stroke="var(--accent-blue)"
            strokeWidth="1.5"
            pathLength={1}
            className={styles.blueprintAccent}
          />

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

          {/* ライトスキャン：淡い光沢ラインが定期的に斜め横断 */}
          <g className={styles.lightScanBeam}>
            <rect
              x="-90"
              y="-60"
              width="110"
              height="540"
              fill={`url(#${scanGradId})`}
              transform="rotate(14 0 210)"
            />
            <line
              x1="-35"
              y1="-60"
              x2="-35"
              y2="480"
              stroke="var(--accent-blue-soft)"
              strokeOpacity="0.45"
              strokeWidth="1"
              transform="rotate(14 0 210)"
            />
          </g>
        </g>
      </svg>
    </div>
  );
};
