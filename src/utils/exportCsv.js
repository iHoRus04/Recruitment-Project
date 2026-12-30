function sanitizeCell(value) {
  const raw = value == null ? "" : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = safe.replace(/"/g, '""');
  return /[",\r\n]/.test(escaped) ? `"${escaped}"` : escaped;
}

export function exportToCsv({ filename, columns, rows }) {
  const headerLine = columns.map((col) => sanitizeCell(col.label)).join(",");
  const dataLines = rows.map((row) =>
    columns
      .map((col) => {
        const val =
          typeof col.getValue === "function" ? col.getValue(row) : row[col.key];
        return sanitizeCell(val);
      })
      .join(","),
  );

  const csvContent = `\uFEFF${[headerLine, ...dataLines].join("\r\n")}`;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
