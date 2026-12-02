import type { ReactNode } from "react";
import { Icon } from "./Icon";
import styles from "./InfoNote.module.css";

type Props = {
  children: ReactNode;
  className?: string;
};

/** Aligned (i) informational helper note primitive supporting single-line and multi-line copy. */
export function InfoNote({ children, className = "" }: Props) {
  return (
    <div className={`${styles.infoNote} ${className}`}>
      <span className={styles.iconWrap} aria-hidden="true">
        <Icon name="info" size={16} />
      </span>
      <p className={`${styles.text} type-paragraph-xsmall`}>{children}</p>
    </div>
  );
}
