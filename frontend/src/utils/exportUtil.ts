import * as XLSX from "xlsx";

export function exportToCSV(data: any[], filename = "export.csv") {
  if (!data || data.length === 0) {
    return;
  }
  const keys = Object.keys(data[0]);
  const csvRows = [
    keys.join(","), // header row
    ...data.map(row =>
      keys.map(k => {
        const val = row[k] !== null && row[k] !== undefined ? row[k] : "";
        // Escape quotes
        return `"${String(val).replace(/"/g, '""')}"`;
      }).join(",")
    ),
  ];
  const csvString = csvRows.join("\n");
  const blob = new Blob([csvString], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
}


// Utility function to export data to Excel
export function exportToExcel(data: any[], filename = "results.xlsx") {
  if (!data || data.length === 0) return;
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Results");
  XLSX.writeFile(workbook, filename);
}