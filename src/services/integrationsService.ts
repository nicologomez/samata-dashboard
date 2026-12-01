import { employerIntegrationsFixture } from "@/data/employerIntegrations";
import type {
  ActivityLogFilter,
  EmployerIntegrationsData,
  IntegrationLogEntry,
} from "@/types/employerIntegrations";

export const ACTIVITY_LOG_FILTERS: readonly {
  readonly id: ActivityLogFilter;
  readonly label: string;
}[] = [
  { id: "hris", label: "HRIS Sync" },
  { id: "sso", label: "SSO Activity" },
  { id: "api", label: "API Events" },
];

function getTimestampValue(entry: IntegrationLogEntry): number {
  if (!entry.timestampIso) return 0;
  const ms = Date.parse(entry.timestampIso);
  return Number.isNaN(ms) ? 0 : ms;
}

/** Filters and orders integration logs chronologically (newest first) for a given stream category. */
export function getActivityLogsByCategory(
  logs: readonly IntegrationLogEntry[],
  category: ActivityLogFilter,
): readonly IntegrationLogEntry[] {
  return logs
    .filter((entry) => entry.category === category)
    .sort((a, b) => getTimestampValue(b) - getTimestampValue(a));
}

/** Resolves the single newest log entry (never mutated by row inspection), optionally scoped by stream category. */
export function getLatestActivityLog(
  logs: readonly IntegrationLogEntry[],
  category: ActivityLogFilter = "hris",
): IntegrationLogEntry | null {
  const scoped = getActivityLogsByCategory(logs, category);
  if (scoped.length > 0) return scoped[0];
  if (logs.length === 0) return null;
  return [...logs].sort((a, b) => getTimestampValue(b) - getTimestampValue(a))[0];
}

/** Safely resolves a log entry by ID for SyncLogDetailsModal inspection. */
export function getActivityLogById(
  logs: readonly IntegrationLogEntry[],
  logId: string | null,
): IntegrationLogEntry | null {
  if (!logId) return null;
  return logs.find((entry) => entry.id === logId) ?? null;
}

/** Formats a production API key preserving prefix and final 4 characters, or returns empty string when unset. */
export function maskProductionApiKey(apiKey: string): string {
  if (!apiKey) return "";
  const prefix = apiKey.startsWith("samata_live_")
    ? "samata_live_"
    : apiKey.slice(0, 8);
  const tail = apiKey.slice(-4);
  return `${prefix}${"•".repeat(23)}${tail}`;
}

/** Generates a simulated rotated Samata production API key. */
export function generateRotatedApiKey(): string {
  const alphabet = "0123456789abcdef";
  let token = "samata_live_";
  for (let i = 0; i < 31; i += 1) {
    token += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return token;
}

/** Full payload for the Employer Integrations route. */
export async function getEmployerIntegrations(): Promise<EmployerIntegrationsData> {
  return structuredClone(employerIntegrationsFixture);
}
