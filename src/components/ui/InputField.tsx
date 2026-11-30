import type {
  InputHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./FormControls.module.css";

export type InputSize = "regular" | "small";
export type InputState =
  | "default"
  | "focused"
  | "typing"
  | "filled"
  | "disabled";

export type CommonFieldProps = {
  id: string;
  label?: string;
  showLabel?: boolean;
  helperText?: string;
  showHelperText?: boolean;
  leftIcon?: IconName;
  showLeftIcon?: boolean;
  rightIcon?: IconName;
  showRightIcon?: boolean;
  onRightIconClick?: () => void;
  rightIconLabel?: string;
  size?: InputSize;
  state?: InputState;
  className?: string;
};

type SingleLineProps = CommonFieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
    multiline?: false;
  };

type MultiLineProps = CommonFieldProps &
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    multiline: true;
  };

export type InputFieldProps = SingleLineProps | MultiLineProps;

/** Canonical inset-labeled Figma Input primitive (node 277:724) supporting sizes, visual states, icons, helper copy, and multiline. */
export function InputField({
  id,
  label,
  showLabel = true,
  helperText,
  showHelperText = true,
  leftIcon,
  showLeftIcon = false,
  rightIcon,
  showRightIcon = false,
  onRightIconClick,
  rightIconLabel = "Input action",
  size = "regular",
  state,
  className = "",
  disabled = false,
  multiline = false,
  ...rest
}: InputFieldProps) {
  const isDisabled = disabled || state === "disabled";
  const valueProp = rest.value ?? rest.defaultValue;
  const hasValue =
    typeof valueProp === "string"
      ? valueProp.length > 0
      : typeof valueProp === "number";
  const resolvedState: InputState = isDisabled
    ? "disabled"
    : (state ?? (hasValue ? "filled" : "default"));

  const textTypeClass =
    size === "small" ? "type-paragraph-small" : "type-paragraph-medium";

  return (
    <div
      className={`${styles.fieldGroup} ${className}`}
      data-size={size}
      data-state={resolvedState}
      data-disabled={isDisabled ? "true" : "false"}
    >
      <label className={styles.insetBox} htmlFor={id}>
        {label && showLabel && (
          <span className={`${styles.insetLabel} type-paragraph-xsmall`}>
            {label}
          </span>
        )}
        <span
          className={`${styles.controlRow} ${
            multiline ? styles.controlRowMultiline : ""
          }`}
        >
          {leftIcon && showLeftIcon && (
            <Icon name={leftIcon} size={20} className={styles.fieldIcon} />
          )}

          {multiline ? (
            <textarea
              id={id}
              disabled={isDisabled}
              className={`${styles.insetInput} ${styles.insetTextarea} ${textTypeClass}`}
              {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              id={id}
              disabled={isDisabled}
              className={`${styles.insetInput} ${textTypeClass}`}
              {...(rest as InputHTMLAttributes<HTMLInputElement>)}
            />
          )}

          {rightIcon &&
            showRightIcon &&
            (onRightIconClick ? (
              <button
                type="button"
                className={styles.iconActionBtn}
                onClick={onRightIconClick}
                aria-label={rightIconLabel}
                disabled={isDisabled}
              >
                <Icon name={rightIcon} size={20} className={styles.fieldIcon} />
              </button>
            ) : (
              <Icon name={rightIcon} size={20} className={styles.fieldIcon} />
            ))}
        </span>
      </label>

      {helperText && showHelperText && (
        <p className={`${styles.helperText} type-paragraph-small`}>
          {helperText}
        </p>
      )}
    </div>
  );
}

/** Backward-compatible alias for InputField. */
export const InsetTextField = InputField;

/** Accessible single-line input backed by canonical Figma Input styles. */
export function TextField({
  label,
  id,
  size = "small",
  ...inputProps
}: Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  id: string;
  label: string;
  size?: InputSize;
  helperText?: string;
}) {
  if (!id) {
    throw new Error("TextField requires a stable id for label association.");
  }

  return <InputField id={id} label={label} size={size} {...inputProps} />;
}
