import styles from "./FileIcons.module.css";

export const FILE_ICON_TYPES = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "csv",
  "xls",
  "docx",
  "pptx",
  "zip",
  "xlsx",
] as const;

export type FileIconType = (typeof FILE_ICON_TYPES)[number];
export type FileIconSize = "sm" | "md" | "lg";

const EXTENSION_MAP: Record<string, FileIconType> = {
  pdf: "pdf",
  jpg: "jpg",
  jpeg: "jpeg",
  png: "png",
  csv: "csv",
  xls: "xls",
  xlsx: "xlsx",
  xlsm: "xlsx",
  docx: "docx",
  doc: "docx",
  pptx: "pptx",
  ppt: "pptx",
  zip: "zip",
};

/** Maps a filename or extension to a canonical FileIcons badge type. */
export function resolveFileIconType(filename: string): FileIconType {
  const ext = filename.trim().split(".").pop()?.toLowerCase() ?? "";
  return EXTENSION_MAP[ext] ?? "csv";
}

type Props = {
  type: FileIconType;
  size?: FileIconSize;
  className?: string;
};

/** Figma File Type badge atom (node 1639:17085) supporting 10 file formats in sm (36px), md (40px), and lg (50px). */
export function FileIcons({ type, size = "sm", className = "" }: Props) {
  return (
    <span
      className={`${styles.badge} ${styles[size]} ${className}`}
      data-file-type={type}
      aria-label={`${type.toUpperCase()} file`}
    >
      <span className={styles.label}>{type.toUpperCase()}</span>
    </span>
  );
}
