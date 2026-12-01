"use client";

import {
  FileIcons,
  resolveFileIconType,
  type FileIconType,
} from "@/components/ui/FileIcons";
import { Icon } from "@/components/ui/Icon";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import styles from "./ProgressUpload.module.css";

export type ProgressUploadStatus = "uploading" | "completed";

type Props = {
  fileName: string;
  fileType?: FileIconType;
  status: ProgressUploadStatus;
  uploadedBytes?: number;
  totalBytes?: number;
  onRemove?: () => void;
  removeLabel?: string;
  className?: string;
};

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
  }
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
}

/** Figma ProgressUpload molecule (nodes 646:3808 Uploading & 646:7583 Completed) composing FileIcons, Icon, and RoundedRectangleButton. */
export function ProgressUpload({
  fileName,
  fileType,
  status,
  uploadedBytes = 0,
  totalBytes = 0,
  onRemove,
  removeLabel = `Remove ${fileName}`,
  className = "",
}: Props) {
  const resolvedType = fileType ?? resolveFileIconType(fileName);
  const clampedUploaded = Math.min(uploadedBytes, totalBytes || uploadedBytes);

  return (
    <div
      className={`${styles.card} ${className}`}
      data-status={status}
      role="status"
      aria-live="polite"
    >
      <FileIcons type={resolvedType} size="lg" />

      <div className={styles.meta}>
        <p className={`${styles.fileName} type-label-medium-large`}>{fileName}</p>
        <div className={styles.statusRow}>
          {status === "uploading" ? (
            <>
              <Icon name="loading" size={24} className={styles.loadingIcon} />
              <p className={`${styles.statusText} type-paragraph-medium`}>
                {formatFileSize(clampedUploaded)} of {formatFileSize(totalBytes)} &bull; Uploading...
              </p>
            </>
          ) : (
            <>
              <Icon
                name="check-circle"
                size={24}
                className={styles.completeIcon}
              />
              <p className={`${styles.statusText} type-paragraph-medium`}>
                Completed
              </p>
            </>
          )}
        </div>
      </div>

      {onRemove && (
        <RoundedRectangleButton
          icon="close"
          size="md"
          state="transparent"
          aria-label={removeLabel}
          onClick={onRemove}
        />
      )}
    </div>
  );
}
