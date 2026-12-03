"use client";

import { useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import styles from "./FileDropzone.module.css";

type Props = {
  accept?: string;
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
  inputAriaLabel?: string;
  icon?: IconName;
  variant?: "default" | "compact";
  disabled?: boolean;
  onFileSelect: (file: File) => void;
  className?: string;
};

/** Universal dashed drag-and-drop file upload zone composing Icon and secondary Button. */
export function FileDropzone({
  accept,
  title = "Choose files or drag & drop it here",
  subtitle,
  buttonLabel = "Browse File",
  inputAriaLabel = "Choose file",
  icon = "file-06",
  variant = "default",
  disabled = false,
  onFileSelect,
  className = "",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const isCompact = variant === "compact";

  function handleFile(file: File | undefined) {
    if (!file || disabled) return;
    onFileSelect(file);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragActive(false);
    if (disabled) return;
    handleFile(event.dataTransfer.files[0]);
  }

  return (
    <div
      className={`${styles.dropzone} ${className}`}
      data-variant={variant}
      data-drag={dragActive && !disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      role={isCompact ? "button" : undefined}
      tabIndex={isCompact && !disabled ? 0 : undefined}
      aria-label={isCompact ? `${title}${subtitle ? ` — ${subtitle}` : ""}` : undefined}
      onClick={isCompact && !disabled ? () => inputRef.current?.click() : undefined}
      onKeyDown={
        isCompact && !disabled
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                inputRef.current?.click();
              }
            }
          : undefined
      }
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        className={styles.hiddenInput}
        aria-label={inputAriaLabel}
        onChange={(event) => handleFile(event.target.files?.[0])}
      />

      <Icon name={icon} size={46} className={styles.uploadIcon} />

      <div className={styles.textStack}>
        <h3 className={isCompact ? "type-label-medium-medium" : "type-heading-h6"}>
          {title}
        </h3>
        {subtitle && (
          <p className={`${styles.meta} type-paragraph-small`}>{subtitle}</p>
        )}
      </div>

      {!isCompact && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {buttonLabel}
        </Button>
      )}
    </div>
  );
}
