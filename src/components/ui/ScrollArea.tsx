import type { ComponentPropsWithRef } from "react";
import styles from "./ScrollArea.module.css";

type ScrollBarProps = {
  orientation?: "vertical" | "horizontal";
  className?: string;
};

/** 5px Figma Scroll-Bar thumb/track primitive (node 1688:28257). */
export function ScrollBar({
  orientation = "vertical",
  className = "",
}: ScrollBarProps) {
  return (
    <span
      className={`${styles.bar} ${className}`}
      data-orientation={orientation}
      aria-hidden="true"
    >
      <span className={styles.thumb} />
    </span>
  );
}

type ScrollAreaProps = ComponentPropsWithRef<"div"> & {
  orientation?: "vertical" | "horizontal" | "both";
  maxHeight?: number | string;
};

/** Styled scroll region applying Samata 5px pill scrollbars across browsers. */
export function ScrollArea({
  orientation = "vertical",
  maxHeight,
  style,
  className = "",
  children,
  ref,
  ...rest
}: ScrollAreaProps) {
  return (
    <div
      ref={ref}
      className={`${styles.area} ${className}`}
      data-orientation={orientation}
      style={{
        ...(maxHeight !== undefined ? { maxHeight } : {}),
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
