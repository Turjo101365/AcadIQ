/** One CSV cell: quoted only when needed, with quotes doubled the way Excel and LibreOffice expect. */
const cell = (value: string | number | null | undefined) => {
  const text = String(value ?? "");
  return /[",;\r\n\t]|^\s|\s$/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** A CSV file with a byte order mark, without which Excel shows Bangla text as garbage. */
export function toCsv(rows: Array<Array<string | number | null | undefined>>): string {
  return `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
}
