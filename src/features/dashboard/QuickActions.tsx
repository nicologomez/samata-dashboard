"use client";

import type { QuickActionItem } from "@/types/common";
import {
  useOpenAddEmployee,
  useOpenGenerateReport,
} from "@/components/layout/EmployerInviteContext";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TileButton } from "@/components/ui/TileButton";
import styles from "./QuickActions.module.css";

type Props = {
  actions: readonly QuickActionItem[];
  title?: string;
};

/** Universal quick-action tile list driven by action item props. */
export function QuickActions({ actions, title = "Quick Actions" }: Props) {
  const openAddEmployee = useOpenAddEmployee();
  const openGenerateReport = useOpenGenerateReport();

  const handlers: Partial<
    Record<NonNullable<QuickActionItem["actionId"]>, (() => void) | null>
  > = {
    "invite-employees": openAddEmployee,
    "generate-report": openGenerateReport,
  };

  return (
    <section aria-labelledby="quick-heading" className={styles.quick}>
      <SectionHeader id="quick-heading" icon="grid" title={title} />
      <div className={styles.tiles}>
        {actions.map((action) => {
          const onActionClick = action.actionId
            ? handlers[action.actionId]
            : null;
          return onActionClick ? (
            <TileButton
              key={action.label}
              icon={action.icon}
              title={action.label}
              description={action.detail}
              onClick={onActionClick}
            />
          ) : (
            <TileButton
              key={action.href}
              href={action.href}
              icon={action.icon}
              title={action.label}
              description={action.detail}
            />
          );
        })}
      </div>
    </section>
  );
}
