import { NextResponse } from "next/server";
import { getTodayEmotion, saveTodayEmotion } from "@/lib/emotions";
import { parseEmotionScore } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const today = await getTodayEmotion();
    return NextResponse.json(today);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load today's emotion." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const score = parseEmotionScore(
      typeof body === "object" && body !== null && "score" in body ? body.score : undefined
    );
    const record = await saveTodayEmotion(score);

    return NextResponse.json({
      dateKey: record.dateKey,
      score: record.score
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save today's emotion.";
    const status = message.startsWith("score must") ? 400 : 500;

    return NextResponse.json({ error: message }, { status });
  }
}

