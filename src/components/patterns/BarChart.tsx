import type { CSSProperties } from "react";
import styles from "./BarChart.module.css";

export type BarChartDatum = {
  readonly id?: string;
  readonly label: string;
  readonly value: number;
  readonly trackValue?: number;
  readonly tooltip?: string;
};

export type BarChartSize = "sm" | "md" | "lg";
export type BarChartGap = "xs" | "sm" | "md" | "lg";
export type BarChartTone = "blue" | "aqua";

type Props = {
  data: readonly BarChartDatum[];
  ariaLabel?: string;
  emptyMessage?: string;
  yTicks?: readonly number[];
  yTickCount?: number;
  minScale?: number;
  maxScale?: number;
  formatYTick?: (value: number) => string;
  formatXLabel?: (label: string, item: BarChartDatum) => string;
  formatTooltip?: (item: BarChartDatum) => string;
  showYAxis?: boolean;
  showXAxis?: boolean;
  showGridLines?: boolean;
  showForegroundBars?: boolean;
  showBackgroundBars?: boolean;
  defaultTrackValue?: number;
  clipToTrack?: boolean;
  size?: BarChartSize;
  height?: number;
  barGap?: BarChartGap;
  barMaxWidth?: number;
  yAxisWidth?: number | string;
  tone?: BarChartTone;
  minBarPct?: number;
  minTrackPct?: number;
  className?: string;
};

const sizeHeights: Record<BarChartSize, number> = {
  sm: 184,
  md: 224,
  lg: 264,
};

const gapTokens: Record<BarChartGap, string> = {
  xs: "var(--space-xs)",
  sm: "var(--space-md)",
  md: "var(--space-xl)",
  lg: "var(--space-2xl)",
};

function defaultYTickFormatter(value: number): string {
  return value.toLocaleString("en-US");
}

function buildAutoTicks(min: number, max: number, count: number): number[] {
  const safeCount = Math.max(2, count);
  if (max <= min) return [max, min];
  const step = (max - min) / (safeCount - 1);
  return Array.from({ length: safeCount }, (_, i) =>
    Math.round(max - i * step),
  );
}

function clampPercent(
  raw: number,
  minScale: number,
  span: number,
  minPct: number,
): number {
  if (raw <= minScale) return 0;
  const pct = ((raw - minScale) / span) * 100;
  return Math.max(minPct, Math.min(100, Math.round(pct)));
}

/** Universal adaptable column bar chart with optional gradient bars, background capacity tracks, and configurable X/Y axes & gridlines. */
export function BarChart({
  data,
  ariaLabel = "Bar chart",
  emptyMessage = "No chart data available.",
  yTicks,
  yTickCount = 6,
  minScale,
  maxScale,
  formatYTick = defaultYTickFormatter,
  formatXLabel,
  formatTooltip,
  showYAxis = true,
  showXAxis = true,
  showGridLines = true,
  showForegroundBars = true,
  showBackgroundBars = true,
  defaultTrackValue,
  clipToTrack = true,
  size = "md",
  height,
  barGap = "md",
  barMaxWidth,
  yAxisWidth,
  tone = "blue",
  minBarPct = 0,
  minTrackPct = 0,
  className = "",
}: Props) {
  if (data.length === 0) {
    return (
      <div className={`${styles.empty} type-paragraph-small`}>
        {emptyMessage}
      </div>
    );
  }

  const resolvedMin =
    minScale ??
    (yTicks && yTicks.length > 0 ? yTicks[yTicks.length - 1] : 0);

  const computedMax = Math.max(
    resolvedMin + 1,
    defaultTrackValue ?? 0,
    ...data.map((d) => Math.max(d.value, d.trackValue ?? 0)),
  );

  const resolvedMax =
    maxScale ??
    (yTicks && yTicks.length > 0 ? yTicks[0] : computedMax);

  const ticks =
    yTicks && yTicks.length > 0
      ? yTicks
      : buildAutoTicks(resolvedMin, resolvedMax, yTickCount);

  const span = Math.max(1, resolvedMax - resolvedMin);
  const resolvedHeight = height ?? sizeHeights[size];

  const chartVars = {
    "--bar-chart-height": `${resolvedHeight}px`,
    "--bar-gap": gapTokens[barGap],
    ...(barMaxWidth !== undefined
      ? { "--bar-max-width": `${barMaxWidth}px` }
      : {}),
    ...(yAxisWidth !== undefined
      ? {
          "--bar-y-width":
            typeof yAxisWidth === "number" ? `${yAxisWidth}px` : yAxisWidth,
        }
      : {}),
  } as CSSProperties;

  const colTemplate = {
    gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
  };

  return (
    <div
      className={`${styles.chart} ${className}`}
      data-no-y={!showYAxis ? "true" : undefined}
      data-tone={tone}
      style={chartVars}
    >
      {showYAxis && (
        <div className={styles.yAxis} aria-hidden="true">
          {ticks.map((tick, index) => (
            <span key={`${tick}-${index}`} className="type-paragraph-xsmall">
              {formatYTick(tick)}
            </span>
          ))}
        </div>
      )}

      <div className={styles.plotStage}>
        {showGridLines && (
          <div className={styles.gridlines} aria-hidden="true">
            {ticks.map((tick, index) => (
              <div key={`${tick}-${index}`} className={styles.gridLine} />
            ))}
          </div>
        )}

        <div
          className={styles.bars}
          role="img"
          aria-label={ariaLabel}
          style={colTemplate}
        >
          {data.map((item, index) => {
            const resolvedTrack = item.trackValue ?? defaultTrackValue;
            const hasTrack = showBackgroundBars && resolvedTrack !== undefined;
            const trackPct = hasTrack
              ? clampPercent(resolvedTrack, resolvedMin, span, minTrackPct)
              : 0;
            const rawValuePct = showForegroundBars
              ? clampPercent(item.value, resolvedMin, span, minBarPct)
              : 0;
            const valuePct =
              clipToTrack && hasTrack
                ? Math.min(rawValuePct, trackPct)
                : rawValuePct;

            const tooltipText =
              formatTooltip?.(item) ??
              item.tooltip ??
              (hasTrack
                ? `${item.label}: ${formatYTick(item.value)} / ${formatYTick(resolvedTrack)}`
                : `${item.label}: ${formatYTick(item.value)}`);

            return (
              <div
                key={item.id ?? `${item.label}-${index}`}
                className={styles.barCol}
                title={tooltipText}
              >
                {hasTrack && trackPct > 0 && (
                  <div
                    className={styles.trackBar}
                    style={{ height: `${trackPct}%` }}
                  />
                )}
                {showForegroundBars && valuePct > 0 && (
                  <div
                    className={styles.valueBar}
                    style={{ height: `${valuePct}%` }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showXAxis && showYAxis && <span aria-hidden="true" />}

      {showXAxis && (
        <div className={styles.xLabels} style={colTemplate}>
          {data.map((item, index) => (
            <span
              key={item.id ?? `${item.label}-${index}`}
              className="type-paragraph-xsmall"
            >
              {formatXLabel ? formatXLabel(item.label, item) : item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
