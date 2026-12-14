import { useEffect, useId, useRef, useState } from "react";

/**
 * FocusLoader
 * Corporate liquid-fill wordmark loader.
 *
 * Props
 *  - duration   (ms)  time to reach 100%        default 3200
 *  - label      text under the wordmark          default "Preparing your workspace"
 *  - onComplete callback fired once at 100%
 *
 * Responsive note:
 * The SVG viewBox is cropped tightly around the wordmark (480 units wide,
 * not 640). The old 640-wide viewBox left ~36% empty space on both sides
 * of "FOCUS", so on a phone the letters only rendered at ~55px even
 * though the SVG itself was full-width. Changing font-size inside the
 * SVG cannot fix that, because SVG text scales with the viewBox.
 *
 * Desktop is unchanged: the mark is capped at 420px, and 420/480 is the
 * same scale as the old 560/640, so the wordmark renders at exactly the
 * same size as before. On mobile the mark takes the full container
 * width, so "FOCUS" fills ~85% of the progress-bar width instead of ~62%.
 */

const W = 480;
const H = 120;
const PERIOD = 160;

// Seamless wave: q + t repeat produces a continuous sine-like curve.
const wavePath = (amp) =>
  `M0 0 q${PERIOD / 4} ${-amp} ${PERIOD / 2} 0` +
  ` t${PERIOD / 2} 0`.repeat(15) +
  ` L${PERIOD * 8} 220 L0 220 Z`;

const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export default function FocusLoader({
  duration = 3200,
  label = "Preparing your workspace",
  onComplete,
}) {
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);
  const uid = useId().replace(/:/g, "");
  const maskId = `focus-mask-${uid}`;
  const shimmerId = `focus-shimmer-${uid}`;

  useEffect(() => {
    let raf;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      setProgress(easeInOutCubic(t));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [duration, onComplete]);

  const pct = Math.round(progress * 100);
  const done = progress >= 1;
  // Liquid surface travels from below the glyphs to above them.
  const surfaceY = 128 - progress * 148;

  return (
    <div
      className="fl-root"
      role="progressbar"
      aria-label="Loading"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className="fl-stack">
        <svg
          className="fl-mark"
          viewBox={`0 0 ${W} ${H}`}
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <mask
              id={maskId}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={W}
              height={H}
            >
              <text
                x={W / 2}
                y="92"
                textAnchor="middle"
                className="fl-glyph"
                fill="#fff"
              >
                FOCUS
              </text>
            </mask>

            <linearGradient id={shimmerId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Ghost wordmark */}
          <text
            x={W / 2}
            y="92"
            textAnchor="middle"
            className="fl-glyph fl-ghost"
          >
            FOCUS
          </text>

          {/* Liquid, clipped to the letterforms */}
          <g mask={`url(#${maskId})`}>
            <g transform={`translate(0 ${surfaceY})`}>
              <g className="fl-wave fl-wave-back">
                <path d={wavePath(14)} />
              </g>
              <g className="fl-wave fl-wave-front">
                <path d={wavePath(10)} />
              </g>
            </g>

            {/* Shimmer sweep: starts once the fill reaches 100% */}
            {done && (
              <g className="fl-shimmer">
                <rect
                  x="0"
                  y="-20"
                  width="170"
                  height={H + 40}
                  fill={`url(#${shimmerId})`}
                />
              </g>
            )}
          </g>
        </svg>

        <div className="fl-meta">
          <div className="fl-track">
            <div
              className="fl-bar"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
          <div className="fl-row">
            <span className="fl-label">{label}</span>
            <span className="fl-pct">{pct}%</span>
          </div>
        </div>
      </div>

      <style>{`
        .fl-root {
          --fl-bg: #000000;
          --fl-ghost: #1c1f14;
          --fl-ink: #b9f500;
          --fl-ink-soft: #7fa800;
          --fl-muted: #8a8f7a;
          --fl-track: #23261a;

          box-sizing: border-box;
          width: 100%;
          min-height: 100vh;
          min-height: 100dvh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          overflow-x: clip;
          background: var(--fl-bg);
          font-family: "Inter", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
        }

        .fl-stack {
          width: min(560px, 100%);
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        /*
          Desktop cap 420px keeps the exact old desktop size
          (420/480 = 560/640). Below ~460px viewport the mark is
          full container width, so the wordmark stays big on mobile.
        */
        .fl-mark {
          width: min(420px, 100%);
          height: auto;
          display: block;
          margin-inline: auto;
          overflow: visible;
        }

        .fl-glyph {
          font-family: "Inter", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif;
          font-size: 104px;
          font-weight: 900;
          letter-spacing: 12px;
        }

        .fl-ghost { fill: var(--fl-ghost); }

        .fl-wave path { fill: var(--fl-ink); }
        .fl-wave-back path { fill: var(--fl-ink-soft); opacity: 0.55; }

        .fl-wave-front { animation: fl-drift 2.4s linear infinite; }
        .fl-wave-back  { animation: fl-drift 3.6s linear infinite reverse; }

        @keyframes fl-drift {
          from { transform: translateX(0); }
          to   { transform: translateX(-${PERIOD}px); }
        }

        .fl-shimmer {
          pointer-events: none;
          animation: fl-shimmer-sweep 2.4s ease-in-out infinite;
        }

        @keyframes fl-shimmer-sweep {
          0%        { transform: translateX(-260px) skewX(-20deg); }
          60%, 100% { transform: translateX(620px) skewX(-20deg); }
        }

        .fl-meta { display: flex; flex-direction: column; gap: 12px; }

        .fl-track {
          height: 2px;
          background: var(--fl-track);
          overflow: hidden;
          border-radius: 2px;
        }

        .fl-bar {
          height: 100%;
          width: 100%;
          background: var(--fl-ink);
          transform-origin: left center;
          will-change: transform;
        }

        .fl-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          font-size: 13px;
          color: var(--fl-muted);
          letter-spacing: 0.02em;
        }

        .fl-pct {
          font-variant-numeric: tabular-nums;
          color: var(--fl-ink);
          font-weight: 600;
        }

        /* Mobile: tighter padding + gap, larger meta text.
           No font-size change on .fl-glyph here on purpose:
           SVG text scales with the viewBox, so the tight 480-wide
           viewBox above is what makes FOCUS big on phones. */
        @media (max-width: 640px) {
          .fl-root { padding: 20px; }
          .fl-stack { gap: 22px; }

          .fl-row {
            font-size: 14px;
            font-weight: 600;
          }

          .fl-pct {
            font-size: 15px;
            font-weight: 800;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .fl-wave-front, .fl-wave-back { animation: none; }
          .fl-shimmer { display: none; }
        }
      `}</style>
    </div>
  );
}
