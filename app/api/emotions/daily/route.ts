import { NextResponse } from "next/server";
import { getDailyEmotionSeries } from "@/lib/emotions";
import { parseRange } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const range = parseRange(url.searchParams.get("range"));
    const series = await getDailyEmotionSeries(range);

    return NextResponse.json(series);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load daily emotions.";
    const status = message.startsWith("range must") ? 400 : 500;

    return NextResponse.json({ error: message }, { status });
  }
}

