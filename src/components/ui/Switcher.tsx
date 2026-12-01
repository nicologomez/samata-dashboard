"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Button } from "./Button";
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

/** Universal segmented pill switcher covering all Figma Switcher (713:13188) variants with hug sizing and drag-to-scroll. */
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
  const trackRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    moved: false,
  });
  const [dragging, setDragging] = useState(false);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    function syncScrollable() {
      const node = trackRef.current;
      if (!node) return;
      setScrollable(node.scrollWidth > node.clientWidth + 1);
    }

    syncScrollable();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(syncScrollable);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", syncScrollable);
    return () => window.removeEventListener("resize", syncScrollable);
  }, [options.length, variant, fullWidth]);

  useEffect(() => {
    function handlePointerMove(event: PointerEvent) {
      if (!dragState.current.active) return;
      const el = trackRef.current;
      if (!el) return;
      const dx = event.clientX - dragState.current.startX;
      if (Math.abs(dx) > 4 && !dragState.current.moved) {
        dragState.current.moved = true;
        setDragging(true);
      }
      if (dragState.current.moved) {
        el.scrollLeft = dragState.current.startScroll - dx;
      }
    }

    function handlePointerUp() {
      if (!dragState.current.active) return;
      dragState.current.active = false;
      setDragging(false);
      if (dragState.current.moved) {
        window.setTimeout(() => {
          dragState.current.moved = false;
        }, 0);
      }
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || event.pointerType === "touch") return;
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    dragState.current = {
      active: true,
      startX: event.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
  }

  function onClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (dragState.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      dragState.current.moved = false;
    }
  }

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

  const labelTypeClass = "type-label-medium-small";

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      data-variant={variant}
      data-full-width={fullWidth ? "true" : undefined}
      data-scrollable={scrollable ? "true" : undefined}
      data-dragging={dragging ? "true" : undefined}
      onPointerDown={onPointerDown}
      onClickCapture={onClickCapture}
      className={`${styles.track} ${className}`}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        const badgeVisible =
          showBadges &&
          option.showBadge !== false &&
          option.badge !== undefined;

        if (variant === "sm" && selected) {
          return (
            <Button
              key={option.value}
              variant="primary"
              size="xs"
              role="tab"
              aria-selected={selected}
              tabIndex={0}
              disabled={option.disabled}
              data-selected="true"
              showLeftIcon={Boolean(option.leftIcon)}
              leftIcon={option.leftIcon}
              className={styles.smActiveButton}
              onClick={() => {
                if (!option.disabled) onChange(option.value);
              }}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              {badgeVisible ? (
                <>
                  <span>{option.label}</span>
                  <span
                    className={`${styles.badge} type-label-medium-xsmall`}
                    aria-hidden="true"
                  >
                    {option.badge}
                  </span>
                </>
              ) : (
                option.label
              )}
            </Button>
          );
        }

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
