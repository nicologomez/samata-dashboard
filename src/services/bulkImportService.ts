import { employerEmployeesFixture } from "@/data/employerEmployees";
import type { PillTone } from "@/components/ui/Pill";
import type {
  BenefitAccessTiming,
  BulkFieldMappingRow,
  BulkInvitePayload,
  BulkInviteResult,
  BulkTargetFieldSpec,
  EmployeeRecord,
  InviteSummaryStats,
  ParsedUploadFile,
  ReviewEmployeeRecord,
  ReviewEmployeeStatus,
  SamataEmployeeField,
} from "@/types/employerEmployees";

/** Shared status pill mapping across ReviewEmployeesSheet and Signup Step 5 Employee List. */
export const REVIEW_STATUS_PILL: Record<
  ReviewEmployeeStatus,
  { readonly label: string; readonly tone: PillTone }
> = {
  ready: { label: "Ready", tone: "success" },
  "missing-info": { label: "Missing Info", tone: "warning" },
  "needs-email": { label: "Needs Email", tone: "error" },
  duplicate: { label: "Duplicate", tone: "error" },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ANNUAL_SESSIONS_BY_EMPLOYMENT: Record<string, number> = {
  "Full-time": 12,
  "Part-time": 6,
  Contract: 3,
  "Content Moderator": 18,
};

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatEmployeeDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  return `${SHORT_MONTHS[date.getMonth()]} ${day}, ${date.getFullYear()}`;
}

function deriveRenewalDate(
  isComplete: boolean,
  benefitAccess: BenefitAccessTiming,
  startDate?: Date | null,
): string | undefined {
  if (!isComplete) return undefined;
  if (benefitAccess === "custom-date" && startDate) {
    return formatEmployeeDate(startDate);
  }
  if (benefitAccess === "immediate") {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    return formatEmployeeDate(nextYear);
  }
  return undefined;
}

/** Single source of truth converting Individual or Bulk drafts into realistic EmployeeRecord rows. */
export function createEmployeeRecord(input: {
  readonly id: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly employment?: string;
  readonly location?: string;
  readonly benefitAccess: BenefitAccessTiming;
  readonly startDate?: Date | null;
}): EmployeeRecord {
  const employment = input.employment?.trim() || undefined;
  const location = input.location?.trim() || undefined;
  const isComplete = Boolean(employment && location);
  const status =
    isComplete && input.benefitAccess === "immediate" ? "active" : "pending";
  const benefitStartDate =
    input.benefitAccess === "custom-date" && input.startDate
      ? formatEmployeeDate(input.startDate)
      : input.benefitAccess === "immediate"
        ? formatEmployeeDate(new Date())
        : undefined;

  return {
    id: input.id,
    name: `${input.firstName.trim()} ${input.lastName.trim()}`.trim(),
    email: input.email.trim(),
    employment,
    annualSessions: employment
      ? ANNUAL_SESSIONS_BY_EMPLOYMENT[employment]
      : undefined,
    location,
    status,
    benefitStartDate,
    renewalDate: deriveRenewalDate(
      isComplete,
      input.benefitAccess,
      input.startDate,
    ),
  };
}

function normalizeHeader(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\b(col|column|field)\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function compactHeader(raw: string): string {
  return normalizeHeader(raw).replace(/\s+/g, "");
}

/** RFC-4180 compliant CSV parser handling quoted commas, escaped quotes, CRLF/LF, and UTF-8 BOM. */
export function parseCsvText(text: string): {
  headers: string[];
  rows: Record<string, string>[];
} {
  const clean = text.replace(/^\uFEFF/, "");
  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) matrix.push(row);
      row = [];
      cell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) matrix.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((v) => v.length > 0)) matrix.push(row);

  if (matrix.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = matrix[0].map((h, idx) => h || `column_${idx + 1}`);
  const rows = matrix.slice(1).map((values) => {
    const record: Record<string, string> = {};
    headers.forEach((header, idx) => {
      record[header] = values[idx] ?? "";
    });
    return record;
  });

  return { headers, rows };
}

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([new Uint8Array(compressed)])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

