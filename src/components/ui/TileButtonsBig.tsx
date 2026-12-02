import Image from "next/image";
import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import {
  Icon,
  IconIllustration,
  type IconIllustrationName,
  type IconName,
  type IconSize,
} from "./Icon";
import styles from "./TileButtonsBig.module.css";

export type TileBigState =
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
  iconSize?: IconSize;
  illustration?: IconIllustrationName;
  artworkSrc?: string;
  artworkAlt?: string;
  mediaSlot?: ReactNode;
  showIcon?: boolean;
  selected?: boolean;
  state?: TileBigState;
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

export type TileButtonsBigProps = LinkTileProps | ActionTileProps;

/** Large 64px-illustrated vertical selection tile following Figma TileButtonsBig (node 1834:137100). */
export function TileButtonsBig({
  title,
  subtitle,
  showSubtitle = true,
  icon = "circle-hollow",
  iconSize = 64,
  illustration,
  artworkSrc,
  artworkAlt = "",
  mediaSlot,
  showIcon = true,
  selected = false,
  state,
  disabled = false,
  className = "",
  ...rest
}: TileButtonsBigProps) {
  const isDisabled = disabled || state === "disabled";
  const resolvedState: TileBigState = isDisabled
    ? "disabled"
    : (state ?? (selected ? "pressed" : "default"));

  const hasMedia =
    showIcon && Boolean(mediaSlot || illustration || artworkSrc || icon);

  const content = (
    <>
      {hasMedia && (
        <span className={styles.media}>
          {mediaSlot ? (
            mediaSlot
          ) : illustration ? (
            <IconIllustration name={illustration} size={64} />
          ) : artworkSrc ? (
            <Image
              src={artworkSrc}
              alt={artworkAlt}
              width={64}
              height={64}
              className={styles.artwork}
            />
          ) : (
            <Icon name={icon} size={iconSize} />
          )}
        </span>
      )}
      <span className={styles.copy}>
        <strong className={`${styles.title} type-heading-h6`}>{title}</strong>
        {showSubtitle && subtitle && (
          <span className={`${styles.subtitle} type-paragraph-medium`}>
            {subtitle}
          </span>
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
      aria-pressed={buttonProps["aria-pressed"] ?? (selected || undefined)}
      data-state={resolvedState}
      {...buttonProps}
      className={classes}
    >
      {content}
    </button>
  );
}
