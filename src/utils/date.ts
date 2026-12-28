/** Lightweight date helpers — no external date library required */

export function todayIso(): string {
  const d = new Date();
  return toIsoDate(d);
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatDisplayDate(iso: string, _locale: 'en' | 'ne' = 'en'): string {
  try {
    const [y, m, d] = iso.split('-').map(Number);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    if (!y || !m || !d) return iso;
    return `${String(d).padStart(2, '0')} ${months[m - 1]} ${y}`;
  } catch {
    return iso;
  }
}

export function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return '';
  }
}

export function getDateRange(period: 'today' | 'week' | 'month' | 'all'): { start: string; end: string } {
  const now = new Date();
  if (period === 'today') {
    const t = toIsoDate(now);
    return { start: t, end: t };
  }
  if (period === 'week') {
    const day = now.getDay();
    const diffToMon = day === 0 ? 6 : day - 1;
    const mon = new Date(now);
    mon.setDate(now.getDate() - diffToMon);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    return { start: toIsoDate(mon), end: toIsoDate(sun) };
  }
  if (period === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { start: toIsoDate(start), end: toIsoDate(end) };
  }
  return { start: '2000-01-01', end: '2099-12-31' };
}

export function isDateInRange(dateIso: string, start: string, end: string): boolean {
  return dateIso >= start && dateIso <= end;
}
