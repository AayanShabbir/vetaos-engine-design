import type { FitdaysMetrics } from '../../../data/fitness';
import styles from '../FitnessStation.module.css';

const SHIFT = -30;

function shiftPoints(points: string): string {
  return points.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => {
    return `${Number(x) + SHIFT},${y}`;
  });
}

const BODY_POLYGONS = [
  '190,34 206,42 208,64 198,79 182,79 172,64 174,42',
  '182,79 198,79 204,94 226,102 154,102 176,94',
  '154,102 226,102 242,118 228,162 218,220 162,220 152,162 138,118',
  '138,118 152,134 136,184 128,236 116,232 122,176',
  '242,118 228,134 244,184 252,236 264,232 258,176',
  '162,220 218,220 226,248 196,256 184,256 154,248',
  '154,248 184,256 182,324 174,394 168,424 156,424 158,386 150,320',
  '226,248 196,256 198,324 206,394 212,424 224,424 222,386 230,320',
].map(shiftPoints);

export function FitnessBodyScanSvg({ fitdays }: { fitdays: FitdaysMetrics }) {
  return (
    <svg
      id="fitness-body-hud-svg"
      className={`${styles.fitnessScanSvg} fitness-scan-svg`}
      viewBox="0 0 320 460"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`Body scan. Body fat ${fitdays.bodyFatPct} percent. Skeletal muscle mass ${fitdays.smmLbs} pounds.`}
    >
      <defs>
        <pattern id="fitness-scanlines" width="320" height="5" patternUnits="userSpaceOnUse">
          <line
            x1="0"
            y1="1"
            x2="320"
            y2="1"
            className={styles.fitnessScanlineStroke}
            strokeWidth="1"
          />
        </pattern>
        <clipPath id="fitness-body-clip">
          {BODY_POLYGONS.map((points, i) => (
            <polygon key={`clip-${i}`} points={points} />
          ))}
        </clipPath>
      </defs>

      <rect
        x="70"
        y="30"
        width="180"
        height="400"
        fill="url(#fitness-scanlines)"
        clipPath="url(#fitness-body-clip)"
        stroke="none"
      />

      <g className={styles.fitnessScanFigure} strokeWidth="1.2" strokeLinejoin="round">
        {BODY_POLYGONS.map((points, i) => (
          <polygon key={`wire-${i}`} points={points} className="fitness-wire" />
        ))}
        <line x1="160" y1="82" x2="160" y2="248" fill="none" />
        <line x1="122" y1="136" x2="198" y2="136" fill="none" />
        <line x1="132" y1="184" x2="188" y2="184" fill="none" />
        <line x1="130" y1="204" x2="190" y2="204" fill="none" />
      </g>

      <g className={`${styles.fitnessScanReticle} fitness-reticle`} fill="none" strokeWidth="1.25">
        <circle cx="160" cy="136" r="12" />
        <path d="M160 118v6M160 148v6M142 136h6M172 136h6" />
      </g>

      <circle
        className={`${styles.fitnessScanCaution} edith-zone--caution`}
        cx="160"
        cy="210"
        r="3.5"
        fill="none"
        strokeWidth="1.25"
      />

      <g className={`${styles.fitnessScanLine} fitness-scan-line`}>
        <line
          x1="108"
          y1="70"
          x2="212"
          y2="70"
          className={styles.fitnessScanLineStroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      <ellipse
        cx="160"
        cy="432"
        rx="46"
        ry="7"
        fill="none"
        className={styles.fitnessScanBase}
      />

      <path
        d="M86 128 L124 136 M236 292 L198 320"
        fill="none"
        className={styles.fitnessScanPointers}
        strokeWidth="1"
      />
    </svg>
  );
}
