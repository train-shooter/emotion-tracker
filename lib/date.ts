const UTC8_OFFSET_MS = 8 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function getDateKeyInUTC8(date: Date = new Date()): string {
  return new Date(date.getTime() + UTC8_OFFSET_MS).toISOString().slice(0, 10);
}

export function assertDateKey(dateKey: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    throw new Error(`Invalid date key: ${dateKey}`);
  }
}

export function dateKeyToUtcDate(dateKey: string): Date {
  assertDateKey(dateKey);
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDaysToDateKey(dateKey: string, days: number): string {
  const date = dateKeyToUtcDate(dateKey);
  return new Date(date.getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

export function getDateKeysBetweenInclusive(startDateKey: string, endDateKey: string): string[] {
  if (startDateKey > endDateKey) {
    return [];
  }

  const keys: string[] = [];
  let cursor = startDateKey;
  while (cursor <= endDateKey) {
    keys.push(cursor);
    cursor = addDaysToDateKey(cursor, 1);
  }
  return keys;
}

export function formatDateKeyForDisplay(dateKey: string): string {
  const [, month, day] = dateKey.split("-");
  const weekNames = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const weekName = weekNames[dateKeyToUtcDate(dateKey).getUTCDay()];
  return `${Number(month)}月${Number(day)}日 ${weekName}`;
}

export function formatShortDateKey(dateKey: string): string {
  const [, month, day] = dateKey.split("-");
  return `${Number(month)}/${Number(day)}`;
}

export function getWeekStartDateKey(dateKey: string): string {
  const day = dateKeyToUtcDate(dateKey).getUTCDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;
  return addDaysToDateKey(dateKey, -daysSinceMonday);
}

export function getWeekEndDateKey(dateKey: string): string {
  return addDaysToDateKey(getWeekStartDateKey(dateKey), 6);
}

export function getISOWeekKey(dateKey: string): string {
  const date = dateKeyToUtcDate(dateKey);
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);

  const isoYear = date.getUTCFullYear();
  const yearStart = new Date(Date.UTC(isoYear, 0, 1));
  const weekNumber = Math.ceil(((date.getTime() - yearStart.getTime()) / DAY_MS + 1) / 7);

  return `${isoYear}-W${String(weekNumber).padStart(2, "0")}`;
}

