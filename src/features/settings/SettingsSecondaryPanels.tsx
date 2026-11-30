"use client";

import { useState } from "react";
import type {
  AuditLogRow,
  LocalizationSettingsData,
  NotificationPreferenceItem,
  RolePermissionItem,
  TeamRoleMember,
} from "@/types/employerSettings";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InsetSelectField } from "@/components/ui/FormControls";
import { Pill } from "@/components/ui/Pill";
import { Toggle } from "@/components/ui/Toggle";
import styles from "./SettingsCards.module.css";

const roleOptions = [
  "Owner",
  "HR Manager",
  "Billing Admin",
  "Read-Only Analyst",
] as const;

export function AccessSettingsPanels({
  initialMembers,
  initialPermissions,
}: {
  initialMembers: readonly TeamRoleMember[];
  initialPermissions: readonly RolePermissionItem[];
}) {
  const [members, setMembers] = useState(initialMembers);
  const [permissions, setPermissions] = useState(initialPermissions);

  return (
    <>
      <Card
        id="team-roles"
        surface="default"
        padding="none"
        elevation="sm"
        className={styles.card}
      >
        <div className={styles.cardHeader}>
          <h3 className={`${styles.cardTitle} type-heading-h5`}>
            Team &amp; Roles
          </h3>
          <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
            Assign workspace administrators and manage seat visibility roles.
          </p>
        </div>

        <div className={styles.settingRows}>
          {members.map((member, idx) => (
            <div key={member.id}>
              {idx > 0 && <div className={styles.rowDividerSpaced} />}
              <div className={styles.settingRow}>
                <div className={styles.connectionIdentity}>
                  <Avatar name={member.name} size={36} />
                  <div className={styles.settingCopy}>
                    <strong className={`${styles.settingTitle} type-label-medium-medium`}>
                      {member.name}
                    </strong>
                    <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                      {member.email} · {member.lastActive}
                    </span>
                  </div>
                </div>
                <InsetSelectField
                  id={`member-role-${member.id}`}
                  ariaLabel={`Role for ${member.name}`}
                  value={member.role}
                  options={roleOptions}
                  onChange={(event) => {
                    const nextRole = event.target.value as TeamRoleMember["role"];
                    setMembers((prev) =>
                      prev.map((m) =>
                        m.id === member.id ? { ...m, role: nextRole } : m,
                      ),
                    );
                  }}
                  className={styles.compactSelect}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        id="role-permissions"
        surface="default"
        padding="none"
        elevation="sm"
        className={styles.card}
      >
        <div className={styles.cardHeader}>
          <h3 className={`${styles.cardTitle} type-heading-h5`}>
            Role Permissions
          </h3>
          <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
            Fine-tune workspace capabilities granted to HR Managers.
          </p>
        </div>

        <div className={styles.settingRows}>
          {permissions.map((perm, idx) => (
            <div key={perm.id}>
              {idx > 0 && <div className={styles.rowDividerSpaced} />}
              <div className={styles.settingRow}>
                <div className={styles.settingCopy}>
                  <strong className={`${styles.settingTitle} type-label-medium-large`}>
                    {perm.capability}
                  </strong>
                  <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                    {perm.description}
                  </span>
                </div>
                <Toggle
                  checked={perm.enabled}
                  onCheckedChange={(checked) =>
                    setPermissions((prev) =>
                      prev.map((p) =>
                        p.id === perm.id ? { ...p, enabled: checked } : p,
                      ),
                    )
                  }
                  label={perm.capability}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

export function PreferencesSettingsPanels({
  initialNotifications,
  initialLocalization,
}: {
  initialNotifications: readonly NotificationPreferenceItem[];
  initialLocalization: LocalizationSettingsData;
}) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [loc, setLoc] = useState(initialLocalization);

  return (
    <>
      <Card
        id="notifications"
        surface="default"
        padding="none"
        elevation="sm"
        className={styles.card}
      >
        <div className={styles.cardHeader}>
          <h3 className={`${styles.cardTitle} type-heading-h5`}>
            Notifications
          </h3>
          <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
            Choose which digest emails and operational alerts Samata delivers.
          </p>
        </div>

        <div className={styles.settingRows}>
          {notifications.map((pref, idx) => (
            <div key={pref.id}>
              {idx > 0 && <div className={styles.rowDividerSpaced} />}
              <div className={styles.settingRow}>
                <div className={styles.settingCopy}>
                  <strong className={`${styles.settingTitle} type-label-medium-large`}>
                    {pref.label}
                  </strong>
                  <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                    {pref.description}
                  </span>
                </div>
                <Toggle
                  checked={pref.enabled}
                  onCheckedChange={(checked) =>
                    setNotifications((prev) =>
                      prev.map((item) =>
                        item.id === pref.id
                          ? { ...item, enabled: checked }
                          : item,
                      ),
                    )
                  }
                  label={pref.label}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        id="localization"
        surface="default"
        padding="none"
        elevation="sm"
        className={styles.card}
      >
        <div className={styles.cardHeader}>
          <h3 className={`${styles.cardTitle} type-heading-h5`}>
            Localization
          </h3>
          <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
            Configure regional formatting for exports and activity timestamps.
          </p>
        </div>

        <div className={styles.formStack}>
          <InsetSelectField
            id="loc-timezone"
            label="Workspace Timezone"
            value={loc.timezone}
            options={loc.timezoneOptions}
            onChange={(event) =>
              setLoc((prev) => ({ ...prev, timezone: event.target.value }))
            }
          />
          <div className={styles.twoCol}>
            <InsetSelectField
              id="loc-date"
              label="Date Format"
              value={loc.dateFormat}
              options={loc.dateFormatOptions}
              onChange={(event) =>
                setLoc((prev) => ({ ...prev, dateFormat: event.target.value }))
              }
            />
            <InsetSelectField
              id="loc-language"
              label="Display Language"
              value={loc.language}
              options={loc.languageOptions}
              onChange={(event) =>
                setLoc((prev) => ({ ...prev, language: event.target.value }))
              }
            />
          </div>
        </div>
      </Card>
    </>
  );
}

export function ComplianceSettingsPanels({
  auditLogs,
}: {
  auditLogs: readonly AuditLogRow[];
}) {
  const [confirmPause, setConfirmPause] = useState(false);

  return (
    <>
      <Card
        id="audit-log"
        surface="default"
        padding="none"
        elevation="sm"
        className={styles.card}
      >
        <div className={styles.cardHeader}>
          <h3 className={`${styles.cardTitle} type-heading-h5`}>Audit Log</h3>
          <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
            Immutable compliance trail for admin changes and billing exports.
          </p>
        </div>

        <div className={styles.settingRows}>
          {auditLogs.map((log, idx) => (
            <div key={log.id}>
              {idx > 0 && <div className={styles.rowDividerSpaced} />}
              <div className={styles.settingRow}>
                <div className={styles.settingCopy}>
                  <strong className={`${styles.settingTitle} type-label-medium-medium`}>
                    {log.action}
                  </strong>
                  <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
                    {log.actor} · {log.timestamp}
                  </span>
                </div>
                <Pill
                  variant="display"
                  tone="info"
                  showLeftIcon={false}
                  showRightIcon={false}
                >
                  {log.target}
                </Pill>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card
        id="danger-zone"
        surface="default"
        padding="none"
        elevation="sm"
        className={styles.card}
      >
        <div className={styles.cardHeader}>
          <h3 className={`${styles.cardTitle} type-heading-h5`}>Danger Zone</h3>
          <p className={`${styles.cardSubtitle} type-paragraph-xsmall`}>
            Workspace suspension and data retention actions require owner
            verification.
          </p>
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingCopy}>
            <strong className={`${styles.settingTitle} type-label-medium-large`}>
              Pause Workspace Benefit Enrollment
            </strong>
            <span className={`${styles.settingDesc} type-paragraph-xsmall`}>
              Temporarily halt new employee invitations while preserving
              active care.
            </span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setConfirmPause((prev) => !prev)}
          >
            {confirmPause ? "Paused Preview" : "Pause Enrollment"}
          </Button>
        </div>
      </Card>
    </>
  );
}
