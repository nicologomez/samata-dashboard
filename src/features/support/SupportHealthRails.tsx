import type {
  AccountHealthRow,
  SystemServiceStatus,
} from "@/types/employerSupport";
import { RailCard } from "@/components/patterns/RailCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./SupportHealthRails.module.css";

type StatusProps = {
  statuses: readonly SystemServiceStatus[];
  lastCheckedLabel: string;
};

/** Right-rail live platform availability status Organism pairing SectionHeader + RailCard variant="status". */
export function StatusHealthPanel({ statuses, lastCheckedLabel }: StatusProps) {
  return (
    <section
      id="status-health"
      aria-labelledby="status-health-heading"
      className={styles.section}
    >
      <SectionHeader
        id="status-health-heading"
        icon="gantt-chart"
        title="Status & Health"
      />
      <RailCard
        variant="status"
        fillHeight={false}
        rows={statuses.map((service) => ({
          id: service.id,
          label: service.name,
          value: service.statusLabel,
          dotTone: service.tone,
        }))}
        footerNote={lastCheckedLabel}
      />
    </section>
  );
}

type AccountProps = {
  rows: readonly AccountHealthRow[];
};

/** Right-rail SLA, billing, and active support metrics Organism pairing SectionHeader + RailCard variant="status". */
export function AccountHealthPanel({ rows }: AccountProps) {
  return (
    <section aria-labelledby="account-health-heading" className={styles.section}>
      <SectionHeader
        id="account-health-heading"
        icon="gantt-chart"
        title="Account Health"
      />
      <RailCard
        variant="status"
        fillHeight={false}
        rows={rows}
      />
    </section>
  );
}
