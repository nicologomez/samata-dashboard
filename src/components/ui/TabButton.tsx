import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./TabButton.module.css";

export type TabButtonSize = "regular" | "sm";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> & {
  size?: TabButtonSize;
  active?: boolean;
  label?: string;
  children?: ReactNode;
};

/** Figma Tab Button primitive (1477:36521) supporting Default/Clicked states in Regular (14px) and sm (12px) sizes. */
export function TabButton({
  size = "regular",
  active = false,
  label,
  children,
  className = "",
  role = "tab",
  ...rest
}: Props) {
  const typographyClass =
    size === "sm" ? "type-label-medium-small" : "type-label-medium-medium";

  return (
    <button
      {...rest}
      type="button"
      role={role}
      aria-selected={role === "tab" ? active : undefined}
      data-size={size}
      data-active={active ? "true" : undefined}
      className={`${styles.tabButton} ${typographyClass} ${className}`}
    >
      {children ?? label}
    </button>
  );
}
