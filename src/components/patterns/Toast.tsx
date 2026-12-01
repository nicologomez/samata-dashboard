"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import styles from "./Toast.module.css";

export type ToastVariant = "compact" | "subtitle" | "progress";

export type ToastAction = {
  readonly label: string;
  readonly onClick: () => void;
};

export const DEFAULT_TOAST_DURATION_MS = 4000;

type Props = {
  variant?: ToastVariant;
  title: string;
  subtitle?: string;
  icon?: IconName;
  primaryAction?: ToastAction;
  secondaryAction?: ToastAction;
  progress?: number;
  durationMs?: number | null;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
};

/** Figma Toast molecule (node 644:3534) supporting compact, subtitle, and progress variants with 0–2 XS actions and dismissible close button. */
export function Toast({
  variant = "compact",
  title,
  subtitle,
  icon = "check-circle",
  primaryAction,
  secondaryAction,
  progress = 60,
  durationMs = DEFAULT_TOAST_DURATION_MS,
  onDismiss,
  dismissLabel = "Dismiss notification",
  className = "",
}: Props) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!onDismiss || durationMs == null || durationMs <= 0 || paused) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [onDismiss, durationMs, paused]);

  const showSubtitle = variant !== "compact" && Boolean(subtitle);
  const clampedProgress = Math.max(0, Math.min(100, progress));

  return (
    <div
      role="status"
      data-variant={variant}
      className={`${styles.toast} ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className={styles.lead}>
        <Icon name={icon} size={20} className={styles.icon} />
        <div className={styles.copy}>
          <p className={`${styles.title} type-label-medium-medium`}>{title}</p>
          {showSubtitle && (
            <p className={`${styles.subtitle} type-paragraph-xsmall`}>
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        {primaryAction && (
          <Button
            type="button"
            variant="primary"
            size="xs"
            onClick={primaryAction.onClick}
          >
            {primaryAction.label}
          </Button>
        )}
        {secondaryAction && (
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={secondaryAction.onClick}
          >
            {secondaryAction.label}
          </Button>
        )}
        <span className={styles.divider} aria-hidden="true" />
        <RoundedRectangleButton
          icon="close"
          size="md"
          state="transparent"
          aria-label={dismissLabel}
          onClick={onDismiss}
        />
      </div>

      {variant === "progress" && (
        <div className={styles.progressTrack} aria-hidden="true">
          <div
            className={styles.progressFill}
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
      )}
    </div>
  );
}

/** Responsive lower-right fixed viewport container for live Toast notifications. */
export function ToastViewport({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`${styles.viewport} ${className}`}
      aria-live="polite"
      aria-atomic="true"
    >
      {children}
    </div>
  );
}
