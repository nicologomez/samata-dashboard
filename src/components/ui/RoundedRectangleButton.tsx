import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
} from "react";
import { Icon, type IconName, type IconSize } from "./Icon";
import styles from "./RoundedRectangleButton.module.css";

export type RoundedRectangleButtonSize = "sm" | "md";
export type RoundedRectangleButtonState =
  | "default"
  | "hover"
  | "pressed"
  | "transparent";

type BaseProps = {
  icon?: IconName;
  size?: RoundedRectangleButtonSize;
  state?: RoundedRectangleButtonState;
  staticState?: boolean;
  className?: string;
};

type ButtonModeProps = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> & {
    as?: "button";
    href?: undefined;
    "aria-label": string;
  };

type LinkModeProps = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> & {
    as?: "a";
    href: string;
    "aria-label": string;
  };

type DecorativeModeProps = BaseProps &
  Omit<HTMLAttributes<HTMLSpanElement>, keyof BaseProps> & {
    as: "span";
    href?: undefined;
  };

type Props = ButtonModeProps | LinkModeProps | DecorativeModeProps;

const iconSizes: Record<RoundedRectangleButtonSize, IconSize> = {
  sm: 18,
  md: 22,
};

/** Figma Rounded-Rectangle-Button primitive (711:5599) for standalone chrome, menu, and close icon actions. */
export function RoundedRectangleButton({
  icon = "close",
  size = "md",
  state = "default",
  staticState = false,
  className = "",
  ...rest
}: Props) {
  const iconSize = iconSizes[size];
  const composedClass = `${styles.button} ${styles[size]} ${
    rest.as === "span" ? styles.decorative : ""
  } ${className}`;

  if (rest.as === "span") {
    const { as: _as, ...spanProps } = rest;
    void _as;
    return (
      <span
        aria-hidden="true"
        data-size={size}
        data-state={state}
        data-static={staticState ? "true" : undefined}
        className={composedClass}
        {...spanProps}
      >
        <Icon name={icon} size={iconSize} />
      </span>
    );
  }

  if ("href" in rest && rest.href) {
    const { as: _as, href, ...anchorProps } = rest;
    void _as;
    return (
      <Link
        href={href}
        data-size={size}
        data-state={state}
        data-static={staticState ? "true" : undefined}
        className={composedClass}
        {...anchorProps}
      >
        <Icon name={icon} size={iconSize} />
      </Link>
    );
  }

  const { as: _as, type = "button", ...buttonProps } = rest as ButtonModeProps;
  void _as;
  return (
    <button
      type={type}
      data-size={size}
      data-state={state}
      data-static={staticState ? "true" : undefined}
      className={composedClass}
      {...buttonProps}
    >
      <Icon name={icon} size={iconSize} />
    </button>
  );
}
