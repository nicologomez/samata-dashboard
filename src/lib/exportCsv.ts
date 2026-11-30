/** Triggers a browser CSV file download and revokes the temporary object URL. */
export function downloadCsv(
  filename: string,
  header: string,
  rows: readonly string[],
): void {
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
