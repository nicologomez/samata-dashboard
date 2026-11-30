import { Icon, type IconName, type IconSize } from "./Icon";
import styles from "./StatusBadge.module.css";

export type StatusBadgeVariant =
  | "check"
  | "dash"
  | "cross"
  | "waiting"
  | "warning"
  | "check-dark";

const badgeMeta: Record<
  StatusBadgeVariant,
  { icon: IconName; size: IconSize; defaultLabel: string }
> = {
  check: { icon: "check", size: 12, defaultLabel: "Allowed" },
  dash: { icon: "minus", size: 12, defaultLabel: "Restricted" },
  cross: { icon: "close", size: 12, defaultLabel: "Declined" },
  waiting: { icon: "clock", size: 16, defaultLabel: "Waiting" },
  warning: { icon: "warning", size: 16, defaultLabel: "Warning" },
  "check-dark": { icon: "check", size: 12, defaultLabel: "Verified" },
};

type Props = {
  variant?: StatusBadgeVariant;
  label?: string;
  className?: string;
};

/** 22px circular status indicator following Figma Check/Status Matrix (540:14182). */
export function StatusBadge({
  variant = "check",
  label,
  className = "",
}: Props) {
  const { icon, size, defaultLabel } = badgeMeta[variant];

  return (
    <span
      className={`${styles.badge} ${className}`}
      data-variant={variant}
      role="img"
      aria-label={label ?? defaultLabel}
    >
      <Icon name={icon} size={size} className={styles.icon} />
    </span>
  );
}
