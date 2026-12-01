"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  ActivityLogFilter,
  IntegrationLogEntry,
} from "@/types/employerIntegrations";
import {
  getActivityLogById,
  getActivityLogsByCategory,
  getLatestActivityLog,
} from "@/services/integrationsService";

type ActivityLogContextValue = {
  activeFilter: ActivityLogFilter;
  filteredLogs: readonly IntegrationLogEntry[];
  latestLog: IntegrationLogEntry | null;
  inspectedLog: IntegrationLogEntry | null;
  setActiveFilter: (filter: ActivityLogFilter) => void;
  openLogDetails: (logId: string) => void;
  closeLogDetails: () => void;
};

const ActivityLogContext = createContext<ActivityLogContextValue | null>(null);

export function ActivityLogProvider({
  logs,
  children,
}: {
  logs: readonly IntegrationLogEntry[];
  children: ReactNode;
}) {
  const [activeFilter, setActiveFilter] = useState<ActivityLogFilter>("hris");
  const [inspectedLogId, setInspectedLogId] = useState<string | null>(null);

  const filteredLogs = useMemo(
    () => getActivityLogsByCategory(logs, activeFilter),
    [logs, activeFilter],
  );

  /** Latest Log right rail stays pinned to the latest HRIS Sync event and never mutates on row clicks. */
  const latestLog = useMemo(
    () => getLatestActivityLog(logs, "hris"),
    [logs],
  );

  const inspectedLog = useMemo(
    () => getActivityLogById(logs, inspectedLogId),
    [logs, inspectedLogId],
  );

  return (
    <ActivityLogContext.Provider
      value={{
        activeFilter,
        filteredLogs,
        latestLog,
        inspectedLog,
        setActiveFilter,
        openLogDetails: (logId) => setInspectedLogId(logId),
        closeLogDetails: () => setInspectedLogId(null),
      }}
    >
      {children}
    </ActivityLogContext.Provider>
  );
}

export function useActivityLog(): ActivityLogContextValue {
  const ctx = useContext(ActivityLogContext);
  if (!ctx) {
    throw new Error("useActivityLog must be used inside ActivityLogProvider");
  }
  return ctx;
}

export function useOptionalActivityLog(): ActivityLogContextValue | null {
  return useContext(ActivityLogContext);
}
