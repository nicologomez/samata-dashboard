import type { EmployerSettingsData } from "@/types/employerSettings";
import { SettingsProvider } from "@/features/settings/SettingsContext";
import { SettingsSubnavSidebar } from "@/features/settings/SettingsSubnavSidebar";
import { SettingsMainPane } from "@/features/settings/SettingsMainPane";
import styles from "./EmployerSettingsView.module.css";

type Props = {
  data: EmployerSettingsData;
};

/** Portal view template arranging the sticky Settings sub-navigation and main settings cards. */
export function EmployerSettingsView({ data }: Props) {
  return (
    <SettingsProvider>
      <div className={styles.settings}>
        <div className={styles.layout}>
          <div className={styles.subnav}>
            <SettingsSubnavSidebar groups={data.navGroups} />
          </div>
          <div className={styles.main}>
            <SettingsMainPane data={data} />
          </div>
        </div>
      </div>
    </SettingsProvider>
  );
}
