// CSV files that open cleanly in Excel and Google Sheets. Pure, so
// `node --test` can run it directly.

export type CsvValue = string | number | null | undefined;

// Spreadsheet apps run a cell that starts with one of these as a formula.
// Student-typed text (task titles, descriptions) ends up in these files, so
// such cells get a leading apostrophe and stay plain text.
const FORMULA_START = /^[=+\-@\t\r]/;

function toCell(value: CsvValue): string {
  if (value === null || value === undefined) return "";
  let text = String(value);
  if (typeof value === "string" && FORMULA_START.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** RFC 4180 CSV: CRLF line endings, fields quoted only when they need it. */
export function toCsv(headers: string[], rows: CsvValue[][]): string {
  return [headers, ...rows].map((row) => row.map(toCell).join(",")).join("\r\n") + "\r\n";
}

/** "Grade 7 · Sampaguita" + "tasks" -> "tasks-grade-7-sampaguita-2026-11-25.csv". */
export function exportFileName(parts: string[], dateIso: string): string {
  const slug = parts
    .join(" ")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "export"}-${dateIso}.csv`;
}
