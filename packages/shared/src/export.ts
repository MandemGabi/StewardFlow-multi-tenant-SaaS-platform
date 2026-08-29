import * as XLSX from "xlsx";

/**
 * Browser-only export helpers shared by every report/list page. Not safe
 * to import from an Edge Function — they use DOM APIs to trigger a
 * download.
 */
export interface ExportColumn<T> {
  header: string;
  accessor: (row: T) => string | number;
}

function toRows<T>(columns: ExportColumn<T>[], rows: T[]): (string | number)[][] {
  return [columns.map((c) => c.header), ...rows.map((row) => columns.map((c) => c.accessor(row)))];
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportToCsv<T>(filename: string, columns: ExportColumn<T>[], rows: T[]): void {
  const csv = toRows(columns, rows)
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\r\n");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), filename);
}

export function exportToExcel<T>(
  filename: string,
  sheetName: string,
  columns: ExportColumn<T>[],
  rows: T[],
): void {
  const worksheet = XLSX.utils.aoa_to_sheet(toRows(columns, rows));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  const buffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" });
  downloadBlob(
    new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
    filename,
  );
}
