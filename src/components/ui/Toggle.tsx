"use client";

import { useState } from "react";
import styles from "./Toggle.module.css";

type ToggleSize = "sm" | "md";

type Props = {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: ToggleSize;
  disabled?: boolean;
  label?: string;
  id?: string;
  className?: string;
};

/** Universal pill Toggle switch primitive following Figma (524:3369): md (40x20) & sm (36x18). */
export function Toggle({
  checked,
  defaultChecked = false,
  onCheckedChange,
  size = "md",
  disabled = false,
  label = "Toggle setting",
  id,
  className = "",
}: Props) {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internalChecked;

  function handleClick() {
    if (disabled) return;
    const next = !isChecked;
    if (!isControlled) {
      setInternalChecked(next);
    }
    onCheckedChange?.(next);
  }

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-label={label}
      disabled={disabled}
      onClick={handleClick}
      data-size={size}
      data-checked={isChecked ? "true" : "false"}
      className={`${styles.toggle} ${className}`}
    >
      <span className={styles.thumb} aria-hidden="true" />
    </button>
  );
}
