"use client";

import { useMemo, useState } from "react";
import type {
  AuditLogRow,
  DangerZoneAction,
  LocalizationSettingsData,
  NotificationPreferenceItem,
  RolePermissionItem,
  TeamRoleMember,
  TeamRoleName,
} from "@/types/employerSettings";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  InsetSelectField,
  InsetTextField,
} from "@/components/ui/FormControls";
import { Icon } from "@/components/ui/Icon";
import { Pill } from "@/components/ui/Pill";
import { ScrollArea } from "@/components/ui/ScrollArea";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Toggle } from "@/components/ui/Toggle";
import cardStyles from "./SettingsCards.module.css";
import panelStyles from "./SettingsSecondaryPanels.module.css";

const teamRolesOrder: readonly TeamRoleName[] = [
  "Admin",
  "Manager",
  "Finance",
  "Viewer",
];

/** Access panels: searchable Members table with invite drawer + 4-role Permission matrix. */
export function AccessSettingsPanels({
  initialMembers,
  initialPermissions,
}: {
  initialMembers: readonly TeamRoleMember[];
  initialPermissions: readonly RolePermissionItem[];
}) {
  const [members, setMembers] = useState(initialMembers);
  const [memberQuery, setMemberQuery] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamRoleName>("Manager");

  const visibleMembers = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (member) =>
        member.name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q),
    );
  }, [memberQuery, members]);

  function handleCycleRole(memberId: string) {
    setMembers((prev) =>
      prev.map((member) => {
        if (member.id !== memberId) return member;
        const currentIndex = teamRolesOrder.indexOf(member.role);
        const nextRole =
          teamRolesOrder[(currentIndex + 1) % teamRolesOrder.length];
        return { ...member, role: nextRole };
      }),
    );
  }

  function handleSendInvite() {
    const trimmedEmail = inviteEmail.trim();
    if (!trimmedEmail) return;
    const displayName = inviteName.trim() || trimmedEmail.split("@")[0];
    setMembers((prev) => [
      {
        id: `tm-${Date.now()}`,
        name: displayName,
        email: trimmedEmail,
        avatarSrc: "/images/settings/avatar-aisha.png",
        role: inviteRole,
        status: "pending",
      },
      ...prev,
    ]);
    setInviteName("");
    setInviteEmail("");
    setInviteRole("Manager");
    setInviteOpen(false);
  }

  return (
    <>
      <Card
        id="team-roles"
        surface="default"
        padding="none"
        elevation="sm"
        className={cardStyles.card}
      >
        <div className={cardStyles.cardHeader}>
          <h3 className={`${cardStyles.cardTitle} type-heading-h5`}>
            Team &amp; Roles
          </h3>
          <p className={`${cardStyles.cardSubtitle} type-paragraph-xsmall`}>
            Add, manage, and organize people who can access the employer panel.
          </p>
        </div>

        <div className={panelStyles.subFrame}>
          <div className={panelStyles.subHeader}>
            <h4 className={`${panelStyles.subHeaderTitle} type-heading-h5`}>
              Members
            </h4>
            <div className={panelStyles.subHeaderControls}>
              <SearchInput
                label="Search members"
                placeholder="Search"
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                className={panelStyles.subSearch}
              />
              <Button
                variant="primary"
                size="xs"
                showLeftIcon
                leftIcon="plus"
                onClick={() => setInviteOpen((open) => !open)}
              >
                Invite Member
              </Button>
            </div>
          </div>

          {inviteOpen && (
            <div className={panelStyles.inviteRow}>
              <InsetTextField
                id="invite-member-name"
                label="Full Name"
                placeholder="Jordan Taylor"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
              />
              <InsetTextField
                id="invite-member-email"
                label="Work Email"
                placeholder="jordan@trilumenai.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
              <InsetSelectField
                id="invite-member-role"
                label="Role"
                value={inviteRole}
                options={teamRolesOrder}
                onChange={(e) => setInviteRole(e.target.value as TeamRoleName)}
              />
              <Button
                variant="primary"
                size="sm"
                onClick={handleSendInvite}
                disabled={!inviteEmail.trim()}
              >
                Send Invite
              </Button>
            </div>
          )}

          <div className={panelStyles.colHeader}>
            <div
              className={`${panelStyles.membersGrid} ${panelStyles.colHeaderText} type-label-medium-small`}
            >
              <span>MEMBER</span>
              <span>ROLE</span>
              <span>STATUS</span>
              <span aria-hidden="true" />
            </div>
          </div>

          <ScrollArea maxHeight={340} className={panelStyles.subBody}>
            {visibleMembers.length === 0 ? (
              <p className={`${panelStyles.emptyLogs} type-paragraph-small`}>
                No team members matched &ldquo;{memberQuery}&rdquo;.
              </p>
            ) : (
              visibleMembers.map((member, idx) => (
                <div key={member.id}>
                  {idx > 0 && <div className={cardStyles.rowDividerSpaced} />}
                  <div className={panelStyles.membersGrid}>
                    <div className={panelStyles.memberIdentity}>
                      <Avatar
                        name={member.name}
                        src={member.avatarSrc}
                        size="sm"
                      />
                      <div className={panelStyles.memberText}>
                        <strong
                          className={`${panelStyles.memberName} type-label-medium-medium`}
                        >
                          {member.name}
                        </strong>
                        <span
                          className={`${panelStyles.memberEmail} type-paragraph-xsmall`}
                        >
                          {member.email}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`${panelStyles.memberRole} type-paragraph-small`}
                    >
                      {member.role}
                    </span>

                    <div>
                      <Pill
                        variant="display"
                        tone={member.status === "active" ? "success" : "warning"}
                        showLeftIcon
                        showRightIcon={false}
                      >
                        {member.status === "active" ? "Active" : "Pending"}
                      </Pill>
                    </div>

                    <button
                      type="button"
                      className={panelStyles.menuBtn}
                      aria-label={`Cycle role for ${member.name}`}
                      title="Cycle role"
                      onClick={() => handleCycleRole(member.id)}
                    >
                      <Icon name="three-dot" size={20} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </ScrollArea>
        </div>
      </Card>

      <Card
        id="role-permissions"
        surface="default"
        padding="none"
        elevation="sm"
        className={cardStyles.card}
      >
        <div className={cardStyles.cardHeader}>
          <h3 className={`${cardStyles.cardTitle} type-heading-h5`}>
            Role Permissions
          </h3>
          <p className={`${cardStyles.cardSubtitle} type-paragraph-xsmall`}>
            Define what each role can view, manage, or change in the employer
            panel.
          </p>
        </div>

        <div className={panelStyles.subFrame}>
          <div
            className={`${panelStyles.colHeader} ${panelStyles.colHeaderRounded}`}
          >
            <div
              className={`${panelStyles.permissionsGrid} ${panelStyles.colHeaderText} type-label-medium-small`}
            >
              <span>FEATURE</span>
              <span className={panelStyles.centerCol}>ADMIN</span>
              <span className={panelStyles.centerCol}>MANAGER</span>
              <span className={panelStyles.centerCol}>FINANCE</span>
              <span className={panelStyles.centerCol}>VIEWER</span>
            </div>
          </div>

          <div className={panelStyles.subBody}>
            {initialPermissions.map((perm, idx) => (
              <div key={perm.id}>
                {idx > 0 && <div className={cardStyles.rowDividerSpaced} />}
                <div className={panelStyles.permissionsGrid}>
                  <span
                    className={`${panelStyles.featureLabel} type-paragraph-small`}
                  >
                    {perm.feature}
                  </span>
                  <div className={panelStyles.centerCol}>
                    <StatusBadge
                      variant={perm.admin ? "check" : "dash"}
                      label={`Admin: ${perm.feature} ${perm.admin ? "allowed" : "restricted"}`}
                    />
                  </div>
                  <div className={panelStyles.centerCol}>
                    <StatusBadge
                      variant={perm.manager ? "check" : "dash"}
                      label={`Manager: ${perm.feature} ${perm.manager ? "allowed" : "restricted"}`}
                    />
                  </div>
                  <div className={panelStyles.centerCol}>
                    <StatusBadge
                      variant={perm.finance ? "check" : "dash"}
                      label={`Finance: ${perm.feature} ${perm.finance ? "allowed" : "restricted"}`}
                    />
                  </div>
                  <div className={panelStyles.centerCol}>
                    <StatusBadge
                      variant={perm.viewer ? "check" : "dash"}
                      label={`Viewer: ${perm.feature} ${perm.viewer ? "allowed" : "restricted"}`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </>
  );
}

/** Preferences panels: 3-channel Notification matrix + 2x2 Localization & Format controls. */
export function PreferencesSettingsPanels({
  initialNotifications,
  initialLocalization,
}: {
  initialNotifications: readonly NotificationPreferenceItem[];
  initialLocalization: LocalizationSettingsData;
}) {
  const [savedNotifications, setSavedNotifications] =
    useState(initialNotifications);
  const [draftNotifications, setDraftNotifications] =
    useState(initialNotifications);
  const [savedLoc, setSavedLoc] = useState(initialLocalization);
  const [draftLoc, setDraftLoc] = useState(initialLocalization);

  const notificationsDirty = draftNotifications.some((item, index) => {
    const saved = savedNotifications[index];
    return (
      item.email !== saved?.email ||
      item.inApp !== saved?.inApp ||
      item.slack !== saved?.slack
    );
  });

  const locDirty =
    draftLoc.language !== savedLoc.language ||
    draftLoc.timezone !== savedLoc.timezone ||
    draftLoc.dateFormat !== savedLoc.dateFormat ||
    draftLoc.currency !== savedLoc.currency;

  function updateChannel(
    id: string,
    channel: "email" | "inApp" | "slack",
    checked: boolean,
  ) {
    setDraftNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [channel]: checked } : item,
      ),
    );
  }

  return (
    <>
      <Card
        id="notifications"
        surface="default"
        padding="none"
        elevation="sm"
        className={cardStyles.card}
      >
        <div className={cardStyles.cardHeader}>
          <h3 className={`${cardStyles.cardTitle} type-heading-h5`}>
            Notification Preferences
          </h3>
          <p className={`${cardStyles.cardSubtitle} type-paragraph-xsmall`}>
            Select which events trigger notifications and how they are
            delivered.
          </p>
        </div>

        <div className={panelStyles.notifBody}>
          <div className={panelStyles.notifTable}>
            <div
              className={`${panelStyles.notifGrid} ${panelStyles.colHeaderText} type-label-medium-small`}
            >
              <span>NOTIFICATION TYPE</span>
              <span className={panelStyles.centerCol}>EMAIL</span>
              <span className={panelStyles.centerCol}>IN-APP</span>
              <span className={panelStyles.centerCol}>SLACK</span>
            </div>

            <div className={cardStyles.rowDivider} />

            <div className={panelStyles.notifList}>
              {draftNotifications.map((pref, idx) => (
                <div key={pref.id}>
                  {idx > 0 && <div className={cardStyles.rowDividerSpaced} />}
                  <div className={panelStyles.notifGrid}>
                    <div className={cardStyles.settingCopy}>
                      <strong
                        className={`${cardStyles.settingTitle} type-label-medium-large`}
                      >
                        {pref.label}
                      </strong>
                      <span
                        className={`${cardStyles.settingDesc} type-paragraph-xsmall`}
                      >
                        {pref.description}
                      </span>
                    </div>
                    <div className={panelStyles.centerCol}>
                      <Toggle
                        checked={pref.email}
                        onCheckedChange={(checked) =>
                          updateChannel(pref.id, "email", checked)
                        }
                        label={`${pref.label} via email`}
                      />
                    </div>
                    <div className={panelStyles.centerCol}>
                      <Toggle
                        checked={pref.inApp}
                        onCheckedChange={(checked) =>
                          updateChannel(pref.id, "inApp", checked)
                        }
                        label={`${pref.label} in-app`}
                      />
                    </div>
                    <div className={panelStyles.centerCol}>
                      <Toggle
                        checked={pref.slack}
                        onCheckedChange={(checked) =>
                          updateChannel(pref.id, "slack", checked)
                        }
                        label={`${pref.label} in Slack`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={cardStyles.footerActions}>
            <Button
              variant="secondary"
              size="sm"
              disabled={!notificationsDirty}
              onClick={() => setDraftNotifications(savedNotifications)}
            >
              Discard
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!notificationsDirty}
              onClick={() => setSavedNotifications(draftNotifications)}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Card>

      <Card
        id="localization"
        surface="default"
        padding="none"
        elevation="sm"
        className={cardStyles.card}
      >
        <div className={cardStyles.cardHeader}>
          <h3 className={`${cardStyles.cardTitle} type-heading-h5`}>
            Localization &amp; Format
          </h3>
          <p className={`${cardStyles.cardSubtitle} type-paragraph-xsmall`}>
            Set the default language, timezone, date format, and currency for
            your workspace.
          </p>
        </div>

        <div className={cardStyles.formStack}>
          <div className={cardStyles.twoCol}>
            <InsetSelectField
              id="loc-language"
              label="Default Language"
              value={draftLoc.language}
              options={draftLoc.languageOptions}
              onChange={(event) =>
                setDraftLoc((prev) => ({
                  ...prev,
                  language: event.target.value,
                }))
              }
            />
            <InsetSelectField
              id="loc-timezone"
              label="Timezone"
              value={draftLoc.timezone}
              options={draftLoc.timezoneOptions}
              onChange={(event) =>
                setDraftLoc((prev) => ({
                  ...prev,
                  timezone: event.target.value,
                }))
              }
            />
          </div>
          <div className={cardStyles.twoCol}>
            <InsetSelectField
              id="loc-date"
              label="Date Format"
              value={draftLoc.dateFormat}
              options={draftLoc.dateFormatOptions}
              onChange={(event) =>
                setDraftLoc((prev) => ({
                  ...prev,
                  dateFormat: event.target.value,
                }))
              }
            />
            <InsetSelectField
              id="loc-currency"
              label="Currency Display"
              value={draftLoc.currency}
              options={draftLoc.currencyOptions}
              onChange={(event) =>
                setDraftLoc((prev) => ({
                  ...prev,
                  currency: event.target.value,
                }))
              }
            />
          </div>
        </div>

        <div className={cardStyles.footerActions}>
          <Button
            variant="secondary"
            size="sm"
            disabled={!locDirty}
            onClick={() => setDraftLoc(savedLoc)}
          >
            Discard
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={!locDirty}
            onClick={() => setSavedLoc(draftLoc)}
          >
            Save Changes
          </Button>
        </div>
      </Card>
    </>
  );
}

/** Compliance panels: searchable/exportable Audit Log + high-caution Danger Zone actions. */
export function ComplianceSettingsPanels({
  auditLogs,
  dangerActions,
}: {
  auditLogs: readonly AuditLogRow[];
  dangerActions: readonly DangerZoneAction[];
}) {
  const [logQuery, setLogQuery] = useState("");
  const [actorFilter, setActorFilter] = useState("all");
  const [triggeredIds, setTriggeredIds] = useState<readonly string[]>([]);

  const actorOptions = useMemo(() => {
    const unique = Array.from(new Set(auditLogs.map((log) => log.actor)));
    return [
      { value: "all", label: "All Actors" },
      ...unique.map((actor) => ({ value: actor, label: actor })),
    ];
  }, [auditLogs]);

  const filteredLogs = useMemo(() => {
    const q = logQuery.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const actorOk = actorFilter === "all" || log.actor === actorFilter;
      const queryOk =
        !q ||
        log.summary.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.timestampLabel.toLowerCase().includes(q);
      return actorOk && queryOk;
    });
  }, [actorFilter, auditLogs, logQuery]);

  function handleExportCsv() {
    const lines = [
      "Summary,Timestamp,Actor",
      ...filteredLogs.map(
        (row) =>
          `"${row.summary.replace(/"/g, '""')}","${row.timestampLabel}","${row.actor}"`,
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "samata-audit-log.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleDangerAction(actionId: string) {
    setTriggeredIds((prev) =>
      prev.includes(actionId)
        ? prev.filter((id) => id !== actionId)
        : [...prev, actionId],
    );
  }

  return (
    <>
      <Card
        id="audit-log"
        surface="default"
        padding="none"
        elevation="sm"
        className={cardStyles.card}
      >
        <div className={cardStyles.cardHeader}>
          <h3 className={`${cardStyles.cardTitle} type-heading-h5`}>
            Audit Log
          </h3>
          <p className={`${cardStyles.cardSubtitle} type-paragraph-xsmall`}>
            Tamper-evident log of all employer panel actions, exportable for
            compliance.
          </p>
        </div>

        <div className={panelStyles.subFrame}>
          <div className={panelStyles.subHeader}>
            <h4 className={`${panelStyles.subHeaderTitle} type-heading-h5`}>
              Logs
            </h4>
            <div className={panelStyles.subHeaderControls}>
              <SearchInput
                label="Search audit logs"
                placeholder="Search"
                value={logQuery}
                onChange={(e) => setLogQuery(e.target.value)}
                className={panelStyles.subSearch}
              />
              <Select
                label="Filter by actor"
                variant="pill"
                value={actorFilter}
                options={actorOptions}
                onChange={setActorFilter}
              />
              <Button
                variant="primary"
                size="xs"
                showLeftIcon
                leftIcon="download-01"
                onClick={handleExportCsv}
              >
                Export
              </Button>
            </div>
          </div>

          <ScrollArea
            maxHeight={340}
            className={`${panelStyles.subBody} ${panelStyles.logsBody}`}
          >
            {filteredLogs.length === 0 ? (
              <p className={`${panelStyles.emptyLogs} type-paragraph-small`}>
                No audit log entries match the current filters.
              </p>
            ) : (
              filteredLogs.map((log, idx) => (
                <div key={log.id}>
                  {idx > 0 && <div className={cardStyles.rowDividerSpaced} />}
                  <div className={panelStyles.logEntry}>
                    <strong
                      className={`${cardStyles.settingTitle} type-label-medium-medium`}
                    >
                      {log.summary}
                    </strong>
                    <span
                      className={`${cardStyles.settingDesc} type-paragraph-xsmall`}
                    >
                      {log.timestampLabel} · {log.actor}
                    </span>
                  </div>
                </div>
              ))
            )}
          </ScrollArea>
        </div>
      </Card>

      <Card
        id="danger-zone"
        surface="default"
        padding="none"
        elevation="sm"
        className={cardStyles.card}
      >
        <div className={cardStyles.cardHeader}>
          <h3 className={`${cardStyles.cardTitle} type-heading-h5`}>
            Danger Zone
          </h3>
          <p className={`${cardStyles.cardSubtitle} type-paragraph-xsmall`}>
            Actions are permanent. Proceed carefully and align with your team
            before changes.
          </p>
        </div>

        <div className={panelStyles.dangerStack}>
          <span className={`${panelStyles.cautionOverline} type-overline-medium`}>
            PROCEED WITH EXTREME CAUTION
          </span>

          <div className={panelStyles.dangerRows}>
            {dangerActions.map((action, idx) => {
              const confirmed = triggeredIds.includes(action.id);
              return (
                <div key={action.id}>
                  {idx > 0 && <div className={cardStyles.rowDividerSpaced} />}
                  <div className={cardStyles.settingRow}>
                    <div className={cardStyles.settingCopy}>
                      <strong
                        className={`${cardStyles.settingTitle} type-label-medium-large`}
                      >
                        {action.title}
                      </strong>
                      <span
                        className={`${cardStyles.settingDesc} type-paragraph-xsmall`}
                      >
                        {action.description}
                      </span>
                    </div>
                    <Button
                      variant="basic"
                      size="md"
                      className={
                        action.tone === "danger"
                          ? panelStyles.dangerToneBtn
                          : undefined
                      }
                      aria-pressed={confirmed}
                      onClick={() => handleDangerAction(action.id)}
                    >
                      {confirmed ? action.confirmedLabel : action.actionLabel}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </>
  );
}