/** Zero-dependency OOXML (.xlsx / .xlsm) ZIP reader extracting xl/sharedStrings.xml and first worksheet. */
async function extractZipEntries(
  buffer: ArrayBuffer,
): Promise<Map<string, string>> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const decoder = new TextDecoder("utf-8");
  const entries = new Map<string, string>();

  let offset = 0;
  while (offset + 30 <= bytes.length) {
    if (view.getUint32(offset, true) !== 0x04034b50) break;

    const method = view.getUint16(offset + 8, true);
    const compressedSize = view.getUint32(offset + 18, true);
    const nameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const nameStart = offset + 30;
    const dataStart = nameStart + nameLen + extraLen;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd > bytes.length) break;

    const entryName = decoder.decode(bytes.subarray(nameStart, nameStart + nameLen));
    const wantsEntry =
      entryName === "xl/sharedStrings.xml" ||
      entryName === "xl/worksheets/sheet1.xml";

    if (wantsEntry) {
      const slice = bytes.subarray(dataStart, dataEnd);
      if (method === 0) {
        entries.set(entryName, decoder.decode(slice));
      } else if (method === 8 && typeof DecompressionStream !== "undefined") {
        const inflated = await inflateRawBytes(slice);
        entries.set(entryName, decoder.decode(inflated));
      }
    }

    offset = dataEnd;
  }

  return entries;
}

function columnLettersToIndex(ref: string): number {
  const letters = ref.replace(/[0-9]+/g, "").toUpperCase();
  let index = 0;
  for (let i = 0; i < letters.length; i += 1) {
    index = index * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, index - 1);
}

async function parseXlsxFile(file: File): Promise<{
  headers: string[];
  rows: Record<string, string>[];
}> {
  const buffer = await file.arrayBuffer();
  const entries = await extractZipEntries(buffer);
  const sheetXml = entries.get("xl/worksheets/sheet1.xml");
  if (!sheetXml || typeof DOMParser === "undefined") {
    return { headers: [], rows: [] };
  }

  const parser = new DOMParser();
  const sharedStrings: string[] = [];
  const sharedXml = entries.get("xl/sharedStrings.xml");
  if (sharedXml) {
    const sDoc = parser.parseFromString(sharedXml, "application/xml");
    const items = sDoc.getElementsByTagName("si");
    for (let i = 0; i < items.length; i += 1) {
      sharedStrings.push(items[i].textContent?.trim() ?? "");
    }
  }

  const sheetDoc = parser.parseFromString(sheetXml, "application/xml");
  const rowNodes = sheetDoc.getElementsByTagName("row");
  const matrix: string[][] = [];

  for (let r = 0; r < rowNodes.length; r += 1) {
    const cells = rowNodes[r].getElementsByTagName("c");
    const rowArr: string[] = [];
    for (let c = 0; c < cells.length; c += 1) {
      const cellEl = cells[c];
      const ref = cellEl.getAttribute("r") ?? "";
      const colIdx = ref ? columnLettersToIndex(ref) : c;
      const type = cellEl.getAttribute("t");
      let value = "";
      if (type === "inlineStr") {
        value = cellEl.textContent?.trim() ?? "";
      } else {
        const vEl = cellEl.getElementsByTagName("v")[0];
        const raw = vEl?.textContent?.trim() ?? "";
        value =
          type === "s" ? (sharedStrings[Number(raw)] ?? "") : raw;
      }
      rowArr[colIdx] = value;
    }
    if (rowArr.some((v) => v && v.length > 0)) {
      matrix.push(rowArr);
    }
  }

  if (matrix.length === 0) return { headers: [], rows: [] };
  const width = Math.max(...matrix.map((m) => m.length));
  const headers = Array.from({ length: width }, (_, idx) => {
    const val = matrix[0][idx]?.trim();
    return val || `column_${idx + 1}`;
  });
  const rows = matrix.slice(1).map((values) => {
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = values[idx]?.trim() ?? "";
    });
    return rec;
  });
  return { headers, rows };
}

