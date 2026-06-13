"use client";

import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { EmotionSlider } from "@/components/emotion-slider";
import { formatDateKeyForDisplay } from "@/lib/date";

interface TodayResponse {
  dateKey: string;
  score: number | null;
  error?: string;
}

const DEFAULT_SCORE = 5;

export function TodayRecorder() {
  const [dateKey, setDateKey] = useState<string>("");
  const [score, setScore] = useState(DEFAULT_SCORE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadToday() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/emotions/today", { cache: "no-store" });
        const data = (await response.json()) as TodayResponse;

        if (!response.ok) {
          throw new Error(data.error ?? "加载失败");
        }

        if (!ignore) {
          setDateKey(data.dateKey);
          setScore(data.score ?? DEFAULT_SCORE);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(loadError instanceof Error ? loadError.message : "加载失败");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadToday();

    return () => {
      ignore = true;
    };
  }, []);

  const displayDate = useMemo(() => {
    return dateKey ? formatDateKeyForDisplay(dateKey) : "东八区日期";
  }, [dateKey]);

  async function saveScore() {
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/emotions/today", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ score })
      });
      const data = (await response.json()) as TodayResponse;

      if (!response.ok) {
        throw new Error(data.error ?? "保存失败");
      }

      setDateKey(data.dateKey);
      setScore(data.score ?? score);
      setMessage("已保存今天的情绪记录");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "保存失败");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="flex flex-1 flex-col justify-center gap-10">
      <div className="space-y-3">
        <p className="text-sm font-medium text-leaf">{displayDate}</p>
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-normal text-ink sm:text-4xl">今天感觉如何？</h1>
          <p className="max-w-lg text-base leading-7 text-ink/64">0 表示非常低落，10 表示非常好。</p>
        </div>
      </div>

      <div className="space-y-8 rounded-lg border border-line bg-white/84 p-6 shadow-soft sm:p-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink/54">当前分数</p>
            <p className="mt-2 text-7xl font-semibold leading-none text-ink">{score}</p>
          </div>
          <p className="pb-2 text-sm font-medium text-coral">{score <= 3 ? "慢慢来" : score >= 8 ? "很不错" : "稳定记录"}</p>
        </div>

        <EmotionSlider disabled={loading || saving} onChange={setScore} value={score} />

        <button
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-leaf px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#427a62] disabled:cursor-not-allowed disabled:opacity-55"
          disabled={loading || saving}
          onClick={saveScore}
          type="button"
        >
          <Save aria-hidden="true" className="h-4 w-4" />
          {saving ? "保存中" : "保存"}
        </button>

        <div aria-live="polite" className="min-h-6 text-sm">
          {message ? <p className="text-leaf">{message}</p> : null}
          {error ? <p className="text-red-600">{error}</p> : null}
        </div>
      </div>
    </section>
  );
}

