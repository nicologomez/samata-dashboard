import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName, type IconSize } from "./Icon";
import styles from "./TileButtonVertical.module.css";

export type TileVerticalState =
  | "default"
  | "hover"
  | "focused"
  | "pressed"
  | "disabled";

type BaseProps = {
  title: string;
  subtitle?: string;
  showSubtitle?: boolean;
  icon?: IconName;
  showIcon?: boolean;
  iconSize?: IconSize;
  state?: TileVerticalState;
  disabled?: boolean;
  className?: string;
};

type LinkTileProps = BaseProps & {
  href: string;
  onClick?: () => void;
};

type ActionTileProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "title" | "children"> & {
    href?: undefined;
  };

export type TileButtonVerticalProps = LinkTileProps | ActionTileProps;

/** Clickable vertical tile following Figma Tile Buttons-v2 (node 1580:44562). */
export function TileButtonVertical({
  title,
  subtitle,
  showSubtitle = true,
  icon = "circle-hollow",
  showIcon = true,
  iconSize = 24,
  state,
  disabled = false,
  className = "",
  ...rest
}: TileButtonVerticalProps) {
  const isDisabled = disabled || state === "disabled";
  const hasIcon = Boolean(icon && showIcon);
  const resolvedState: TileVerticalState = isDisabled
    ? "disabled"
    : (state ?? "default");

  const content = (
    <>
      {hasIcon && icon && (
        <Icon name={icon} size={iconSize} className={styles.icon} />
      )}
      <span className={styles.copy}>
        <strong className={`${styles.title} type-label-medium-medium`}>
          {title}
        </strong>
        {showSubtitle && subtitle && (
          <small className={`${styles.subtitle} type-paragraph-xsmall`}>
            {subtitle}
          </small>
        )}
      </span>
    </>
  );

  const classes = `${styles.tile} ${className}`;

  if ("href" in rest && rest.href !== undefined) {
    return (
      <Link
        href={rest.href}
        onClick={isDisabled ? undefined : rest.onClick}
        aria-disabled={isDisabled || undefined}
        data-state={resolvedState}
        className={classes}
      >
        {content}
      </Link>
    );
  }

  const { type = "button", ...buttonProps } = rest;

  return (
    <button
      type={type}
      disabled={isDisabled}
      data-state={resolvedState}
      {...buttonProps}
      className={classes}
    >
      {content}
    </button>
  );
}
