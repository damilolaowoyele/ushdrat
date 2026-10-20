import * as XLSX from "xlsx";
// import Papa from "papaparse";

export interface ExcelSheetInfo {
  name: string;
  columns: string[];
}

export async function getExcelSheetsAndColumns(
  file: File
): Promise<ExcelSheetInfo[]> {
  const buffer = await file.arrayBuffer();

  const workbook = XLSX.read(buffer, {
    type: "array",
    sheetRows: 1, // Only read enough rows to get the header
  });

  return workbook.SheetNames.map((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
      header: 1,
      defval: null,
    });

    const columns = (rows[0] ?? [])
      .map((column) => String(column ?? "").trim())
      .filter(Boolean);

    return {
      name: sheetName,
      columns,
    };
  });
}

export async function getExcelSheetNames(
    file: File
  ): Promise<string[]> {
    const buffer = await file.arrayBuffer();
  
    const workbook = XLSX.read(buffer, {
      type: "array",
    });
  
    return workbook.SheetNames;
  }


  
// export function getCsvColumnNames(
//       file: File
//   ): Promise<string[]> {
//       return new Promise((resolve, reject) => {
//           Papa.parse(file, {
//               header: true,
//               preview: 1,
  
//               complete: (results) => {
//                   if (results.meta.fields) {
//                       resolve(results.meta.fields);
//                   } else {
//                       resolve([]);
//                   }
//               },
  
//               error: (error) => {
//                   reject(error);
//               },
//           });
//       });
//   }