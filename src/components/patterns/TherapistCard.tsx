import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { ModalityPill, type SessionModality } from "@/components/ui/ModalityPill";
import { Pill } from "@/components/ui/Pill";
import styles from "./TherapistCard.module.css";

export type TherapistCardProps = {
  name: string;
  subtitle: string;
  avatarSrc?: string;
  nextAvailable: string;
  tags?: readonly string[];
  modalities?: readonly SessionModality[];
  viewLabel?: string;
  bookLabel?: string;
  onView?: () => void;
  onBook?: () => void;
  className?: string;
};

/** Domain-blind therapist summary molecule pairing identity, availability, focus tags, ModalityPills, and View/Book CTAs (Figma 2443:17551). */
export function TherapistCard({
  name,
  subtitle,
  avatarSrc,
  nextAvailable,
  tags = [],
  modalities = [],
  viewLabel = "View",
  bookLabel = "Book Session",
  onView,
  onBook,
  className = "",
}: TherapistCardProps) {
  return (
    <article className={`${styles.card} ${className}`}>
      <div className={styles.header}>
        <div className={styles.identity}>
          {avatarSrc ? (
            <Avatar src={avatarSrc} name={name} size="md" />
          ) : (
            <InitialsAvatar name={name} size="md" />
          )}
          <div className={styles.identityCopy}>
            <strong className={`${styles.name} type-label-medium-medium`}>
              {name}
            </strong>
            <span className={`${styles.subtitle} type-paragraph-xsmall`}>
              {subtitle}
            </span>
          </div>
        </div>

        <div className={styles.actions}>
          <Button
            type="button"
            variant="secondary"
            size="xs"
            onClick={onView}
          >
            {viewLabel}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="xs"
            onClick={onBook}
          >
            {bookLabel}
          </Button>
        </div>
      </div>

      <hr className={styles.divider} />

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span className={`${styles.availability} type-paragraph-xsmall`}>
            <Icon name="clock" size={14} />
            <span>Next: {nextAvailable}</span>
          </span>

          {tags.length > 0 && (
            <div className={styles.tags}>
              {tags.map((tag) => (
                <Pill key={tag} variant="outline">
                  {tag}
                </Pill>
              ))}
            </div>
          )}
        </div>

        {modalities.length > 0 && (
          <div className={styles.modalities}>
            {modalities.map((modality) => (
              <ModalityPill key={modality} modality={modality} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
