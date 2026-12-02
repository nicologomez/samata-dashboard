"use client";

import { useEffect, useRef, useState } from "react";
import type { SelectOption } from "@/types/common";
import { DropdownMenu, type DropdownOption } from "./DropdownMenu";
import { Icon, type IconName } from "./Icon";
import {
  InputField,
  InsetTextField,
  TextField,
  type CommonFieldProps,
  type InputFieldProps,
  type InputSize,
  type InputState,
} from "./InputField";
import styles from "./FormControls.module.css";

export {
  InputField,
  InsetTextField,
  TextField,
  type InputFieldProps,
  type InputSize,
  type InputState,
};

export type SelectFieldProps = CommonFieldProps & {
  ariaLabel?: string;
  value: string;
  options: readonly (string | SelectOption<string> | DropdownOption<string>)[];
  onChange?: (event: { target: { value: string } }) => void;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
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
  searchPlaceholder = "Search options",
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
              showSearchLeftIcon={searchable}
              searchPlaceholder={searchPlaceholder}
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
