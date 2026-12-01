"use client";

import { useRef, useState } from "react";
import styles from "./RangeSlider.module.css";

type ActiveThumb = 0 | 1 | null;

type Props = {
  min?: number;
  max: number;
  step?: number;
  value: readonly [number, number];
  onChange: (next: [number, number]) => void;
  ariaLabel?: string;
  formatValue?: (val: number) => string;
  className?: string;
};

/** Dual-thumb RangeSlider primitive (Figma 2345:197570) with bottom value labels, pointer drag, and keyboard controls. */
export function RangeSlider({
  min = 0,
  max,
  step = 1,
  value,
  onChange,
  ariaLabel = "Range",
  formatValue = (v) => String(v),
  className = "",
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeThumb, setActiveThumb] = useState<ActiveThumb>(null);

  const span = Math.max(1, max - min);
  const clampedLow = Math.max(min, Math.min(value[0], value[1], max));
  const clampedHigh = Math.min(max, Math.max(value[1], clampedLow, min));

  const lowPct = ((clampedLow - min) / span) * 100;
  const highPct = ((clampedHigh - min) / span) * 100;

  function valueFromClientX(clientX: number): number {
    const track = trackRef.current;
    if (!track) return min;
    const rect = track.getBoundingClientRect();
    if (rect.width <= 0) return min;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * span;
    const stepped = Math.round((raw - min) / step) * step + min;
    return Math.max(min, Math.min(max, stepped));
  }

  function commitValue(thumb: 0 | 1, rawVal: number) {
    if (thumb === 0) {
      onChange([Math.min(rawVal, clampedHigh), clampedHigh]);
    } else {
      onChange([clampedLow, Math.max(rawVal, clampedLow)]);
    }
  }

  function startPointerDrag(clientX: number, explicitThumb?: 0 | 1) {
    const clickedVal = valueFromClientX(clientX);
    let targetThumb: 0 | 1;
    if (explicitThumb !== undefined) {
      targetThumb = explicitThumb;
    } else if (clampedLow === clampedHigh) {
      targetThumb = clickedVal < clampedLow ? 0 : 1;
    } else {
      targetThumb =
        Math.abs(clickedVal - clampedLow) <= Math.abs(clickedVal - clampedHigh)
          ? 0
          : 1;
    }

    setActiveThumb(targetThumb);
    commitValue(targetThumb, clickedVal);

    function onMove(ev: PointerEvent) {
      commitValue(targetThumb, valueFromClientX(ev.clientX));
    }

    function onUp() {
      setActiveThumb(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  function handleThumbKeyDown(thumb: 0 | 1, key: string) {
    const current = thumb === 0 ? clampedLow : clampedHigh;
    let next = current;
    if (key === "ArrowRight" || key === "ArrowUp") next = current + step;
    else if (key === "ArrowLeft" || key === "ArrowDown") next = current - step;
    else if (key === "Home") next = min;
    else if (key === "End") next = max;
    else return;
    commitValue(thumb, Math.max(min, Math.min(max, next)));
  }

  return (
    <div className={`${styles.root} ${className}`}>
      <div
        ref={trackRef}
        className={styles.trackWrap}
        onPointerDown={(event) => {
          event.preventDefault();
          startPointerDrag(event.clientX);
        }}
      >
        <div className={styles.track} aria-hidden="true">
          <div
            className={styles.fill}
            style={{
              left: `${lowPct}%`,
              width: `${Math.max(0, highPct - lowPct)}%`,
            }}
          />
        </div>

        {(
          [
            {
              thumb: 0 as const,
              pct: lowPct,
              val: clampedLow,
              minBound: min,
              maxBound: clampedHigh,
              label: `${ariaLabel} minimum`,
            },
            {
              thumb: 1 as const,
              pct: highPct,
              val: clampedHigh,
              minBound: clampedLow,
              maxBound: max,
              label: `${ariaLabel} maximum`,
            },
          ] as const
        ).map((item) => (
          <div
            key={item.thumb}
            className={styles.handleGroup}
            style={{ left: `${item.pct}%` }}
            data-active={activeThumb === item.thumb ? "true" : undefined}
          >
            <button
              type="button"
              role="slider"
              aria-label={item.label}
              aria-valuemin={item.minBound}
              aria-valuemax={item.maxBound}
              aria-valuenow={item.val}
              className={styles.handle}
              onPointerDown={(event) => {
                event.stopPropagation();
                event.preventDefault();
                startPointerDrag(event.clientX, item.thumb);
              }}
              onKeyDown={(event) => {
                if (
                  event.key === "ArrowRight" ||
                  event.key === "ArrowLeft" ||
                  event.key === "ArrowUp" ||
                  event.key === "ArrowDown" ||
                  event.key === "Home" ||
                  event.key === "End"
                ) {
                  event.preventDefault();
                  handleThumbKeyDown(item.thumb, event.key);
                }
              }}
            />
            <span className={`${styles.readout} type-paragraph-medium`}>
              {formatValue(item.val)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
