"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/admin/dashboard/chart-card";
import {
  ACCENT,
  AXIS_TEXT,
  GRID_COLOR,
  LEVEL_COLOR,
} from "@/components/admin/dashboard/chart-theme";
import type { WeeklyStressPoint } from "@/lib/adviser-dashboard";
import type { StressLevel } from "@/types/group";

interface StressTrendCardProps {
  weeks: WeeklyStressPoint[];
  thresholds: { lowMax: number; mediumMax: number };
  levelOf: (score: number) => StressLevel;
}

function weekLabel(weekStart: string): string {
  const [y, m, d] = weekStart.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function StressTrendCard({ weeks, thresholds, levelOf }: StressTrendCardProps) {
  const data = weeks.map((w) => ({ ...w, label: weekLabel(w.weekStart) }));
  const hasData = weeks.some((w) => w.checkIns > 0);

  return (
    <ChartCard
      title="Average stress score by week"
      description="All check-ins that week, 0–100. Shaded bands are your Low / Medium / High thresholds."
      table={{
        columns: ["Week of", "Average score", "Level", "Check-ins"],
        rows: data.map((w) => [
          w.label,
          w.average ?? "—",
          w.average === null ? "—" : levelOf(w.average),
          w.checkIns,
        ]),
      }}
    >
      {hasData ? (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <ReferenceArea y1={0} y2={thresholds.lowMax} fill={LEVEL_COLOR.Low} fillOpacity={0.07} />
              <ReferenceArea
                y1={thresholds.lowMax}
                y2={thresholds.mediumMax}
                fill={LEVEL_COLOR.Medium}
                fillOpacity={0.07}
              />
              <ReferenceArea
                y1={thresholds.mediumMax}
                y2={100}
                fill={LEVEL_COLOR.High}
                fillOpacity={0.07}
              />
              <CartesianGrid vertical={false} stroke={GRID_COLOR} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tick={AXIS_TEXT}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tickLine={false}
                axisLine={false}
                tick={AXIS_TEXT}
              />
              <Tooltip
                cursor={{ stroke: "#94a3b8", strokeWidth: 1 }}
                content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as (typeof data)[number] | undefined;
                  if (!active || !point) return null;
                  return (
                    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-sm">
                      <p className="font-medium">Week of {point.label}</p>
                      {point.average === null ? (
                        <p className="text-muted-foreground">No check-ins</p>
                      ) : (
                        <p className="text-muted-foreground">
                          Average {point.average} · {levelOf(point.average)} ·{" "}
                          {point.checkIns} check-in{point.checkIns === 1 ? "" : "s"}
                        </p>
                      )}
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="average"
                stroke={ACCENT}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                dot={{ r: 4, fill: ACCENT, stroke: "var(--card)", strokeWidth: 2 }}
                activeDot={{ r: 6, fill: ACCENT, stroke: "var(--card)", strokeWidth: 2 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No check-ins in the last {weeks.length} weeks.
        </p>
      )}
    </ChartCard>
  );
}
