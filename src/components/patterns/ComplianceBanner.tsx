import Image from "next/image";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import styles from "./ComplianceBanner.module.css";

export const DEFAULT_COMPLIANCE_TITLE = "HIPAA Compliance Notice";
export const DEFAULT_COMPLIANCE_DESCRIPTION =
  "Clinical notes, session content, and therapist communications are never visible in employer views. This dashboard shows aggregated, non-clinical usage data only.";

type Props = {
  title?: string;
  description?: string;
  icon?: IconName;
  ctaLabel?: string;
  href?: string;
  onCtaClick?: () => void;
  artworkSrc?: string | null;
  className?: string;
};

/** Reusable HIPAA & privacy notice banner molecule with ActionBanner-aligned Learn More link. */
export function ComplianceBanner({
  title = DEFAULT_COMPLIANCE_TITLE,
  description = DEFAULT_COMPLIANCE_DESCRIPTION,
  icon = "lock",
  ctaLabel = "Learn More",
  href = "/privacy-safeguards",
  onCtaClick,
  artworkSrc = "/images/hipaa-clover.svg",
  className = "",
}: Props) {
  return (
    <section className={`${styles.banner} ${className}`} aria-label={title}>
      <div className={styles.copy}>
        <div className={styles.heading}>
          <Icon name={icon} size={14} className={styles.icon} />
          <h4 className={`${styles.title} type-label-medium-medium`}>{title}</h4>
        </div>
        <p className={`${styles.description} type-label-medium-small`}>
          {description}
        </p>
        {ctaLabel &&
          (href ? (
            <Link
              href={href}
              onClick={onCtaClick}
              className={`${styles.cta} type-label-medium-small`}
            >
              <span>{ctaLabel}</span>
              <Icon name="arrow-right" size={16} />
            </Link>
          ) : (
            onCtaClick && (
              <button
                type="button"
                onClick={onCtaClick}
                className={`${styles.cta} type-label-medium-small`}
              >
                <span>{ctaLabel}</span>
                <Icon name="arrow-right" size={16} />
              </button>
            )
          ))}
      </div>

      {artworkSrc && (
        <Image
          src={artworkSrc}
          alt=""
          aria-hidden="true"
          width={153}
          height={110}
          className={styles.art}
        />
      )}
    </section>
  );
}
