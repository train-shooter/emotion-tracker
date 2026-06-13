"use client";

import { useEffect, useState } from "react";
import { CalendarDays, LineChart as LineChartIcon } from "lucide-react";
import { DailyChart } from "@/components/daily-chart";
import { WeeklyChart } from "@/components/weekly-chart";
import type { DailyEmotionPoint, WeeklyEmotionPoint } from "@/types/emotion";

type ViewMode = "daily" | "weekly";

interface ErrorResponse {
  error?: string;
}

export function TrendsDashboard() {
  const [mode, setMode] = useState<ViewMode>("daily");
  const [dailyData, setDailyData] = useState<DailyEmotionPoint[]>([]);
  const [weeklyData, setWeeklyData] = useState<WeeklyEmotionPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const [dailyResponse, weeklyResponse] = await Promise.all([
          fetch("/api/emotions/daily?range=30", { cache: "no-store" }),
          fetch("/api/emotions/weekly", { cache: "no-store" })
        ]);

        const dailyJson = (await dailyResponse.json()) as DailyEmotionPoint[] | ErrorResponse;
        const weeklyJson = (await weeklyResponse.json()) as WeeklyEmotionPoint[] | ErrorResponse;

        if (!dailyResponse.ok) {
          throw new Error("error" in dailyJson ? dailyJson.error : "近 30 天数据加载失败");
        }

        if (!weeklyResponse.ok) {
          throw new Error("error" in weeklyJson ? weeklyJson.error : "周平均数据加载失败");
        }

        if (!ignore) {
          setDailyData(Array.isArray(dailyJson) ? dailyJson : []);
          setWeeklyData(Array.isArray(weeklyJson) ? weeklyJson : []);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(loadError instanceof Error ? loadError.message : "趋势数据加载失败");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => {
      ignore = true;
    };
  }, []);

  const activeDataLength = mode === "daily" ? dailyData.length : weeklyData.length;

  return (
    <section className="flex flex-1 flex-col gap-8">
      <div className="space-y-3">
        <p className="text-sm font-medium text-leaf">趋势图表</p>
        <h1 className="text-3xl font-semibold tracking-normal text-ink sm:text-4xl">情绪走势</h1>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-lg border border-line bg-white/72 p-1">
        <button
          className={`flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition ${
            mode === "daily" ? "bg-leaf text-white shadow-sm" : "text-ink/62 hover:bg-mist"
          }`}
          onClick={() => setMode("daily")}
          type="button"
        >
          <CalendarDays aria-hidden="true" className="h-4 w-4" />
          近 30 天
        </button>
        <button
          className={`flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition ${
            mode === "weekly" ? "bg-leaf text-white shadow-sm" : "text-ink/62 hover:bg-mist"
          }`}
          onClick={() => setMode("weekly")}
          type="button"
        >
          <LineChartIcon aria-hidden="true" className="h-4 w-4" />
          周平均
        </button>
      </div>

      <div className="rounded-lg border border-line bg-white/84 p-4 shadow-soft sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-ink">
              {mode === "daily" ? "近 30 天情绪分数" : "所有周的周内平均"}
            </h2>
            <p className="mt-1 text-sm text-ink/56">纵轴固定为 0 到 10</p>
          </div>
        </div>

        {loading ? <ChartPlaceholder text="加载中" /> : null}
        {!loading && error ? <ChartPlaceholder text={error} tone="error" /> : null}
        {!loading && !error && activeDataLength === 0 ? (
          <ChartPlaceholder text="还没有情绪记录。先从今天开始记录吧。" />
        ) : null}
        {!loading && !error && activeDataLength > 0 && mode === "daily" ? (
          <DailyChart data={dailyData} />
        ) : null}
        {!loading && !error && activeDataLength > 0 && mode === "weekly" ? (
          <WeeklyChart data={weeklyData} />
        ) : null}
      </div>
    </section>
  );
}

function ChartPlaceholder({ text, tone = "normal" }: { text: string; tone?: "normal" | "error" }) {
  return (
    <div
      className={`flex h-72 items-center justify-center rounded-lg border border-dashed px-6 text-center text-sm ${
        tone === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-line bg-mist/40 text-ink/58"
      }`}
    >
      {text}
    </div>
  );
}

