"use client";

import { useState } from "react";
import type { CustomerSuccessManagerData } from "@/types/employerSupport";
import { RailCard } from "@/components/patterns/RailCard";
import { Avatar } from "@/components/ui/Avatar";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TileButton } from "@/components/ui/TileButton";
import styles from "./CustomerSuccessCard.module.css";

type Props = {
  data: CustomerSuccessManagerData;
};

/** Right-rail CSM Organism pairing SectionHeader + RailCard variant="status". */
export function CustomerSuccessCard({ data }: Props) {
  const [activeAction, setActiveAction] = useState<string | null>(null);

  return (
    <section
      id="csm-rail"
      aria-labelledby="csm-rail-heading"
      className={styles.section}
    >
      <SectionHeader
        id="csm-rail-heading"
        icon="grid"
        title="Customer Success Manager"
      />
      <RailCard variant="status">
        <div className={styles.profileRow}>
          <Avatar name={data.name} src={data.avatarSrc} size={32} />
          <div className={styles.profileCopy}>
            <strong className={`${styles.name} type-label-medium-medium`}>
              {data.name}
            </strong>
            <span className={`${styles.meta} type-paragraph-xsmall`}>
              {data.statusText}
            </span>
          </div>
        </div>

        <p className={`${styles.email} type-paragraph-xsmall`}>{data.email}</p>

        <div className={styles.tiles}>
          {data.actions.map((action) => {
            const triggered = activeAction === action.id;
            return (
              <TileButton
                key={action.id}
                title={action.title}
                description={
                  triggered
                    ? action.id === "start-chat"
                      ? "Connecting you with Helena..."
                      : "Booking times loaded"
                    : action.detail
                }
                icon={action.icon}
                iconSize={24}
                aria-pressed={triggered}
                onClick={() => setActiveAction(triggered ? null : action.id)}
              />
            );
          })}
        </div>
      </RailCard>
    </section>
  );
}
