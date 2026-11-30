import type { InputHTMLAttributes } from "react";
import styles from "./Radio.module.css";

type RadioSize = "sm" | "md";
type RadioState = "default" | "hover" | "focused" | "disabled";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  size?: RadioSize;
  state?: RadioState;
  label: string;
  showLabel?: boolean;
};

/** Figma Radio primitive (node 282:1145) supporting sm (16px) & md (20px) and full visual state matrix. */
export function Radio({
  size = "sm",
  state = "default",
  checked,
  defaultChecked,
  disabled = false,
  label,
  showLabel = false,
  className = "",
  ...rest
}: Props) {
  const isDisabled = disabled || state === "disabled";

  return (
    <label
      className={`${styles.wrapper} ${className}`}
      data-disabled={isDisabled ? "true" : "false"}
    >
      <span
        className={`${styles.root} ${styles[size]}`}
        data-checked={checked ? "true" : undefined}
        data-state={state}
        data-disabled={isDisabled ? "true" : "false"}
      >
        <input
          type="radio"
          className={styles.input}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={isDisabled}
          aria-label={showLabel ? undefined : label}
          {...rest}
        />
        <span className={styles.circle} aria-hidden="true">
          <span className={styles.dot} />
        </span>
      </span>
      {showLabel && (
        <span className={`${styles.labelText} type-paragraph-small`}>
          {label}
        </span>
      )}
    </label>
  );
}
