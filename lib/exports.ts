import Papa from 'papaparse';

export const toCsv = (rows: object[]) => Papa.unparse(rows, { quotes: true });
export function downloadFile(name: string, data: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([data], { type })); const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url);
}
