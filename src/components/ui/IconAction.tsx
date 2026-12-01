import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
} from "react";
import { Icon, type IconName, type IconSize } from "./Icon";
import styles from "./IconAction.module.css";

export type IconActionSize = "sm" | "md" | "lg";
export type IconActionState =
  | "default"
  | "hover"
  | "pressed"
  | "focus"
  | "disabled";

type BaseProps = {
  icon: IconName;
  size?: IconActionSize;
  state?: IconActionState;
  staticState?: boolean;
  decorative?: boolean;
  className?: string;
};

type ButtonVariantProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
    as?: "button";
    href?: undefined;
  };

type AnchorVariantProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
    as?: "a";
    href: string;
  };

type SpanVariantProps = BaseProps &
  Omit<HTMLAttributes<HTMLSpanElement>, keyof BaseProps> & {
    as: "span";
    href?: undefined;
  };

export type IconActionProps =
  | ButtonVariantProps
  | AnchorVariantProps
  | SpanVariantProps;

const iconSizes: Record<IconActionSize, IconSize> = {
  sm: 16,
  md: 20,
  lg: 24,
};

/** Borderless, background-free icon action primitive shifting only foreground ink via interactive/primary ramp. */
export function IconAction({
  icon,
  size = "md",
  state,
  staticState = false,
  decorative = false,
  className = "",
  ...rest
}: IconActionProps) {
  const iconSize = iconSizes[size];
  const isDisabled = state === "disabled";
  const classes = `${styles.action} ${styles[size]} ${
    decorative ? styles.decorative : ""
  } ${className}`;

  if (rest.as === "span") {
    const { as: _as, ...spanProps } = rest;
    void _as;
    return (
      <span
        aria-hidden={decorative ? true : undefined}
        data-size={size}
        data-state={state}
        data-static={staticState ? "true" : undefined}
        className={classes}
        {...spanProps}
      >
        <Icon name={icon} size={iconSize} className={styles.icon} />
      </span>
    );
  }

  if ("href" in rest && rest.href !== undefined) {
    const { as: _as, href, ...anchorProps } = rest;
    void _as;
    return (
      <Link
        href={href}
        data-size={size}
        data-state={state}
        data-static={staticState ? "true" : undefined}
        aria-disabled={isDisabled || undefined}
        tabIndex={isDisabled ? -1 : undefined}
        className={classes}
        {...anchorProps}
      >
        <Icon name={icon} size={iconSize} className={styles.icon} />
      </Link>
    );
  }

  const { as: _as, type = "button", disabled = false, ...buttonProps } = rest;
  void _as;

  return (
    <button
      type={type}
      disabled={disabled || isDisabled}
      data-size={size}
      data-state={state}
      data-static={staticState ? "true" : undefined}
      className={classes}
      {...buttonProps}
    >
      <Icon name={icon} size={iconSize} className={styles.icon} />
    </button>
  );
}
