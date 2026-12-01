"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import { Pill } from "./Pill";
import styles from "./NavButton.module.css";

type NavButtonState = "default" | "hover" | "clicked";

type BaseProps = {
  icon?: IconName;
  showIcon?: boolean;
  label?: string;
  badge?: string | number;
  showPill?: boolean;
  rightIcon?: IconName;
  showArrow?: boolean;
  active?: boolean;
  state?: NavButtonState;
  tone?: "default" | "danger";
  children?: ReactNode;
  className?: string;
};

type LinkNavProps = BaseProps & {
  href: string;
  onNavigate?: () => void;
  onClick?: never;
};

type ActionNavProps = BaseProps & {
  href?: undefined;
  onClick?: () => void;
  onNavigate?: never;
};

export type NavButtonProps = LinkNavProps | ActionNavProps;

/** Navigation button / route link following Figma Nav-Button (305:2091) across Portal & Settings sidebars. */
export function NavButton({
  icon,
  showIcon = true,
  label,
  badge,
  showPill = true,
  rightIcon = "chevron-down",
  showArrow = false,
  active,
  state,
  tone = "default",
  children,
  className = "",
  ...rest
}: NavButtonProps) {
  const pathname = usePathname();
  const isRouteActive =
    "href" in rest && rest.href !== undefined ? pathname === rest.href : false;
  const selected = active ?? (state === "clicked" || isRouteActive);
  const resolvedState: NavButtonState =
    state ?? (selected ? "clicked" : "default");

  const inner = (
    <>
      <span className={styles.leftCluster}>
        {icon && showIcon && (
          <Icon name={icon} size={20} className={styles.icon} />
        )}
        <span className={`${styles.label} type-label-medium-medium`}>
          {children ?? label}
        </span>
      </span>

      {badge !== undefined && showPill && (
        <Pill
          variant="display"
          tone="transparent"
          showLeftIcon
          showRightIcon={false}
          className={styles.badgePill}
        >
          {badge}
        </Pill>
      )}

      {showArrow && (
        <Icon name={rightIcon} size={20} className={styles.arrowIcon} />
      )}
    </>
  );

  const classes = `${styles.link} ${selected ? styles.active : ""} ${className}`;

  if ("href" in rest && rest.href !== undefined) {
    return (
      <Link
        href={rest.href}
        onClick={rest.onNavigate}
        aria-current={selected ? "page" : undefined}
        data-state={resolvedState}
        data-tone={tone}
        className={classes}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={rest.onClick}
      aria-current={selected ? "true" : undefined}
      data-state={resolvedState}
      data-tone={tone}
      className={classes}
    >
      {inner}
    </button>
  );
}
