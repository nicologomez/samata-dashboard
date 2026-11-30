"use client";

import { useState } from "react";
import type {
  LocalizationSettingsData,
  NotificationPreferenceItem,
} from "@/types/employerSettings";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InsetSelectField } from "@/components/ui/FormControls";
import { Toggle } from "@/components/ui/Toggle";
import cardStyles from "./SettingsCards.module.css";
import panelStyles from "./SettingsSecondaryPanels.module.css";

const notificationChannels: readonly {
  readonly key: "email" | "inApp" | "slack";
  readonly ariaLabel: string;
}[] = [
  { key: "email", ariaLabel: "via email" },
  { key: "inApp", ariaLabel: "in-app" },
  { key: "slack", ariaLabel: "in Slack" },
];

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
                    {notificationChannels.map((channel) => (
                      <div key={channel.key} className={panelStyles.centerCol}>
                        <Toggle
                          checked={pref[channel.key]}
                          onCheckedChange={(checked) =>
                            updateChannel(pref.id, channel.key, checked)
                          }
                          label={`${pref.label} ${channel.ariaLabel}`}
                        />
                      </div>
                    ))}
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
