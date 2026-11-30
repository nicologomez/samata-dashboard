import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import {
  ProgressBar,
  type ProgressBarVariant,
} from "@/components/ui/ProgressBar";
import styles from "./QuotaCard.module.css";

type Props = {
  title: string;
  value: string | number;
  progress: number;
  max?: number;
  progressLabel: string;
  progressVariant?: ProgressBarVariant;
  steps?: number;
  caption: string;
  href: string;
  ctaLabel?: string;
  className?: string;
};

/** Portal-agnostic sidebar usage/earnings quota card matching Figma 374:865. */
export function QuotaCard({
  title,
  value,
  progress,
  max = 100,
  progressLabel,
  progressVariant = "circles",
  steps,
  caption,
  href,
  ctaLabel = "View Details",
  className = "",
}: Props) {
  return (
    <section
      className={`${styles.card} ${className}`}
      aria-label={title}
    >
      <div className={styles.header}>
        <span className={`${styles.title} type-paragraph-small`}>{title}</span>
        <strong className={`${styles.value} type-heading-alt-medium-h3`}>
          {value}
        </strong>
      </div>

      <div className={styles.body}>
        <div className={styles.progressGroup}>
          <ProgressBar
            variant={progressVariant}
            steps={steps}
            label={progressLabel}
            value={progress}
            max={max}
          />
          <small className={`${styles.caption} type-label-medium-medium`}>
            {caption}
          </small>
        </div>

        <Link className={`${styles.link} type-label-medium-small`} href={href}>
          <span>{ctaLabel}</span>
          <Icon name="arrow-right" size={16} />
        </Link>
      </div>
    </section>
  );
}
