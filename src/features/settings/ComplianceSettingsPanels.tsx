"use client";

import { useMemo, useState } from "react";
import { downloadCsv } from "@/lib/exportCsv";
import type {
  AuditLogRow,
  DangerZoneAction,
} from "@/types/employerSettings";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScrollArea } from "@/components/ui/ScrollArea";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import cardStyles from "./SettingsCards.module.css";
import panelStyles from "./SettingsSecondaryPanels.module.css";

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
    downloadCsv(
      "samata-audit-log.csv",
      "Summary,Timestamp,Actor",
      filteredLogs.map(
        (row) =>
          `"${row.summary.replace(/"/g, '""')}","${row.timestampLabel}","${row.actor}"`,
      ),
    );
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
