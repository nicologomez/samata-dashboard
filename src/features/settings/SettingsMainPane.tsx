"use client";

import type {
  EmployerSettingsData,
  SettingsGroupId,
  SettingsNavItemId,
} from "@/types/employerSettings";
import type { IconName } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { AccessSettingsPanels } from "./AccessSettingsPanels";
import { BenefitConfigCard } from "./BenefitConfigCard";
import { ComplianceSettingsPanels } from "./ComplianceSettingsPanels";
import { OrganizationProfileCard } from "./OrganizationProfileCard";
import { PreferencesSettingsPanels } from "./PreferencesSettingsPanels";
import { SettingsConnectionsCard } from "./SettingsConnectionsCard";
import { useSettingsContext } from "./SettingsContext";
import styles from "./SettingsMainPane.module.css";

const groupTitles: Record<SettingsGroupId, string> = {
  organization: "Organization",
  access: "Access",
  preferences: "Preferences",
  compliance: "Compliance",
};

const groupIcons: Record<SettingsGroupId, IconName> = {
  organization: "sparkles",
  access: "manager",
  preferences: "settings-fill",
  compliance: "clipboard",
};

const nextGroupConfig: Record<
  SettingsGroupId,
  {
    nextGroup: SettingsGroupId;
    nextFirstItem: SettingsNavItemId;
    buttonLabel: string;
  } | null
> = {
  organization: {
    nextGroup: "access",
    nextFirstItem: "team-roles",
    buttonLabel: "Access Settings",
  },
  access: {
    nextGroup: "preferences",
    nextFirstItem: "notifications",
    buttonLabel: "Preferences Settings",
  },
  preferences: {
    nextGroup: "compliance",
    nextFirstItem: "audit-log",
    buttonLabel: "Compliance Settings",
  },
  compliance: null,
};

type Props = {
  data: EmployerSettingsData;
};

/** Right main settings column rendering the selected category group and Next footer transition. */
export function SettingsMainPane({ data }: Props) {
  const { activeGroup, selectGroup } = useSettingsContext();
  const nextStep = nextGroupConfig[activeGroup];

  return (
    <section
      aria-labelledby="settings-group-heading"
      className={styles.pane}
    >
      <SectionHeader
        id="settings-group-heading"
        icon={groupIcons[activeGroup]}
        title={groupTitles[activeGroup]}
      />

      {activeGroup === "organization" && (
        <div className={styles.stack}>
          <OrganizationProfileCard initialData={data.organizationProfile} />
          <BenefitConfigCard initialData={data.benefitConfig} />
          <SettingsConnectionsCard connections={data.connections} />
        </div>
      )}

      {activeGroup === "access" && (
        <div className={styles.stack}>
          <AccessSettingsPanels
            initialMembers={data.teamMembers}
            initialPermissions={data.rolePermissions}
          />
        </div>
      )}

      {activeGroup === "preferences" && (
        <div className={styles.stack}>
          <PreferencesSettingsPanels
            initialNotifications={data.notificationPrefs}
            initialLocalization={data.localization}
          />
        </div>
      )}

      {activeGroup === "compliance" && (
        <div className={styles.stack}>
          <ComplianceSettingsPanels
            auditLogs={data.auditLogs}
            dangerActions={data.dangerActions}
          />
        </div>
      )}

      {nextStep && (
        <div className={styles.nextBar}>
          <span className={`${styles.nextOverline} type-overline-medium`}>
            NEXT
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              selectGroup(nextStep.nextGroup, nextStep.nextFirstItem)
            }
          >
            {nextStep.buttonLabel}
          </Button>
        </div>
      )}
    </section>
  );
}
