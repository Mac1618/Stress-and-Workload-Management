/** Saves `csv` as a file in the browser's Downloads. */
export function downloadCsv(fileName: string, csv: string): void {
  // The byte-order mark tells Excel the file is UTF-8, so names like
  // "Peñaflor" don't come out garbled.
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
