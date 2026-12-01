"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./ProgressBar.module.css";

export type ProgressBarVariant = "bar" | "circles";
export type ProgressBarTrackTone = "default" | "muted";

const CIRCLE_STEP_PX = 10.5;
const MIN_GAP_PX = 2.5;

type ProgressBarProps = {
  label: string;
  value: number;
  max?: number;
  variant?: ProgressBarVariant;
  trackTone?: ProgressBarTrackTone;
  steps?: number;
  className?: string;
};

/** Borderless progress indicator supporting continuous linear bar and container-adaptive stepped circles. */
export function ProgressBar({
  label,
  value,
  max = 100,
  variant = "bar",
  trackTone = "default",
  steps,
  className = "",
}: ProgressBarProps) {
  const circlesRef = useRef<HTMLDivElement>(null);
  const [autoSteps, setAutoSteps] = useState(steps ?? 20);

  useEffect(() => {
    if (variant !== "circles" || steps !== undefined) return;
    const el = circlesRef.current;
    if (!el) return;

    function updateSteps() {
      const node = circlesRef.current;
      if (!node || node.clientWidth <= 0) return;
      const computed = Math.max(
        4,
        Math.floor((node.clientWidth + MIN_GAP_PX) / CIRCLE_STEP_PX),
      );
      setAutoSteps(computed);
    }

    updateSteps();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateSteps);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", updateSteps);
    return () => window.removeEventListener("resize", updateSteps);
  }, [variant, steps]);

  const safeMax = Math.max(1, max);
  const clamped = Math.min(safeMax, Math.max(0, value));

  if (variant === "circles") {
    const safeSteps = Math.max(2, steps ?? autoSteps);
    const filledCount = Math.round((clamped / safeMax) * safeSteps);

    return (
      <div
        ref={circlesRef}
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className={`${styles.circles} ${className}`}
      >
        {Array.from({ length: safeSteps }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={styles.circle}
            data-filled={index < filledCount ? "true" : undefined}
          />
        ))}
      </div>
    );
  }

  return (
    <progress
      className={`${styles.progress} ${className}`}
      data-track-tone={trackTone === "muted" ? "muted" : undefined}
      aria-label={label}
      value={clamped}
      max={safeMax}
    />
  );
}