/** Parses an uploaded CSV, XLSX, or XLSM file into normalized headers and row records. */
export async function parseEmployeeUploadFile(
  file: File,
): Promise<ParsedUploadFile> {
  const ext = file.name.trim().split(".").pop()?.toLowerCase() ?? "";

  try {
    if (ext === "csv" || ext === "txt") {
      const text = await file.text();
      const { headers, rows } = parseCsvText(text);
      if (headers.length > 0) {
        return {
          fileName: file.name,
          fileSize: file.size,
          headers,
          rows,
        };
      }
    } else if (ext === "xlsx" || ext === "xlsm") {
      const { headers, rows } = await parseXlsxFile(file);
      if (headers.length > 0) {
        return {
          fileName: file.name,
          fileSize: file.size,
          headers,
          rows,
        };
      }
    }
  } catch {
    // Fall through to seeded fallback when legacy binary .xls or malformed file cannot be decoded client-side.
  }

  const fallbackHeaders = employerEmployeesFixture.addEmployeeOptions.bulkMapping.sourceColumns.map(
    (c) => c.value,
  );
  return {
    fileName: file.name,
    fileSize: file.size,
    headers: fallbackHeaders,
    rows: [],
    usedFallback: true,
  };
}

function scoreHeaderMatch(
  header: string,
  spec: BulkTargetFieldSpec,
): number {
  const rawLower = header.trim().toLowerCase();
  const normalized = normalizeHeader(header);
  const compacted = compactHeader(header);

  for (const alias of spec.aliases) {
    const aliasLower = alias.toLowerCase();
    const aliasNorm = normalizeHeader(alias);
    const aliasCompact = compactHeader(alias);
    if (rawLower === aliasLower) return 100;
    if (compacted === aliasCompact && compacted.length > 0) return 90;
    if (normalized === aliasNorm && normalized.length > 0) return 85;
  }

  for (const alias of spec.aliases) {
    const aliasCompact = compactHeader(alias);
    if (
      aliasCompact.length >= 3 &&
      (compacted.includes(aliasCompact) || aliasCompact.includes(compacted))
    ) {
      return 60;
    }
  }

  return 0;
}

