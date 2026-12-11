/**
 * Transforme des lignes en CSV (séparateur « ; », lisible par Excel en français).
 * Les cellules qui commencent par = + - @ sont préfixées d'une apostrophe
 * pour éviter qu'un tableur les exécute comme des formules.
 */
export function toCsv(header: string[], rows: (string | null | undefined)[][]): string {
  const cell = (value: string | null | undefined) => {
    let text = value ?? '';
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const lines = [header, ...rows].map((row) => row.map(cell).join(';'));
  return '﻿' + lines.join('\r\n'); // BOM : accents corrects dans Excel
}
