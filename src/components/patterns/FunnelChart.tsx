import { useId } from "react";
import type { FunnelStage } from "@/types/common";
import { Icon } from "@/components/ui/Icon";
import styles from "./FunnelChart.module.css";

const funnelBlueStops = [
  "var(--color-blue-50)",
  "var(--color-blue-100)",
  "var(--color-blue-200)",
  "var(--color-blue-300)",
  "var(--color-blue-400)",
  "var(--color-blue-500)",
] as const;

const defaultFiveStageHeights = [100, 72, 50, 34, 22] as const;

function resolveSegmentColors(
  index: number,
  totalStages: number,
): readonly [string, string] {
  const maxIdx = funnelBlueStops.length - 1;
  if (totalStages <= maxIdx) {
    return [
      funnelBlueStops[index] ?? funnelBlueStops[maxIdx - 1],
      funnelBlueStops[index + 1] ?? funnelBlueStops[maxIdx],
    ];
  }
  const fromStop = Math.floor((index / totalStages) * maxIdx);
  const toStop = Math.min(
    maxIdx,
    Math.ceil(((index + 1) / totalStages) * maxIdx),
  );
  return [funnelBlueStops[fromStop], funnelBlueStops[toStop]];
}

function cornerPoints(
  ax: number,
  ay: number,
  vx: number,
  vy: number,
  bx: number,
  by: number,
  radius: number,
) {
  const lenA = Math.hypot(vx - ax, vy - ay) || 1;
  const lenB = Math.hypot(bx - vx, by - vy) || 1;
  const dist = Math.min(radius, lenA * 0.25, lenB * 0.25);
  return {
    inX: vx - ((vx - ax) / lenA) * dist,
    inY: vy - ((vy - ay) / lenA) * dist,
    outX: vx + ((bx - vx) / lenB) * dist,
    outY: vy + ((by - vy) / lenB) * dist,
  };
}

function roundedTrapezoidPath(
  x1: number,
  y1Top: number,
  y1Bot: number,
  x2: number,
  y2Top: number,
  y2Bot: number,
  radius = 4,
): string {
  const tl = cornerPoints(x1, y1Bot, x1, y1Top, x2, y2Top, radius);
  const tr = cornerPoints(x1, y1Top, x2, y2Top, x2, y2Bot, radius);
  const br = cornerPoints(x2, y2Top, x2, y2Bot, x1, y1Bot, radius);
  const bl = cornerPoints(x2, y2Bot, x1, y1Bot, x1, y1Top, radius);

  return [
    `M ${tl.outX} ${tl.outY}`,
    `L ${tr.inX} ${tr.inY} Q ${x2} ${y2Top} ${tr.outX} ${tr.outY}`,
    `L ${br.inX} ${br.inY} Q ${x2} ${y2Bot} ${br.outX} ${br.outY}`,
    `L ${bl.inX} ${bl.inY} Q ${x1} ${y1Bot} ${bl.outX} ${bl.outY}`,
    `L ${tl.inX} ${tl.inY} Q ${x1} ${y1Top} ${tl.outX} ${tl.outY} Z`,
  ].join(" ");
}

function computeHeights(stages: readonly FunnelStage[]): number[] {
  if (stages.length === 5) return [...defaultFiveStageHeights];
  const first = Math.max(1, stages[0]?.value ?? 1);
  return stages.map((stage) => {
    const ratio = Math.max(0.18, Math.min(1, stage.value / first));
    return Math.round(16 + ratio * 84);
  });
}

type Props = {
  stages: readonly FunnelStage[];
  ariaLabel?: string;
  showConversionPills?: boolean;
  footnote?: string;
  className?: string;
};

/** Domain-blind horizontal stepped conversion funnel with blue-50..blue-500 gradient segments. */
export function FunnelChart({
  stages,
  ariaLabel = "Conversion funnel chart",
  showConversionPills = true,
  footnote,
  className = "",
}: Props) {
  const rawId = useId();
  const baseId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  if (stages.length === 0) {
    return null;
  }

  const stageCount = stages.length;
  const heights = computeHeights(stages);

  return (
    <div className={`${styles.root} ${className}`}>
      <div className={styles.scrollWrap}>
        <div
          className={styles.stageLabels}
          style={{
            gridTemplateColumns: `repeat(${stageCount}, minmax(0, 1fr))`,
          }}
        >
          {stages.map((stage) => (
            <div className={styles.stageLabel} key={stage.label}>
              <span className="type-paragraph-xsmall">{stage.label}</span>
              <strong className="type-heading-alt-medium-h5">
                {stage.value.toLocaleString("en-US")}
              </strong>
            </div>
          ))}
        </div>

        <div className={styles.graphic}>
          <svg
            viewBox="0 0 770 112"
            preserveAspectRatio="none"
            className={styles.svg}
            role="img"
            aria-label={ariaLabel}
          >
            <defs>
              {stages.map((stage, idx) => {
                const [fromColor, toColor] = resolveSegmentColors(
                  idx,
                  stageCount,
                );
                return (
                  <linearGradient
                    key={stage.label}
                    id={`${baseId}-grad-${idx}`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor={fromColor} />
                    <stop offset="100%" stopColor={toColor} />
                  </linearGradient>
                );
              })}
            </defs>

            {stages.map((stage, idx) => {
              const colW = 770 / stageCount;
              const gap = 3;
              const x1 = idx * colW + (idx === 0 ? 0 : gap);
              const x2 = (idx + 1) * colW - (idx === stageCount - 1 ? 0 : gap);
              const hLeft = heights[idx] ?? 22;
              const hRight =
                idx < stageCount - 1
                  ? (heights[idx + 1] ?? 22)
                  : Math.max(16, hLeft - 6);
              const cy = 56;
              const pathD = roundedTrapezoidPath(
                x1,
                cy - hLeft / 2,
                cy + hLeft / 2,
                x2,
                cy - hRight / 2,
                cy + hRight / 2,
                4,
              );

              return (
                <path
                  key={stage.label}
                  d={pathD}
                  fill={`url(#${baseId}-grad-${idx})`}
                />
              );
            })}
          </svg>

          {showConversionPills && stageCount > 1 && (
            <div className={styles.pillsOverlay}>
              {stages.slice(0, -1).map((stage, idx) =>
                stage.conversionPct !== undefined ? (
                  <span
                    key={stage.label}
                    style={{
                      left: `${((idx + 1) / stageCount) * 100}%`,
                    }}
                    className={`${styles.conversionPill} type-label-medium-small`}
                  >
                    <span>{stage.conversionPct}%</span>
                    <Icon name="arrow-right" size={14} />
                  </span>
                ) : null,
              )}
            </div>
          )}
        </div>
      </div>

      {footnote && (
        <p className={`${styles.footnote} type-paragraph-xsmall`}>{footnote}</p>
      )}
    </div>
  );
}
