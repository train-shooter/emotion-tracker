import { NextResponse } from "next/server";
import { getWeeklyEmotionSeries } from "@/lib/emotions";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const series = await getWeeklyEmotionSeries();
    return NextResponse.json(series);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load weekly emotions." },
      { status: 500 }
    );
  }
}