/** Greedy 1-to-1 column matcher pairing uploaded file headers against Samata's required employee schema. */
export function autoMatchColumns(
  headers: readonly string[],
  specs: readonly BulkTargetFieldSpec[],
): readonly BulkFieldMappingRow[] {
  const candidates: {
    header: string;
    field: SamataEmployeeField;
    score: number;
  }[] = [];

  for (const header of headers) {
    for (const spec of specs) {
      const score = scoreHeaderMatch(header, spec);
      if (score > 0) {
        candidates.push({ header, field: spec.field, score });
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score);

  const matchedHeaders = new Set<string>();
  const matchedFields = new Set<SamataEmployeeField>();
  const assignments = new Map<SamataEmployeeField, string>();

  for (const candidate of candidates) {
    if (matchedHeaders.has(candidate.header)) continue;
    if (matchedFields.has(candidate.field)) continue;
    matchedHeaders.add(candidate.header);
    matchedFields.add(candidate.field);
    assignments.set(candidate.field, candidate.header);
  }

  const unmatchedHeaders = headers.filter((h) => !matchedHeaders.has(h));
  let fallbackCursor = 0;

  return specs.map((spec, idx) => {
    const matched = assignments.get(spec.field);
    const sourceColumn =
      matched ?? unmatchedHeaders[fallbackCursor++] ?? headers[idx] ?? "";
    return {
      id: `map-${idx + 1}`,
      sourceColumn,
      targetField: spec.field,
    };
  });
}

/** Single validation source of truth for both bulk import rows and inline row edits. */
export function evaluateReviewEmployee(
  draft: Omit<ReviewEmployeeRecord, "status" | "issueMessage">,
): ReviewEmployeeRecord {
  const firstName = draft.firstName.trim();
  const lastName = draft.lastName.trim();
  const email = draft.email.trim();
  const employment = draft.employment?.trim() || undefined;
  const location = draft.location?.trim() || undefined;

  if (!email || !EMAIL_PATTERN.test(email)) {
    return {
      ...draft,
      firstName,
      lastName,
      email,
      employment,
      location,
      status: "needs-email",
      issueMessage: "Company email required to send invite.",
    };
  }

  if (!employment) {
    return {
      ...draft,
      firstName,
      lastName,
      email,
      employment,
      location,
      status: "missing-info",
      issueMessage: "Employment type missing from employee record.",
    };
  }

  if (!location) {
    return {
      ...draft,
      firstName,
      lastName,
      email,
      employment,
      location,
      status: "missing-info",
      issueMessage: "Location missing from employee record.",
    };
  }

  if (!firstName || !lastName) {
    return {
      ...draft,
      firstName,
      lastName,
      email,
      employment,
      location,
      status: "missing-info",
      issueMessage: "Full name required for employee record.",
    };
  }

  return {
    ...draft,
    firstName,
    lastName,
    email,
    employment,
    location,
    status: "ready",
  };
}

/** Evaluates base status for each record, then marks any later rows with a repeated email (case-insensitive) as "duplicate". */
export function applyDuplicateEmailStatuses(
  records: readonly ReviewEmployeeRecord[],
): readonly ReviewEmployeeRecord[] {
  const seenEmails = new Set<string>();
  return records.map((raw) => {
    const evaluated = evaluateReviewEmployee({
      id: raw.id,
      firstName: raw.firstName,
      lastName: raw.lastName,
      email: raw.email,
      employment: raw.employment,
      location: raw.location,
    });
    const normalizedEmail = evaluated.email.trim().toLowerCase();
    if (!normalizedEmail || !EMAIL_PATTERN.test(normalizedEmail)) {
      return evaluated;
    }
    if (seenEmails.has(normalizedEmail)) {
      return {
        ...evaluated,
        status: "duplicate",
        issueMessage: "Duplicate email address already exists in list.",
      };
    }
    seenEmails.add(normalizedEmail);
    return evaluated;
  });
}

/** Projects raw uploaded rows through confirmed column mappings into validated review rows. */
export function buildReviewEmployees(
  rows: readonly Record<string, string>[],
  mappings: readonly BulkFieldMappingRow[],
): readonly ReviewEmployeeRecord[] {
  const fieldToHeader = new Map<SamataEmployeeField, string>();
  for (const row of mappings) {
    if (row.sourceColumn) {
      fieldToHeader.set(row.targetField, row.sourceColumn);
    }
  }

  const readField = (
    raw: Record<string, string>,
    field: SamataEmployeeField,
  ): string => {
    const col = fieldToHeader.get(field);
    return col ? (raw[col] ?? "").trim() : "";
  };

  return applyDuplicateEmailStatuses(
    rows.map((raw, idx) =>
      evaluateReviewEmployee({
        id: `bulk-emp-${idx + 1}`,
        firstName: readField(raw, "firstName"),
        lastName: readField(raw, "lastName"),
        email: readField(raw, "email"),
        employment: readField(raw, "employment"),
        location: readField(raw, "location"),
      }),
    ),
  );
}

/** Computes summary counts and issue list dynamically from the current review rows. */
export function summarizeReviewEmployees(
  records: readonly ReviewEmployeeRecord[],
): InviteSummaryStats {
  let readyCount = 0;
  let missingInfoCount = 0;
  let onHoldCount = 0;
  const issues: ReviewEmployeeRecord[] = [];

  for (const record of records) {
    if (record.status === "ready") {
      readyCount += 1;
    } else if (record.status === "missing-info") {
      missingInfoCount += 1;
      issues.push(record);
    } else {
      onHoldCount += 1;
      issues.push(record);
    }
  }

  return {
    totalCount: records.length,
    readyCount,
    missingInfoCount,
    onHoldCount,
    issues,
  };
}

/** Async bulk invite submission seam converting valid/partial rows into live EmployeeRecord items. */
export async function submitBulkInvites(
  payload: BulkInvitePayload,
): Promise<BulkInviteResult> {
  const parsedStartDate = payload.startDate ? new Date(payload.startDate) : null;
  const timestamp = Date.now();
  const invitable = payload.records.filter((r) => r.status !== "needs-email");
  const addedRecords = invitable.map((record, index) =>
    createEmployeeRecord({
      id: `emp-bulk-${timestamp}-${index}`,
      firstName: record.firstName,
      lastName: record.lastName,
      email: record.email,
      employment: record.employment,
      location: record.location,
      benefitAccess: payload.benefitAccess,
      startDate: parsedStartDate,
    }),
  );

  return {
    totalAdded: addedRecords.length,
    invitesSent: addedRecords.length,
    addedRecords,
  };
}
