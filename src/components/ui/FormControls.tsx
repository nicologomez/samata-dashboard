"use client";

import {
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import type { SelectOption } from "@/types/common";
import { DropdownMenu, type DropdownOption } from "./DropdownMenu";
import { Icon, type IconName } from "./Icon";
import styles from "./FormControls.module.css";

export type InputSize = "regular" | "small";
export type InputState =
  | "default"
  | "focused"
  | "typing"
  | "filled"
  | "disabled";

type CommonFieldProps = {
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

export type SelectFieldProps = CommonFieldProps & {
  ariaLabel?: string;
  value: string;
  options: readonly (string | SelectOption<string> | DropdownOption<string>)[];
  onChange?: (event: { target: { value: string } }) => void;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  searchable?: boolean;
  showOptionLeftIcon?: boolean;
  optionLeftIcon?: IconName;
  showOptionRightIcon?: boolean;
  optionRightIcon?: IconName;
};

/** Canonical Figma boxed dropdown select reusing the exact Inputs box (277:724) and DropdownMenu list (1358:28407). */
export function SelectField({
  id,
  label,
  showLabel = true,
  ariaLabel,
  value,
  options,
  onChange,
  onValueChange,
  helperText,
  showHelperText = true,
  leftIcon,
  showLeftIcon = false,
  showRightIcon = true,
  size = "regular",
  state,
  disabled = false,
  searchable = false,
  showOptionLeftIcon = false,
  optionLeftIcon,
  showOptionRightIcon = false,
  optionRightIcon,
  className = "",
}: SelectFieldProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const isDisabled = disabled || state === "disabled";
  const isOpen = open && !isDisabled;
  const resolvedState: InputState = isDisabled
    ? "disabled"
    : isOpen
      ? "focused"
      : (state ?? "filled");

  const textTypeClass =
    size === "small" ? "type-paragraph-small" : "type-paragraph-medium";

  const activeOption = options.find((opt) =>
    typeof opt === "string" ? opt === value : opt.value === value,
  );
  const activeLabel =
    typeof activeOption === "string"
      ? activeOption
      : (activeOption?.label ?? value);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleSelect(nextValue: string) {
    setOpen(false);
    onValueChange?.(nextValue);
    onChange?.({ target: { value: nextValue } });
  }

  return (
    <div
      ref={rootRef}
      className={`${styles.fieldGroup} ${className}`}
      data-size={size}
      data-state={resolvedState}
      data-open={isOpen ? "true" : "false"}
      data-disabled={isDisabled ? "true" : "false"}
    >
      <div className={styles.selectAnchor}>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-controls={`${id}-listbox`}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-label={ariaLabel ?? label}
          disabled={isDisabled}
          className={`${styles.insetBox} ${styles.selectButton}`}
          onClick={() => !isDisabled && setOpen((prev) => !prev)}
        >
          {label && showLabel && (
            <span className={`${styles.insetLabel} type-paragraph-xsmall`}>
              {label}
            </span>
          )}
          <span className={styles.selectRow}>
            {leftIcon && showLeftIcon && (
              <Icon name={leftIcon} size={20} className={styles.fieldIcon} />
            )}
            <span className={`${styles.insetSelect} ${textTypeClass}`}>
              {activeLabel}
            </span>
            {showRightIcon && (
              <Icon
                name={isOpen ? "chevron-up" : "chevron-down"}
                size={20}
                className={styles.selectChevron}
              />
            )}
          </span>
        </button>

        {isOpen && (
          <div id={`${id}-listbox`} className={styles.menuPopover}>
            <DropdownMenu
              ariaLabel={ariaLabel ?? label ?? "Options"}
              options={options}
              value={value}
              onSelect={handleSelect}
              showSearch={searchable}
              showLeftIcon={showOptionLeftIcon}
              leftIcon={optionLeftIcon}
              showRightIcon={showOptionRightIcon}
              rightIcon={optionRightIcon}
            />
          </div>
        )}
      </div>

      {helperText && showHelperText && (
        <p className={`${styles.helperText} type-paragraph-small`}>
          {helperText}
        </p>
      )}
    </div>
  );
}

/** Backward-compatible alias for SelectField. */
export const InsetSelectField = SelectField;
