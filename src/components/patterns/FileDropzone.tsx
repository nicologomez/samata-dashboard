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
  disabled = false,
  onFileSelect,
  className = "",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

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
      data-drag={dragActive && !disabled ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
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
        <h3 className="type-heading-h6">{title}</h3>
        {subtitle && (
          <p className={`${styles.meta} type-paragraph-small`}>{subtitle}</p>
        )}
      </div>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        {buttonLabel}
      </Button>
    </div>
  );
}
