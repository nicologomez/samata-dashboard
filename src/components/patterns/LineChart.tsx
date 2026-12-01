import styles from "./LineChart.module.css";

export interface LineChartSeries {
  readonly id: string;
  readonly label: string;
  readonly color: string;
  readonly dashed?: boolean;
  readonly values: readonly number[];
}

type Props = {
  labels: readonly string[];
  series: readonly LineChartSeries[];
  yMax: number;
  yTicks: readonly number[];
  yUnit?: string;
  ariaLabel: string;
  className?: string;
};

type Point = { readonly x: number; readonly y: number };

const PLOT_WIDTH = 600;
const PLOT_HEIGHT = 176;

function formatYTick(tick: number, yUnit?: string): string {
  if (tick === 0) return "0";
  return yUnit ? `${tick}${yUnit}` : String(tick);
}

function buildCoords(
  values: readonly number[],
  yMax: number,
  width: number,
  height: number,
): readonly Point[] {
  const stepCount = Math.max(1, values.length - 1);
  const safeMax = Math.max(0.0001, yMax);
  return values.map((val, idx) => {
    const ratio = Math.max(0, Math.min(1, val / safeMax));
    return {
      x: (idx * width) / stepCount,
      y: (1 - ratio) * height,
    };
  });
}

function smoothPath(coords: readonly Point[]): string {
  return coords.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`;
    const prev = coords[idx - 1];
    const midX = (prev.x + pt.x) / 2;
    return `${acc} C ${midX.toFixed(2)} ${prev.y.toFixed(2)}, ${midX.toFixed(2)} ${pt.y.toFixed(2)}, ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`;
  }, "");
}

/** Color-agnostic Figma comparison LineChart molecule (node 2312:95699) without card title or period selector. */
export function LineChart({
  labels,
  series,
  yMax,
  yTicks,
  yUnit,
  ariaLabel,
  className = "",
}: Props) {
  return (
    <div
      className={`${styles.root} ${className}`}
      role="img"
      aria-label={ariaLabel}
    >
      <div className={styles.canvas}>
        <div className={styles.yColumn}>
          {yTicks.map((tick) => (
            <span key={tick} className={`${styles.yLabel} type-paragraph-xsmall`}>
              {formatYTick(tick, yUnit)}
            </span>
          ))}
        </div>

        <div className={styles.plotArea}>
          <div className={styles.gridLines} aria-hidden="true">
            {yTicks.map((tick) => (
              <span key={tick} className={styles.gridLine} />
            ))}
          </div>

          <svg
            viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`}
            preserveAspectRatio="none"
            className={styles.svg}
          >
            {series.map((s) => {
              const coords = buildCoords(s.values, yMax, PLOT_WIDTH, PLOT_HEIGHT);
              return (
                <path
                  key={s.id}
                  d={smoothPath(coords)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray={s.dashed ? "1 6" : undefined}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
          </svg>
        </div>

        <div className={styles.xSpacer} aria-hidden="true" />
        <div className={styles.xAxis}>
          {labels.map((label) => (
            <span key={label} className={`${styles.xLabel} type-paragraph-xsmall`}>
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.legend}>
        {series.map((s) => (
          <div key={s.id} className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ background: s.color }}
              aria-hidden="true"
            />
            <span className={`${styles.legendLabel} type-paragraph-xsmall`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
