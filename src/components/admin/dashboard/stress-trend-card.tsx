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
import { stressLevelLabel, type StressRanges } from "@/lib/stress-assessment";
import type { StressLevel } from "@/types/group";

interface StressTrendCardProps {
  weeks: WeeklyStressPoint[];
  /** Null until the score ranges are set: no shaded bands, no levels. */
  ranges: StressRanges | null;
  levelOf: (score: number) => StressLevel | null;
}

function weekLabel(weekStart: string): string {
  const [y, m, d] = weekStart.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function StressTrendCard({ weeks, ranges, levelOf }: StressTrendCardProps) {
  const data = weeks.map((w) => ({ ...w, label: weekLabel(w.weekStart) }));
  const hasData = weeks.some((w) => w.checkIns > 0);
  const levelText = (score: number) => {
    const level = levelOf(score);
    return level ? stressLevelLabel(level) : "—";
  };

  return (
    <ChartCard
      title="Average stress score by week"
      description={
        ranges
          ? "All check-ins that week, 0–100. Shaded bands are the Low / Moderate / High ranges."
          : "All check-ins that week, 0–100. Levels appear once the score ranges are set."
      }
      table={{
        columns: ["Week of", "Average score", "Level", "Check-ins"],
        rows: data.map((w) => [
          w.label,
          w.average ?? "—",
          w.average === null ? "—" : levelText(w.average),
          w.checkIns,
        ]),
      }}
    >
      {hasData ? (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              {ranges ? (
                <>
                  <ReferenceArea y1={0} y2={ranges.lowMax} fill={LEVEL_COLOR.Low} fillOpacity={0.07} />
                  <ReferenceArea
                    y1={ranges.lowMax}
                    y2={ranges.mediumMax}
                    fill={LEVEL_COLOR.Medium}
                    fillOpacity={0.07}
                  />
                  <ReferenceArea
                    y1={ranges.mediumMax}
                    y2={100}
                    fill={LEVEL_COLOR.High}
                    fillOpacity={0.07}
                  />
                </>
              ) : null}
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
                          Average {point.average}
                          {levelOf(point.average) ? ` · ${levelText(point.average)}` : ""} ·{" "}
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
