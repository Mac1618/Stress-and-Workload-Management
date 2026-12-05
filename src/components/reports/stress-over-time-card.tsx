"use client";

import {
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendSummaryPanel } from "@/components/reports/trend-summary-panel";
import { getStressSummary, type TrendPoint } from "@/lib/stress-trend";
import { levelFor, stressLevelLabel, type StressRanges } from "@/lib/stress-assessment";

export function StressOverTimeCard({
  data,
  ranges,
}: {
  data: TrendPoint[];
  /** Shaded level bands appear only once the ranges are established. */
  ranges: StressRanges | null;
}) {
  const summary = getStressSummary(data);
  const averageLevel = levelFor(summary.average, ranges);

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">Stress Score Over Time</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row">
        <div className="h-64 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              {ranges ? (
                <>
                  <ReferenceArea y1={ranges.mediumMax} y2={100} fill="#ef4444" fillOpacity={0.08} />
                  <ReferenceArea y1={ranges.lowMax} y2={ranges.mediumMax} fill="#f59e0b" fillOpacity={0.08} />
                  <ReferenceArea y1={0} y2={ranges.lowMax} fill="#22c55e" fillOpacity={0.08} />
                </>
              ) : null}
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
              />
              <Line
                type="monotone"
                dataKey="stress"
                stroke="#7c3aed"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#7c3aed", strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <TrendSummaryPanel
          highest={`${summary.highest}`}
          highestDate={summary.highestDate}
          lowest={`${summary.lowest}`}
          lowestDate={summary.lowestDate}
          average={`${summary.average}`}
          averageSublabel={averageLevel ? stressLevelLabel(averageLevel) : "Out of 100"}
        />
      </CardContent>
    </Card>
  );
}
