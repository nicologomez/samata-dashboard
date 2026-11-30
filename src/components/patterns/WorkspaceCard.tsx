import Image from "next/image";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import styles from "./WorkspaceCard.module.css";

type Props = {
  name: string;
  subtitle: string;
  logoSrc?: string;
  avatarSrc?: string;
  expanded?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
};

/** Cross-portal workspace identity card Molecule (Figma Nav Card 374:845) reusable across Sidebar rails. */
export function WorkspaceCard({
  name,
  subtitle,
  logoSrc,
  avatarSrc,
  expanded,
  onClick,
  ariaLabel,
  className = "",
}: Props) {
  const content = (
    <>
      {logoSrc ? (
        <span className={styles.logoBox}>
          <Image src={logoSrc} alt={name} width={26} height={26} />
        </span>
      ) : avatarSrc ? (
        <Avatar src={avatarSrc} name={name} size="sm" />
      ) : (
        <InitialsAvatar name={name} size="sm" />
      )}
      <span className={styles.meta}>
        <strong className="type-label-medium-medium">{name}</strong>
        <small className="type-paragraph-small">{subtitle}</small>
      </span>
      <Icon
        name={expanded ? "chevron-up" : "chevron-down"}
        size={20}
        className={styles.chevron}
      />
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel ?? `${name} workspace`}
        aria-expanded={expanded}
        className={`${styles.card} ${styles.interactive} ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`${styles.card} ${styles.interactive} ${className}`}
      role="group"
      aria-label={ariaLabel ?? `${name} workspace`}
    >
      {content}
    </div>
  );
}
