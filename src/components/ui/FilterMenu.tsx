"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "./Button";
import { DropdownMenu, type DropdownOption } from "./DropdownMenu";
import type { IconName } from "./Icon";
import { IconAction } from "./IconAction";
import { RoundedRectangleButton } from "./RoundedRectangleButton";
import styles from "./FilterMenu.module.css";

type Props<T extends string = string> = {
  options: readonly DropdownOption<T>[];
  value: T;
  onSelect: (value: T) => void;
  ariaLabel?: string;
  label?: string;
  mode?: "button" | "icon";
  triggerShape?: "button" | "rounded-rect" | "icon-action";
  variant?: "secondary" | "basic";
  triggerState?: "default" | "transparent";
  leftIcon?: IconName;
  showOptionLeftIcon?: boolean;
  showSearch?: boolean;
  align?: "left" | "right";
  className?: string;
};

/** Unified filter trigger button paired with a dismissible DropdownMenu popover. */
export function FilterMenu<T extends string = string>({
  options,
  value,
  onSelect,
  ariaLabel = "Filter options",
  label = "Filter",
  mode = "button",
  triggerShape = "button",
  variant = "secondary",
  triggerState,
  leftIcon = "filter-lines",
  showOptionLeftIcon = false,
  showSearch = false,
  align,
  className = "",
}: Props<T>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [resolvedAlign, setResolvedAlign] = useState<"left" | "right">(
    align ?? "right",
  );

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function handleToggle() {
    if (!open && !align && rootRef.current) {
      const rect = rootRef.current.getBoundingClientRect();
      setResolvedAlign(rect.right > 240 ? "right" : "left");
    } else if (align) {
      setResolvedAlign(align);
    }
    setOpen((prev) => !prev);
  }

  return (
    <div ref={rootRef} className={`${styles.anchor} ${className}`}>
      {mode === "icon" && triggerShape === "rounded-rect" ? (
        <RoundedRectangleButton
          icon={leftIcon}
          size="md"
          state={triggerState ?? "transparent"}
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          onClick={handleToggle}
        />
      ) : mode === "icon" ? (
        <IconAction
          icon={leftIcon}
          size="md"
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          onClick={handleToggle}
        />
      ) : (
        <Button
          variant={variant}
          state={triggerState}
          mode={mode}
          size="xs"
          showLeftIcon={mode === "button"}
          leftIcon={leftIcon}
          aria-label={ariaLabel}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          onClick={handleToggle}
        >
          {label}
        </Button>
      )}

      {open && (
        <div
          id={listboxId}
          className={styles.popover}
          data-align={resolvedAlign}
        >
          <DropdownMenu
            options={options}
            value={value}
            ariaLabel={ariaLabel}
            showLeftIcon={showOptionLeftIcon}
            showSearch={showSearch}
            onSelect={(next) => {
              onSelect(next);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
