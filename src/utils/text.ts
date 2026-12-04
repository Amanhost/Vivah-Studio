export function clean(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

export function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export function containsArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

export function chunkText(text: string, size = 420): string[] {
  const value = text.trim();
  if (!value) return [];
  if (value.length <= size) return [value];
  const parts: string[] = [];
  let rest = value;
  while (rest.length > size) {
    let cut = rest.lastIndexOf(' ', size);
    if (cut < size * 0.5) cut = size;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

export function pdfFileName(fullName: string): string {
  const base = fullName
    .normalize('NFC')
    .trim()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 80);
  return `${base || 'Marriage'}_Marriage_Biodata.pdf`;
}

export function formatIncome(amount: string, currency: string): string {
  const raw = clean(amount);
  if (!raw) return '';
  const numeric = Number(raw.replace(/,/g, ''));
  const code = clean(currency) || 'INR';
  if (Number.isNaN(numeric)) return `${code} ${raw}`;
  return `${code} ${numeric.toLocaleString('en-IN')}`;
}

export function joinRange(min: string, max: string, suffix = ''): string {
  const a = clean(min);
  const b = clean(max);
  const tail = suffix ? ` ${suffix}` : '';
  if (a && b) return `${a} – ${b}${tail}`;
  if (a) return `${a}+${tail}`;
  if (b) return `≤ ${b}${tail}`;
  return '';
}
