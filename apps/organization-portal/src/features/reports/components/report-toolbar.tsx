import { FileSpreadsheet, FileText, Printer } from "lucide-react";
import { exportToCsv, exportToExcel, type ExportColumn } from "@stewardflow/shared";
import { Button } from "@stewardflow/ui";

export function ReportToolbar<T>({
  filename,
  sheetName,
  columns,
  rows,
}: {
  filename: string;
  sheetName: string;
  columns: ExportColumn<T>[];
  rows: T[];
}) {
  return (
    <div className="no-print mb-4 flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={() => exportToCsv(`${filename}.csv`, columns, rows)}>
        <FileText />
        CSV
      </Button>
      <Button variant="outline" size="sm" onClick={() => exportToExcel(`${filename}.xlsx`, sheetName, columns, rows)}>
        <FileSpreadsheet />
        Excel
      </Button>
      <Button variant="outline" size="sm" onClick={() => window.print()}>
        <Printer />
        Print / PDF
      </Button>
    </div>
  );
}
