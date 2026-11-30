import styles from "./Avatar.module.css";

export type AvatarTokenSize =
  | "3xs"
  | "xxs"
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl"
  | "2xl"
  | "3xl"
  | "4xl";

export type AvatarNumericSize =
  | 16
  | 20
  | 24
  | 32
  | 40
  | 48
  | 56
  | 64
  | 80
  | 96;

const numericToToken: Record<AvatarNumericSize, AvatarTokenSize> = {
  16: "3xs",
  20: "xxs",
  24: "xs",
  32: "sm",
  40: "md",
  48: "lg",
  56: "xl",
  64: "2xl",
  80: "3xl",
  96: "4xl",
};

const tokenToPx: Record<AvatarTokenSize, number> = {
  "3xs": 16,
  xxs: 20,
  xs: 24,
  sm: 32,
  md: 40,
  lg: 48,
  xl: 56,
  "2xl": 64,
  "3xl": 80,
  "4xl": 96,
};

type Props = {
  src: string;
  name: string;
  size?: AvatarTokenSize | AvatarNumericSize;
  background?: string;
  className?: string;
};

/** Circular image-only Avatar atom following Figma Avatar (322:1394). For initials/icons use InitialsAvatar. */
export function Avatar({
  src,
  name,
  size = "md",
  background,
  className = "",
}: Props) {
  const token = typeof size === "number" ? numericToToken[size] : size;
  const px = tokenToPx[token];

  return (
    <span
      className={`${styles.avatar} ${className}`}
      data-size={token}
      style={background ? { background } : undefined}
      title={name}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        width={px}
        height={px}
        className={styles.photo}
      />
    </span>
  );
}
