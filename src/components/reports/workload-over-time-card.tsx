"use client";

import {
  Area,
  AreaChart,
  ReferenceLine,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendSummaryPanel } from "@/components/reports/trend-summary-panel";
import { getWorkloadSummary, type TrendPoint } from "@/lib/stress-trend";

export function WorkloadOverTimeCard({ data }: { data: TrendPoint[] }) {
  const summary = getWorkloadSummary(data);

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">
          Workload Over Time (% of Capacity)
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row">
        <div className="h-64 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="workloadFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                tickFormatter={(value) => `${value}%`}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
              />
              <ReferenceLine
                y={90}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{
                  value: "High Workload (90%)",
                  position: "insideTopRight",
                  fill: "#ef4444",
                  fontSize: 11,
                }}
              />
              <Area
                type="monotone"
                dataKey="workload"
                stroke="#3b82f6"
                strokeWidth={2.5}
                fill="url(#workloadFill)"
                dot={{ r: 3, fill: "#3b82f6", strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <TrendSummaryPanel
          highest={`${summary.highest}%`}
          highestDate={summary.highestDate}
          lowest={`${summary.lowest}%`}
          lowestDate={summary.lowestDate}
          average={`${summary.average}%`}
          highestClassName="text-rose-600"
          lowestClassName="text-emerald-600"
          averageClassName="text-blue-600"
        />
      </CardContent>
    </Card>
  );
}
