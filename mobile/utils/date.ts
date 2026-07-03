export function isoToday(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isoToDDMMYYYY(iso?: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export function dateToISO(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isoToDate(iso?: string): Date {
  if (!iso) return new Date();
  const parts = iso.split("-");
  if (parts.length !== 3) return new Date();
  const [y, m, d] = parts.map((n) => parseInt(n, 10));
  return new Date(y, (m || 1) - 1, d || 1);
}
