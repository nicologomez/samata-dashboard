"use client";

import type { KeyboardEvent } from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./Switcher.module.css";

export type SwitcherVariant = "sm" | "xs" | "pills";

export type SwitcherOption<T extends string = string> = {
  readonly value: T;
  readonly label: string;
  readonly badge?: string | number;
  readonly showBadge?: boolean;
  readonly leftIcon?: IconName;
  readonly disabled?: boolean;
};

type Props<T extends string = string> = {
  options: readonly SwitcherOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: SwitcherVariant;
  ariaLabel?: string;
  showBadges?: boolean;
  fullWidth?: boolean;
  className?: string;
};

/** Universal segmented pill switcher covering all Figma Switcher (713:13188) variants: sm, xs, and multi-pill Switcher2. */
export function Switcher<T extends string = string>({
  options,
  value,
  onChange,
  variant = "xs",
  ariaLabel = "View filter",
  showBadges = true,
  fullWidth = false,
  className = "",
}: Props<T>) {
  function moveFocus(currentIndex: number, step: number) {
    if (options.length === 0) return;
    let next = (currentIndex + step + options.length) % options.length;
    let guard = 0;
    while (options[next]?.disabled && guard < options.length) {
      next = (next + step + options.length) % options.length;
      guard += 1;
    }
    const target = options[next];
    if (!target || target.disabled) return;
    onChange(target.value);
    const parent = document.activeElement?.parentElement;
    const buttons =
      parent?.querySelectorAll<HTMLButtonElement>("button[role='tab']");
    buttons?.[next]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(index, -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      moveFocus(options.length - 1, 1);
    } else if (event.key === "End") {
      event.preventDefault();
      moveFocus(0, -1);
    }
  }

  const labelTypeClass =
    variant === "sm"
      ? "type-label-medium-medium"
      : "type-label-medium-small";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      data-variant={variant}
      data-full-width={fullWidth ? "true" : undefined}
      className={`${styles.track} ${className}`}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        const badgeVisible =
          showBadges &&
          option.showBadge !== false &&
          option.badge !== undefined;

        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={option.disabled}
            data-selected={selected ? "true" : undefined}
            className={`${styles.segment} ${labelTypeClass}`}
            onClick={() => {
              if (!option.disabled) onChange(option.value);
            }}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {option.leftIcon && (
              <Icon
                name={option.leftIcon}
                size={variant === "sm" ? 16 : 14}
                className={styles.icon}
              />
            )}
            <span className={styles.label}>{option.label}</span>
            {badgeVisible && (
              <span
                className={`${styles.badge} type-label-medium-xsmall`}
                aria-hidden="true"
              >
                {option.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
