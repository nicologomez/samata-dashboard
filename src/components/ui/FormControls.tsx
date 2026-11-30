import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import { Icon } from "./Icon";
import styles from "./FormControls.module.css";

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string };

/** Labeled single-line text input primitive for modal and settings forms. */
export function TextField({ label, id, ...inputProps }: InputProps) {
  if (!id) {
    throw new Error("TextField requires a stable id for label association.");
  }

  return (
    <label className={`${styles.stack} type-label-medium-small`} htmlFor={id}>
      {label}
      <input id={id} className="type-paragraph-small" {...inputProps} />
    </label>
  );
}

type InsetInputProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  helperText?: string;
};

/** Figma inset-label text input box with optional helper copy underneath. */
export function InsetTextField({
  id,
  label,
  helperText,
  className = "",
  ...inputProps
}: InsetInputProps) {
  return (
    <div className={`${styles.fieldGroup} ${className}`}>
      <label className={styles.insetBox} htmlFor={id}>
        <span className={`${styles.insetLabel} type-paragraph-xsmall`}>
          {label}
        </span>
        <input
          id={id}
          className={`${styles.insetInput} type-paragraph-medium`}
          {...inputProps}
        />
      </label>
      {helperText && (
        <p className={`${styles.helperText} type-paragraph-small`}>
          {helperText}
        </p>
      )}
    </div>
  );
}

type InsetSelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "children"
> & {
  id: string;
  label?: string;
  ariaLabel?: string;
  options: readonly string[];
  helperText?: string;
};

/** Figma boxed select input supporting inset label or compact single-row trigger. */
export function InsetSelectField({
  id,
  label,
  ariaLabel,
  options,
  helperText,
  className = "",
  ...selectProps
}: InsetSelectProps) {
  return (
    <div className={`${styles.fieldGroup} ${className}`}>
      <label className={styles.insetBox} htmlFor={id}>
        {label && (
          <span className={`${styles.insetLabel} type-paragraph-xsmall`}>
            {label}
          </span>
        )}
        <span className={styles.selectRow}>
          <select
            id={id}
            aria-label={ariaLabel ?? label}
            className={`${styles.insetSelect} type-paragraph-medium`}
            {...selectProps}
          >
            {options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" size={20} className={styles.selectChevron} />
        </span>
      </label>
      {helperText && (
        <p className={`${styles.helperText} type-paragraph-small`}>
          {helperText}
        </p>
      )}
    </div>
  );
}
