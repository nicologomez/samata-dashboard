import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName, type IconSize } from "./Icon";
import styles from "./TileButton.module.css";

type TileState = "default" | "hover" | "focused" | "pressed" | "disabled";

type BaseProps = {
  title: string;
  description?: string;
  showSubtitle?: boolean;
  icon?: IconName;
  showIcon?: boolean;
  iconSize?: IconSize;
  state?: TileState;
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

export type TileButtonProps = LinkTileProps | ActionTileProps;

/** Clickable horizontal tile following Figma Tile Horizontal (2449:165665). */
export function TileButton({
  title,
  description,
  showSubtitle = true,
  icon,
  showIcon = true,
  iconSize = 36,
  state,
  disabled = false,
  className = "",
  ...rest
}: TileButtonProps) {
  const isDisabled = disabled || state === "disabled";
  const hasLeadingIcon = Boolean(icon && showIcon);
  const resolvedState: TileState = isDisabled ? "disabled" : (state ?? "default");

  const content = (
    <>
      {hasLeadingIcon && icon && (
        <span aria-hidden="true" className={styles.iconTile}>
          <Icon name={icon} size={iconSize} className={styles.icon} />
        </span>
      )}
      <span className={styles.copy}>
        <strong className={`${styles.title} type-label-medium-medium`}>
          {title}
        </strong>
        {showSubtitle && description && (
          <small className={`${styles.subtitle} type-paragraph-xsmall`}>
            {description}
          </small>
        )}
      </span>
    </>
  );

  const classes = `${styles.tile} ${hasLeadingIcon ? "" : styles.noIcon} ${className}`;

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
