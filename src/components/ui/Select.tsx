"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { SelectOption } from "@/types/common";
import { DropdownMenu } from "./DropdownMenu";
import { Icon, type IconName } from "./Icon";
import styles from "./Select.module.css";

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  variant?: "inline" | "pill";
  leftIcon?: IconName;
  searchable?: boolean;
  showOptionLeftIcon?: boolean;
  optionLeftIcon?: IconName;
  showOptionRightIcon?: boolean;
  optionRightIcon?: IconName;
  align?: "left" | "right";
  className?: string;
};

/** Custom dropdown select supporting inline and pill triggers backed by Figma DropdownMenu (1358:28407). */
export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = "inline",
  leftIcon,
  searchable = false,
  showOptionLeftIcon = false,
  optionLeftIcon,
  showOptionRightIcon = false,
  optionRightIcon,
  align,
  className = "",
}: Props<T>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [resolvedAlign, setResolvedAlign] = useState<"left" | "right">(
    align ?? "left",
  );

  const activeLabel =
    options.find((option) => option.value === value)?.label ?? value;

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleToggle() {
    if (!open && !align && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      setResolvedAlign(rect.left + 210 > window.innerWidth ? "right" : "left");
    } else if (align) {
      setResolvedAlign(align);
    }
    setOpen((prev) => !prev);
  }

  return (
    <div
      ref={rootRef}
      className={`${styles.field} ${styles[`variant-${variant}`]} ${className}`}
      data-open={open ? "true" : "false"}
    >
      <button
        type="button"
        role="combobox"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        className={`${styles.trigger} type-label-medium-small`}
        onClick={handleToggle}
      >
        {leftIcon && (
          <Icon name={leftIcon} size={16} className={styles.leftIcon} />
        )}
        <span className={styles.activeText}>{activeLabel}</span>
        <Icon
          name={open ? "chevron-up" : "chevron-down"}
          size={16}
          className={styles.chevron}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          className={styles.menuPopover}
          data-align={resolvedAlign}
        >
          <DropdownMenu
            ariaLabel={label}
            options={options}
            value={value}
            onSelect={(nextValue) => {
              setOpen(false);
              onChange(nextValue);
            }}
            showSearch={searchable}
            showLeftIcon={showOptionLeftIcon}
            leftIcon={optionLeftIcon}
            showRightIcon={showOptionRightIcon}
            rightIcon={optionRightIcon}
          />
        </div>
      )}
    </div>
  );
}
