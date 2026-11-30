import { Icon, type IconName, type IconSize } from "./Icon";
import styles from "./InitialsAvatar.module.css";

export type InitialsAvatarSize = "xxs" | "xs" | "sm" | "md" | "lg" | "xl";

const iconSizes: Record<InitialsAvatarSize, IconSize> = {
  xxs: 16,
  xs: 16,
  sm: 18,
  md: 24,
  lg: 28,
  xl: 32,
};

const typographyBySize: Record<InitialsAvatarSize, string> = {
  xxs: "type-label-medium-xsmall",
  xs: "type-label-medium-xsmall",
  sm: "type-label-medium-medium",
  md: "type-label-medium-large",
  lg: "type-heading-h5",
  xl: "type-heading-h4",
};

type Props = {
  name?: string;
  initials?: string;
  size?: InitialsAvatarSize;
  icon?: IconName;
  showInitials?: boolean;
  showIcon?: boolean;
  tone?: "blue" | "orange" | "soft" | "subtle";
  className?: string;
};

function deriveInitials(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

/** Initials and/or icon circular avatar primitive following Figma Initials Avatar (663:8382). */
export function InitialsAvatar({
  name,
  initials,
  size = "md",
  icon = "circle-hollow",
  showInitials = true,
  showIcon = false,
  tone = "blue",
  className = "",
}: Props) {
  const resolvedText = initials ?? (name ? deriveInitials(name) : "AB");
  const accessibleLabel = name ?? resolvedText;

  return (
    <span
      className={`${styles.avatar} ${className}`}
      data-size={size}
      data-tone={tone}
      role="img"
      aria-label={accessibleLabel}
      title={accessibleLabel}
    >
      {showInitials && (
        <span className={`${styles.initials} ${typographyBySize[size]}`}>
          {resolvedText}
        </span>
      )}
      {showIcon && (
        <Icon name={icon} size={iconSizes[size]} className={styles.icon} />
      )}
    </span>
  );
}
