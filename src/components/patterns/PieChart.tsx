import styles from "./PieChart.module.css";

export interface PieChartSegment {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly displayValue?: string;
  /** Any valid CSS color or token (e.g. "var(--color-blue-800)"), keeping the chart color-agnostic. */
  readonly color: string;
}

type Props = {
  value: string | number;
  valueLabel: string;
  segments: readonly PieChartSegment[];
  caption?: string;
  showLegend?: boolean;
  size?: number;
  ariaLabel?: string;
  className?: string;
};

type PolarPoint = { readonly x: number; readonly y: number };

const VIEWBOX = 200;
const CENTER = VIEWBOX / 2;
const OUTER_R = 94;
const INNER_R = 68;
const CORNER_R = 4;
const GAP_DEG = 2.6;

function polarToCartesian(r: number, angleDeg: number): PolarPoint {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CENTER + r * Math.cos(rad),
    y: CENTER + r * Math.sin(rad),
  };
}

function buildRoundedDonutSlicePath(
  startDeg: number,
  endDeg: number,
): string {
  const sweep = endDeg - startDeg;
  const maxCorner = Math.min(
    CORNER_R,
    ((sweep * Math.PI) / 180) * INNER_R * 0.35,
  );
  const dOuter = ((maxCorner / OUTER_R) * 180) / Math.PI;
  const dInner = ((maxCorner / INNER_R) * 180) / Math.PI;

  const p0 = polarToCartesian(OUTER_R - maxCorner, startDeg);
  const cOuterStart = polarToCartesian(OUTER_R, startDeg);
  const p1 = polarToCartesian(OUTER_R, startDeg + dOuter);
  const p2 = polarToCartesian(OUTER_R, endDeg - dOuter);
  const cOuterEnd = polarToCartesian(OUTER_R, endDeg);
  const p3 = polarToCartesian(OUTER_R - maxCorner, endDeg);

  const p4 = polarToCartesian(INNER_R + maxCorner, endDeg);
  const cInnerEnd = polarToCartesian(INNER_R, endDeg);
  const p5 = polarToCartesian(INNER_R, endDeg - dInner);
  const p6 = polarToCartesian(INNER_R, startDeg + dInner);
  const cInnerStart = polarToCartesian(INNER_R, startDeg);
  const p7 = polarToCartesian(INNER_R + maxCorner, startDeg);

  const largeOuter = endDeg - dOuter - (startDeg + dOuter) > 180 ? 1 : 0;
  const largeInner = endDeg - dInner - (startDeg + dInner) > 180 ? 1 : 0;

  return [
    `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)}`,
    `Q ${cOuterStart.x.toFixed(2)} ${cOuterStart.y.toFixed(2)} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${OUTER_R} ${OUTER_R} 0 ${largeOuter} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `Q ${cOuterEnd.x.toFixed(2)} ${cOuterEnd.y.toFixed(2)} ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `L ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    `Q ${cInnerEnd.x.toFixed(2)} ${cInnerEnd.y.toFixed(2)} ${p5.x.toFixed(2)} ${p5.y.toFixed(2)}`,
    `A ${INNER_R} ${INNER_R} 0 ${largeInner} 0 ${p6.x.toFixed(2)} ${p6.y.toFixed(2)}`,
    `Q ${cInnerStart.x.toFixed(2)} ${cInnerStart.y.toFixed(2)} ${p7.x.toFixed(2)} ${p7.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

/** Color-agnostic Figma Pie Chart molecule (node 2311:94230) with rounded donut slices, center KPI readout, and optional legend. */
export function PieChart({
  value,
  valueLabel,
  segments,
  caption,
  showLegend = true,
  size = 200,
  ariaLabel,
  className = "",
}: Props) {
  const nonZero = segments.filter((s) => s.value > 0);
  const total = nonZero.reduce((sum, s) => sum + s.value, 0);
  const gap = nonZero.length > 1 ? GAP_DEG : 0;

  let cursor = -90;
  const paths =
    total > 0
      ? nonZero.map((segment) => {
          const sweep = (segment.value / total) * 360;
          const start = cursor + gap / 2;
          const end = cursor + sweep - gap / 2;
          cursor += sweep;
          return {
            segment,
            isFullCircle: nonZero.length === 1,
            d: sweep > gap && nonZero.length > 1 ? buildRoundedDonutSlicePath(start, end) : "",
          };
        })
      : [];

  return (
    <div className={`${styles.root} ${className}`}>
      <div className={styles.chartRow} data-legend={showLegend ? "true" : "false"}>
        <div
          className={styles.ringWrap}
          style={{ width: size, height: size }}
        >
          <svg
            viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
            className={styles.svg}
            role="img"
            aria-label={ariaLabel ?? `${valueLabel}: ${value}`}
          >
            {paths.map(({ segment, isFullCircle, d }) =>
              isFullCircle ? (
                <circle
                  key={segment.id}
                  cx={CENTER}
                  cy={CENTER}
                  r={(OUTER_R + INNER_R) / 2}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={OUTER_R - INNER_R}
                />
              ) : (
                <path key={segment.id} d={d} fill={segment.color} />
              ),
            )}
          </svg>

          <div className={styles.center}>
            <span className={`${styles.centerValue} type-heading-alt-medium-h3`}>
              {value}
            </span>
            <span className={`${styles.centerLabel} type-label-medium-medium`}>
              {valueLabel}
            </span>
          </div>
        </div>

        {showLegend && (
          <ul className={styles.legend}>
            {segments.map((segment) => (
              <li key={segment.id} className={styles.legendRow}>
                <span className={styles.legendKey}>
                  <span
                    className={styles.legendDot}
                    style={{ background: segment.color }}
                    aria-hidden="true"
                  />
                  <span className="type-label-medium-medium">
                    {segment.label}
                  </span>
                </span>
                <span className={`${styles.legendVal} type-paragraph-small`}>
                  {segment.displayValue ?? segment.value}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {caption && (
        <p className={`${styles.caption} type-label-medium-small`}>{caption}</p>
      )}
    </div>
  );
}
