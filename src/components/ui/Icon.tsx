import styles from "./Icon.module.css";

export const iconIllustrationNames = [
  "flower-employer",
  "flower-employee",
  "flower-therapist",
  "flower-practice-manager",
] as const;

export type IconIllustrationName = (typeof iconIllustrationNames)[number];
export type IconIllustrationSize = 48 | 64 | 120 | 172;

export const iconNames = [
  "home",
  "analytics",
  "inbox",
  "employees",
  "face-content",
  "integrations",
  "receipt-check",
  "help-circle",
  "settings-04",
  "sparkles",
  "clipboard",
  "bar-chart",
  "grid",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "chevron-up",
  "check",
  "dot",
  "dot-small",
  "gantt-chart",
  "hourglass",
  "minus",
  "plus",
  "sun",
  "three-dot",
  "leaf",
  "slash-octagon",
  "invite",
  "report",
  "search",
  "menu",
  "close",
  "arrow-right",
  "arrow-down-right",
  "arrow-up-right",
  "signal",
  "team",
  "user-02",
  "user-03",
  "users-02",
  "hearts",
  "family",
  "pie",
  "calendar",
  "bookmark",
  "check-circle",
  "lock",
  "doc-fill",
  "download-01",
  "calendar-plus-01",
  "check-verified-01",
  "file-02",
  "file-06",
  "message-dots-square",
  "book-solid",
  "manager",
  "settings-fill",
  "circle-hollow",
  "clock",
  "warning",
  "filter-lines",
  "settings-02",
  "eye",
  "eye-off",
  "edit-02",
  "check-done-01",
  "annotation-info",
  "dots-horizontal",
  "briefcase-01",
  "marker-pin-01",
  "info",
  "loading",
  "moving",
  "trash-03",
  "reverse-right",
  "laptop-01",
  "send-01",
  "infinity-heart",
  "video-recorder",
  "video-on",
  "phone-call-03",
  "call",
  "walking-outline",
  "walking",
  "pause-2",
  "arrow-circle-broken-right",
  "copy-03",
  "refresh-cw-02",
  "bell-ringing-01",
  "book-closed",
  "cube-01",
  "mouse",
  "building-07",
  "briefcase-02",
  "globe-04",
  "flower-8",
  "upload-o1",
  "transform",
] as const;

export type IconName = (typeof iconNames)[number];
export type IconSize =
  | 8
  | 12
  | 14
  | 16
  | 18
  | 20
  | 22
  | 24
  | 28
  | 32
  | 36
  | 40
  | 46
  | 64;

type Props = {
  name: IconName;
  size?: IconSize;
  className?: string;
  label?: string;
};

type IllustrationProps = {
  name: IconIllustrationName;
  size?: IconIllustrationSize;
  className?: string;
  label?: string;
};

/** Full-color flower illustration primitive separated from line/filled mask icons. */
export function IconIllustration({
  name,
  size = 64,
  className = "",
  label,
}: IllustrationProps) {
  return (
    <span
      className={`${styles.illustration} ${className}`}
      data-illustration={name}
      data-size={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}

export function Icon({ name, size = 24, className = "", label }: Props) {
  return (
    <span
      className={`${styles.icon} ${className}`}
      data-icon={name}
      data-size={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
