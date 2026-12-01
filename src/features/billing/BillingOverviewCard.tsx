"use client";

import { useState } from "react";
import type { BillingOverviewData } from "@/types/employerBilling";
import { RailCard } from "@/components/patterns/RailCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./BillingOverviewCard.module.css";

type Props = {
  data: BillingOverviewData;
};

/** Right-rail agreement metadata Organism pairing SectionHeader + RailCard variant="overview". */
export function BillingOverviewCard({ data }: Props) {
  const [contactSent, setContactSent] = useState(false);

  return (
    <section
      aria-labelledby="billing-overview-heading"
      className={styles.section}
    >
      <SectionHeader
        id="billing-overview-heading"
        icon="grid"
        title="Overview"
      />
      <RailCard
        variant="overview"
        subtitle={data.subtitle}
        rows={data.rows}
        actions={[
          {
            id: "view-benefits",
            label: data.secondaryActionLabel,
            variant: "secondary",
            href: "/analytics",
          },
          {
            id: "contact-us",
            label: contactSent ? "Requested" : data.primaryActionLabel,
            variant: "primary",
            onClick: () => setContactSent((prev) => !prev),
          },
        ]}
      />
    </section>
  );
}
