"use client";

import { useMemo, useState } from "react";
import type {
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
import { Pill } from "@/components/ui/Pill";
import { ScrollArea } from "@/components/ui/ScrollArea";
import { SearchInput } from "@/components/ui/SearchInput";
import { StatusBadge } from "@/components/ui/StatusBadge";
import cardStyles from "./SettingsCards.module.css";
import panelStyles from "./SettingsSecondaryPanels.module.css";

const teamRolesOrder: readonly TeamRoleName[] = [
  "Admin",
  "Manager",
  "Finance",
  "Viewer",
];

const permissionRoleFields: readonly {
  readonly label: TeamRoleName;
  readonly key: "admin" | "manager" | "finance" | "viewer";
}[] = [
  { label: "Admin", key: "admin" },
  { label: "Manager", key: "manager" },
  { label: "Finance", key: "finance" },
  { label: "Viewer", key: "viewer" },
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
        id: `tm-invited-${prev.length + 1}`,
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

                    <Button
                      variant="basic"
                      state="transparent"
                      mode="icon"
                      size="xs"
                      leftIcon="three-dot"
                      aria-label={`Cycle role for ${member.name}`}
                      title="Cycle role"
                      onClick={() => handleCycleRole(member.id)}
                    />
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
          <div className={panelStyles.colHeader}>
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
                  {permissionRoleFields.map((roleField) => {
                    const allowed = perm[roleField.key];
                    return (
                      <div key={roleField.key} className={panelStyles.centerCol}>
                        <StatusBadge
                          variant={allowed ? "check" : "dash"}
                          label={`${roleField.label}: ${perm.feature} ${allowed ? "allowed" : "restricted"}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </>
  );
}
