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
import { getStressLabel, getStressSummary, type TrendPoint } from "@/lib/stress-trend";

export function StressOverTimeCard({ data }: { data: TrendPoint[] }) {
  const summary = getStressSummary(data);

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">Stress Level Over Time</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row">
        <div className="h-64 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <ReferenceArea y1={4} y2={5} fill="#ef4444" fillOpacity={0.08} />
              <ReferenceArea y1={2} y2={4} fill="#f59e0b" fillOpacity={0.08} />
              <ReferenceArea y1={1} y2={2} fill="#22c55e" fillOpacity={0.08} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[1, 5]}
                ticks={[1, 2, 3, 4, 5]}
                tickFormatter={(value) =>
                  ({ 1: "1", 2: "2", 3: "3", 4: "4", 5: "5" })[value as number] ?? ""
                }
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
          averageSublabel={getStressLabel(summary.average)}
        />
      </CardContent>
    </Card>
  );
}
