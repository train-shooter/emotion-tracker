import { createPool } from "@vercel/postgres";
import { randomUUID } from "crypto";
import type { EmotionRecord } from "@/types/emotion";

type DbPool = ReturnType<typeof createPool>;

interface EmotionRecordRow {
  id: string;
  date_key: string;
  score: number;
  created_at: Date | string;
  updated_at: Date | string;
}

let pool: DbPool | null = null;
let schemaReady = false;

function getPool(): DbPool {
  const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL or POSTGRES_URL is not configured.");
  }

  if (!pool) {
    pool = createPool({ connectionString });
  }

  return pool;
}

function mapEmotionRecord(row: EmotionRecordRow): EmotionRecord {
  return {
    id: row.id,
    dateKey: row.date_key,
    score: Number(row.score),
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at)
  };
}

export async function ensureEmotionTable(): Promise<void> {
  if (schemaReady) {
    return;
  }

  await getPool().sql`
    CREATE TABLE IF NOT EXISTS emotion_records (
      id TEXT PRIMARY KEY,
      date_key TEXT UNIQUE NOT NULL,
      score INTEGER NOT NULL CHECK (score >= 0 AND score <= 10),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  schemaReady = true;
}

export async function getAllEmotionRecords(): Promise<EmotionRecord[]> {
  await ensureEmotionTable();
  const result = await getPool().sql<EmotionRecordRow>`
    SELECT id, date_key, score, created_at, updated_at
    FROM emotion_records
    ORDER BY date_key ASC
  `;

  return result.rows.map(mapEmotionRecord);
}

export async function getEmotionRecordByDateKey(dateKey: string): Promise<EmotionRecord | null> {
  await ensureEmotionTable();
  const result = await getPool().sql<EmotionRecordRow>`
    SELECT id, date_key, score, created_at, updated_at
    FROM emotion_records
    WHERE date_key = ${dateKey}
    LIMIT 1
  `;

  return result.rows[0] ? mapEmotionRecord(result.rows[0]) : null;
}

export async function insertEmotionRecordIfMissing(
  dateKey: string,
  score: number
): Promise<EmotionRecord | null> {
  await ensureEmotionTable();
  const id = randomUUID();
  const result = await getPool().sql<EmotionRecordRow>`
    INSERT INTO emotion_records (id, date_key, score)
    VALUES (${id}, ${dateKey}, ${score})
    ON CONFLICT (date_key) DO NOTHING
    RETURNING id, date_key, score, created_at, updated_at
  `;

  return result.rows[0] ? mapEmotionRecord(result.rows[0]) : null;
}

export async function upsertEmotionRecord(dateKey: string, score: number): Promise<EmotionRecord> {
  await ensureEmotionTable();
  const id = randomUUID();
  const result = await getPool().sql<EmotionRecordRow>`
    INSERT INTO emotion_records (id, date_key, score)
    VALUES (${id}, ${dateKey}, ${score})
    ON CONFLICT (date_key)
    DO UPDATE SET
      score = EXCLUDED.score,
      updated_at = NOW()
    RETURNING id, date_key, score, created_at, updated_at
  `;

  return mapEmotionRecord(result.rows[0]);
}

