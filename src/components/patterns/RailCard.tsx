import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/ui/Icon";
import styles from "./RailCard.module.css";

export type RailCardVariant = "actions" | "overview" | "status";
export type RailCardTone = "success" | "warning" | "error";

export type RailCardRow = {
  readonly id?: string;
  readonly label: string;
  readonly value: string;
  readonly dotTone?: RailCardTone;
};

export type RailCardAction = {
  readonly id: string;
  readonly label: string;
  readonly variant?: "primary" | "secondary";
  readonly href?: string;
  readonly onClick?: () => void;
};

export type RailCardBanner = {
  readonly message: string;
  readonly icon?: IconName;
  readonly tone?: RailCardTone;
};

type Props = {
  variant?: RailCardVariant;
  subtitle?: string;
  statusBanner?: RailCardBanner;
  rows?: readonly RailCardRow[];
  actions?: readonly RailCardAction[];
  footerNote?: string;
  fillHeight?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Pure glowing card block Molecule (Patterns layer); Organisms pair SectionHeader + RailCard. */
export function RailCard({
  variant = "overview",
  subtitle,
  statusBanner,
  rows,
  actions,
  footerNote,
  fillHeight = true,
  className = "",
  children,
}: Props) {
  return (
    <Card
      surface="default"
      padding="none"
      elevation="xs"
      glow
      data-variant={variant}
      data-fill={fillHeight ? "true" : undefined}
      className={`${styles.card} ${className}`}
    >
      {statusBanner && (
        <div className={styles.statusBanner}>
          <span className="type-label-medium-small">
            {statusBanner.message}
          </span>
          {statusBanner.icon && (
            <Icon
              name={statusBanner.icon}
              size={16}
              data-tone={statusBanner.tone ?? "success"}
              className={styles.bannerIcon}
            />
          )}
        </div>
      )}

      {subtitle && (
        <p className={`${styles.subtitle} type-paragraph-small`}>{subtitle}</p>
      )}

      {rows && rows.length > 0 && variant === "overview" && (
        <dl className={styles.horizontalRows}>
          {rows.map((row) => (
            <div key={row.id ?? row.label} className={styles.horizontalRow}>
              <dt className={`${styles.term} type-label-medium-small`}>
                {row.label}
              </dt>
              <dd className={`${styles.horizontalVal} type-paragraph-xsmall`}>
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {rows && rows.length > 0 && variant !== "overview" && (
        <ul className={styles.stackedRows}>
          {rows.map((row) => (
            <li key={row.id ?? row.label} className={styles.stackedRow}>
              <strong className={`${styles.stackedLabel} type-label-medium-medium`}>
                {row.label}
              </strong>
              <span
                className={`${styles.stackedVal} type-paragraph-small`}
                data-tone={row.dotTone}
              >
                {row.dotTone && (
                  <Icon name="dot-small" size={16} className={styles.dot} />
                )}
                <span>{row.value}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {children}

      {footerNote && (
        <p className={`${styles.footerNote} type-paragraph-xsmall`}>
          {footerNote}
        </p>
      )}

      {actions && actions.length > 0 && (
        <div
          className={styles.footerActions}
          data-single={actions.length === 1 ? "true" : undefined}
        >
          {actions.map((action) =>
            action.href ? (
              <Button
                key={action.id}
                variant={action.variant ?? "secondary"}
                size="xs"
                href={action.href}
                className={styles.actionBtn}
              >
                {action.label}
              </Button>
            ) : (
              <Button
                key={action.id}
                variant={action.variant ?? "secondary"}
                size="xs"
                onClick={action.onClick}
                className={styles.actionBtn}
              >
                {action.label}
              </Button>
            ),
          )}
        </div>
      )}
    </Card>
  );
}
