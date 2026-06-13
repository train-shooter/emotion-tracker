"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { formatShortDateKey } from "@/lib/date";
import type { WeeklyEmotionPoint } from "@/types/emotion";

interface WeeklyChartProps {
  data: WeeklyEmotionPoint[];
}

export function WeeklyChart({ data }: WeeklyChartProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer height="100%" width="100%">
        <LineChart data={data} margin={{ top: 14, right: 12, bottom: 4, left: -20 }}>
          <CartesianGrid stroke="#dbe6e1" strokeDasharray="4 6" vertical={false} />
          <XAxis
            axisLine={false}
            dataKey="weekKey"
            interval="preserveStartEnd"
            minTickGap={20}
            tick={{ fill: "#63716d", fontSize: 12 }}
            tickLine={false}
          />
          <YAxis
            axisLine={false}
            domain={[0, 10]}
            ticks={[0, 2, 4, 6, 8, 10]}
            tick={{ fill: "#63716d", fontSize: 12 }}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              border: "1px solid #dbe6e1",
              borderRadius: 8,
              boxShadow: "0 12px 30px rgba(36, 51, 48, 0.12)"
            }}
            formatter={(value) => [`${value}`, "周平均"]}
            labelFormatter={(_, payload) => {
              const point = payload?.[0]?.payload as WeeklyEmotionPoint | undefined;
              return point
                ? `${formatShortDateKey(point.startDate)} - ${formatShortDateKey(point.endDate)}`
                : "";
            }}
          />
          <Line
            activeDot={{ r: 5, strokeWidth: 0, fill: "#d98673" }}
            dataKey="averageScore"
            dot={{ r: 3, strokeWidth: 0, fill: "#4d8d72" }}
            isAnimationActive={false}
            name="周平均"
            stroke="#4d8d72"
            strokeLinecap="round"
            strokeWidth={3}
            type="monotone"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

