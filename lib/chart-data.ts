import {
  addDaysToDateKey,
  getDateKeysBetweenInclusive,
  getISOWeekKey,
  getWeekEndDateKey,
  getWeekStartDateKey
} from "@/lib/date";
import type { DailyEmotionPoint, EmotionRecord, WeeklyEmotionPoint } from "@/types/emotion";

export function buildDailySeries(
  records: EmotionRecord[],
  todayDateKey: string,
  range = 30
): DailyEmotionPoint[] {
  const completed = buildCompletedDailySeries(records, todayDateKey);
  const startDateKey = addDaysToDateKey(todayDateKey, -(range - 1));

  return completed.filter((point) => point.dateKey >= startDateKey && point.dateKey <= todayDateKey);
}

export function buildWeeklySeries(records: EmotionRecord[], todayDateKey: string): WeeklyEmotionPoint[] {
  const completed = buildCompletedDailySeries(records, todayDateKey);
  const groups = new Map<string, { startDate: string; endDate: string; total: number; count: number }>();

  for (const point of completed) {
    const startDate = getWeekStartDateKey(point.dateKey);
    const weekKey = getISOWeekKey(point.dateKey);
    const current = groups.get(weekKey) ?? {
      startDate,
      endDate: getWeekEndDateKey(point.dateKey),
      total: 0,
      count: 0
    };

    current.total += point.score;
    current.count += 1;
    groups.set(weekKey, current);
  }

  return Array.from(groups.entries()).map(([weekKey, value]) => ({
    weekKey,
    startDate: value.startDate,
    endDate: value.endDate,
    averageScore: Number((value.total / value.count).toFixed(1))
  }));
}

export function buildCompletedDailySeries(
  records: EmotionRecord[],
  todayDateKey: string
): DailyEmotionPoint[] {
  if (records.length === 0) {
    return [];
  }

  const sortedRecords = [...records].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  const firstDateKey = sortedRecords[0].dateKey;
  const recordsByDate = new Map(sortedRecords.map((record) => [record.dateKey, record.score]));
  const points: DailyEmotionPoint[] = [];
  let carryScore = sortedRecords[0].score;

  for (const dateKey of getDateKeysBetweenInclusive(firstDateKey, todayDateKey)) {
    const score = recordsByDate.get(dateKey);

    if (score !== undefined) {
      carryScore = score;
    }

    points.push({
      dateKey,
      score: carryScore
    });
  }

  return points;
}

