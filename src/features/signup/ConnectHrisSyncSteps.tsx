"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/FormControls";
import { Icon } from "@/components/ui/Icon";
import { InfoNote } from "@/components/ui/InfoNote";
import { InputField } from "@/components/ui/InputField";
import type { SamataEmployeeField } from "@/types/employerEmployees";
import type {
  EmployerInviteStepConfig,
  HrisFieldMappingItem,
  HrisProviderDirectoryItem,
  HrisSyncSchedule,
} from "@/types/signup";
import styles from "./ConnectHrisModal.module.css";

type Step2Props = {
  config: EmployerInviteStepConfig;
  provider: HrisProviderDirectoryItem;
  subdomain: string;
  adminEmail: string;
  apiKey: string;
  onSubdomainChange: (next: string) => void;
  onAdminEmailChange: (next: string) => void;
  onApiKeyChange: (next: string) => void;
};

/** Step 2 body of Connect your HRIS modal (credentials, subdomain, requested permissions). */
export function ConnectHrisAuthStep({
  config,
  provider,
  subdomain,
  adminEmail,
  apiKey,
  onSubdomainChange,
  onAdminEmailChange,
  onApiKeyChange,
}: Step2Props) {
  const [showApiKey, setShowApiKey] = useState(false);

  return (
    <>
      <div className={styles.sectionStack}>
        <h4 className={`${styles.sectionHeading} type-label-medium-medium`}>
          Connection Information
        </h4>

        <div className={styles.subdomainRow}>
          <InputField
            id="hris-company-subdomain"
            label="Company subdomain"
            placeholder="companyname"
            value={subdomain}
            className={styles.subdomainField}
            onChange={(e) => onSubdomainChange(e.target.value)}
          />
          <span className={`${styles.domainSuffix} type-paragraph-medium`}>
            {provider.domainSuffix}
          </span>
        </div>

        <InputField
          id="hris-admin-email"
          type="email"
          label="HR admin email"
          placeholder="name@company.com"
          value={adminEmail}
          onChange={(e) => onAdminEmailChange(e.target.value)}
        />

        <InputField
          id="hris-api-key"
          type={showApiKey ? "text" : "password"}
          label={`${provider.name} API key`}
          placeholder="Paste your API key"
          helperText={`Create your key in ${provider.name} settings. Samata keeps credentials encrypted.`}
          value={apiKey}
          showRightIcon
          rightIcon={showApiKey ? "eye-off" : "eye"}
          rightIconLabel={showApiKey ? "Hide API key" : "Show API key"}
          onRightIconClick={() => setShowApiKey((prev) => !prev)}
          onChange={(e) => onApiKeyChange(e.target.value)}
        />
      </div>

      <div className={styles.requestedCard}>
        <h4 className={`${styles.sectionHeading} type-label-medium-medium`}>
          Requested data
        </h4>
        <div className={styles.requestedGrid}>
          {config.hrisStep2RequestedData.map((label) => (
            <div key={label} className={styles.requestedItem}>
              <span className={styles.checkCircle} aria-hidden="true">
                <Icon name="check" size={8} />
              </span>
              <span className="type-label-medium-small">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <hr className={styles.divider} />

      <InfoNote>
        {config.hrisStep2InfoCopy.replace("{provider}", provider.name)}
      </InfoNote>
    </>
  );
}

type Step3Props = {
  config: EmployerInviteStepConfig;
  includedTypes: readonly string[];
  syncSchedule: HrisSyncSchedule;
  mappings: readonly HrisFieldMappingItem[];
  onToggleEmploymentType: (typeValue: string) => void;
  onSyncScheduleChange: (schedule: HrisSyncSchedule) => void;
  onUpdateMapping: (
    rowId: string,
    patch: Partial<Pick<HrisFieldMappingItem, "sourceField" | "targetField">>,
  ) => void;
};

/** Step 3 body of Connect your HRIS modal (eligibility rules, sync schedule, field mapping). */
export function ConnectHrisRulesStep({
  config,
  includedTypes,
  syncSchedule,
  mappings,
  onToggleEmploymentType,
  onSyncScheduleChange,
  onUpdateMapping,
}: Step3Props) {
  return (
    <>
      <div className={styles.eligibilityCard}>
        <h4 className={`${styles.sectionHeading} type-label-medium-medium`}>
          Eligibility rules
        </h4>

        <div className={styles.rulesList}>
          <div className={styles.ruleRow}>
            <div className={styles.ruleLabelGroup}>
              <p className={`${styles.ruleTitle} type-paragraph-small`}>
                Invite Eligible Workers
              </p>
              <p className={`${styles.ruleSub} type-paragraph-xsmall`}>
                Choose included employment types
              </p>
            </div>

            <div
              className={styles.chipGroup}
              role="group"
              aria-label="Included employment types"
            >
              {config.hrisStep3EligibilityTypes.map((opt) => {
                const active = includedTypes.includes(opt.value);
                return (
                  <Button
                    key={opt.value}
                    type="button"
                    variant="pills"
                    size="xs"
                    state={active ? "pressed" : "default"}
                    aria-pressed={active}
                    onClick={() => onToggleEmploymentType(opt.value)}
                  >
                    {opt.label}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className={styles.ruleRow}>
            <div className={styles.ruleLabelGroup}>
              <p className={`${styles.ruleTitle} type-paragraph-small`}>
                Set Sync Schedule
              </p>
              <p className={`${styles.ruleSub} type-paragraph-xsmall`}>
                Choose when employee updates sync
              </p>
            </div>

            <div
              className={styles.chipGroup}
              role="radiogroup"
              aria-label="Sync schedule"
            >
              {config.hrisStep3SyncSchedules.map((opt) => {
                const active = syncSchedule === opt.value;
                return (
                  <Button
                    key={opt.value}
                    type="button"
                    variant="pills"
                    size="xs"
                    state={active ? "pressed" : "default"}
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSyncScheduleChange(opt.value)}
                  >
                    {opt.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.sectionStack}>
        <h4 className={`${styles.sectionHeading} type-label-medium-medium`}>
          Field mapping
        </h4>

        <div className={styles.mappingCard}>
          {mappings.map((row) => (
            <div key={row.id} className={styles.mappingRow}>
              <InputField
                id={`hris-source-${row.id}`}
                showLabel={false}
                aria-label={`Source HRIS field for ${row.id}`}
                size="small"
                value={row.sourceField}
                onChange={(e) =>
                  onUpdateMapping(row.id, { sourceField: e.target.value })
                }
              />
              <Icon
                name="arrow-right"
                size={18}
                className={styles.mappingArrow}
              />
              <SelectField
                id={`hris-target-${row.id}`}
                showLabel={false}
                size="small"
                value={row.targetField}
                options={config.bulkImportOptions.bulkMapping.targetFields}
                onValueChange={(next: string) =>
                  onUpdateMapping(row.id, {
                    targetField: next as SamataEmployeeField,
                  })
                }
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
