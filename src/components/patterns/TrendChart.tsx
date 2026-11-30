import { useId } from "react";
import { maxSeriesValue } from "@/lib/trends";
import styles from "./TrendChart.module.css";

export type TrendSeriesTone = "blue" | "brand" | "orange";

export type TrendSeries<T extends object> = {
  readonly key: keyof T & string;
  readonly label: string;
  readonly tone: TrendSeriesTone;
};

type Props<T extends object> = {
  data: readonly T[];
  labelKey: keyof T & string;
  series: readonly TrendSeries<T>[];
  title: string;
  ariaLabel: string;
  emptyMessage?: string;
  showYAxis?: boolean;
  showArea?: boolean;
};

type Point = { readonly x: number; readonly y: number };

const PLOT_WIDTH = 1000;
const PLOT_HEIGHT = 200;
const VERTICAL_LINE_OFFSET = 0.045;
const yStepsDescending = [1, 0.75, 0.5, 0.25, 0] as const;

function buildCoords<T extends object>(
  data: readonly T[],
  key: keyof T & string,
  max: number,
  width: number,
  height: number,
  yOffsetRatio = 0,
): readonly Point[] {
  const stepCount = Math.max(1, data.length - 1);
  return data.map((point, index) => {
    const valueRatio = Math.max(0, Math.min(1, (Number(point[key]) || 0) / max));
    const yRatio = Math.min(1, 1 - valueRatio + yOffsetRatio);
    return {
      x: (index * width) / stepCount,
      y: yRatio * height,
    };
  });
}

function smoothPath(coords: readonly Point[]): string {
  return coords.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    const prev = coords[idx - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
  }, "");
}

function closeAreaPath(
  coords: readonly Point[],
  width: number,
  height: number,
): string {
  if (coords.length < 2) return "";
  return `${smoothPath(coords)} L ${coords[coords.length - 1]?.x ?? width} ${height} L ${coords[0]?.x ?? 0} ${height} Z`;
}

/** Generic multi-series smooth trend chart with crisp HTML X/Y axes, horizontal rules, and dynamic area vertical hatching. */
export function TrendChart<T extends object>({
  data,
  labelKey,
  series,
  title,
  ariaLabel,
  emptyMessage = "No trend data for this period.",
  showYAxis = false,
  showArea = false,
}: Props<T>) {
  const instanceId = useId().replace(/:/g, "");

  if (data.length === 0) {
    return (
      <p role="status" className="type-paragraph-small">
        {emptyMessage}
      </p>
    );
  }

  const areaGradientId = `trend-area-${instanceId}`;
  const verticalClipId = `trend-vlines-${instanceId}`;

  const rawMax = maxSeriesValue(
    data,
    series.map((item) => item.key),
  );
  const niceMax = Math.max(
    1,
    showYAxis ? Math.ceil(rawMax / 40) * 40 : rawMax,
  );

  const primary = series[0];
  const primaryAreaCoords =
    showArea && primary
      ? buildCoords(data, primary.key, niceMax, PLOT_WIDTH, PLOT_HEIGHT)
      : [];
  const primaryClipCoords =
    showArea && primary
      ? buildCoords(data, primary.key, niceMax, 1, 1, VERTICAL_LINE_OFFSET)
      : [];

  const areaPath = closeAreaPath(primaryAreaCoords, PLOT_WIDTH, PLOT_HEIGHT);
  const verticalClipPath = closeAreaPath(primaryClipCoords, 1, 1);

  return (
    <div
      className={styles.chart}
      data-no-y={!showYAxis ? "true" : undefined}
      role="img"
      aria-label={ariaLabel}
    >
      {showYAxis && (
        <div className={styles.yAxis} aria-hidden="true">
          {yStepsDescending.map((ratio) => (
            <span key={ratio} className="type-paragraph-xsmall">
              {Math.round(niceMax * ratio)}
            </span>
          ))}
        </div>
      )}

      <div className={styles.plotStage}>
        <div className={styles.gridlines} aria-hidden="true">
          {yStepsDescending.map((ratio) => (
            <div key={ratio} className={styles.gridLine} />
          ))}
        </div>

        <div className={styles.plotInner}>
          {showArea && areaPath && (
            <>
              <svg
                className={styles.areaSvg}
                viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id={areaGradientId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--color-blue-100)"
                      stopOpacity="0.45"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-blue-50)"
                      stopOpacity="0.06"
                    />
                  </linearGradient>
                </defs>
                <path d={areaPath} fill={`url(#${areaGradientId})`} />
              </svg>

              {verticalClipPath && (
                <>
                  <svg className={styles.clipDefs} aria-hidden="true">
                    <defs>
                      <clipPath
                        id={verticalClipId}
                        clipPathUnits="objectBoundingBox"
                      >
                        <path d={verticalClipPath} />
                      </clipPath>
                    </defs>
                  </svg>
                  <div
                    className={styles.verticalLines}
                    style={{ clipPath: `url(#${verticalClipId})` }}
                    aria-hidden="true"
                  />
                </>
              )}
            </>
          )}

          <svg
            className={styles.linesSvg}
            viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <title>{title}</title>
            {series.map((item) => {
              const coords = buildCoords(
                data,
                item.key,
                niceMax,
                PLOT_WIDTH,
                PLOT_HEIGHT,
              );
              return (
                <path
                  key={item.key}
                  d={smoothPath(coords)}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  className={`${styles.line} ${styles[`tone-${item.tone}`]}`}
                />
              );
            })}
          </svg>
        </div>
      </div>

      {showYAxis && <span aria-hidden="true" />}

      <div className={styles.xAxis} aria-hidden="true">
        {data.map((point, index) => (
          <span
            key={`${String(point[labelKey])}-${index}`}
            className="type-paragraph-xsmall"
          >
            {String(point[labelKey])}
          </span>
        ))}
      </div>
    </div>
  );
}
