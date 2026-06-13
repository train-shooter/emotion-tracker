import { buildDailySeries, buildWeeklySeries } from "@/lib/chart-data";
import { addDaysToDateKey, getDateKeyInUTC8 } from "@/lib/date";
import {
  getAllEmotionRecords,
  getEmotionRecordByDateKey,
  insertEmotionRecordIfMissing,
  upsertEmotionRecord
} from "@/lib/db";
import type { DailyEmotionPoint, EmotionRecord, WeeklyEmotionPoint } from "@/types/emotion";

export async function backfillMissingEmotionRecords(todayDateKey = getDateKeyInUTC8()): Promise<void> {
  const records = await getAllEmotionRecords();

  if (records.length === 0) {
    return;
  }

  const sortedRecords = [...records].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  const recordsByDate = new Map(sortedRecords.map((record) => [record.dateKey, record.score]));
  let carryScore = sortedRecords[0].score;
  let cursor = sortedRecords[0].dateKey;

  while (cursor <= todayDateKey) {
    const existingScore = recordsByDate.get(cursor);

    if (existingScore !== undefined) {
      carryScore = existingScore;
    } else {
      await insertEmotionRecordIfMissing(cursor, carryScore);
      recordsByDate.set(cursor, carryScore);
    }

    cursor = addDaysToDateKey(cursor, 1);
  }
}

export async function getTodayEmotion(): Promise<{ dateKey: string; score: number | null }> {
  const todayDateKey = getDateKeyInUTC8();
  await backfillMissingEmotionRecords(todayDateKey);

  const record = await getEmotionRecordByDateKey(todayDateKey);
  return {
    dateKey: todayDateKey,
    score: record?.score ?? null
  };
}

export async function saveTodayEmotion(score: number): Promise<EmotionRecord> {
  const todayDateKey = getDateKeyInUTC8();
  await backfillMissingEmotionRecords(todayDateKey);

  return upsertEmotionRecord(todayDateKey, score);
}

export async function getDailyEmotionSeries(range: number): Promise<DailyEmotionPoint[]> {
  const todayDateKey = getDateKeyInUTC8();
  await backfillMissingEmotionRecords(todayDateKey);

  const records = await getAllEmotionRecords();
  return buildDailySeries(records, todayDateKey, range);
}

export async function getWeeklyEmotionSeries(): Promise<WeeklyEmotionPoint[]> {
  const todayDateKey = getDateKeyInUTC8();
  await backfillMissingEmotionRecords(todayDateKey);

  const records = await getAllEmotionRecords();
  return buildWeeklySeries(records, todayDateKey);
}

