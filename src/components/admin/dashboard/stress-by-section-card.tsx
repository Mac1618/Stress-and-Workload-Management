"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartCard } from "@/components/admin/dashboard/chart-card";
import {
  AXIS_TEXT,
  GRID_COLOR,
  LEVEL_COLOR,
  STRESS_LABEL,
  STRESS_ORDER,
} from "@/components/admin/dashboard/chart-theme";
import type { SectionStressRow } from "@/lib/adviser-dashboard";

const ROW_HEIGHT = 40;
const AXIS_BAND = 32;
const MAX_TICK_CHARS = 22;

function shorten(label: string): string {
  return label.length > MAX_TICK_CHARS ? `${label.slice(0, MAX_TICK_CHARS - 1)}…` : label;
}

export function StressBySectionCard({ rows }: { rows: SectionStressRow[] }) {
  return (
    <ChartCard
      title="Stress by section"
      description="Students per section, by latest check-in."
      table={{
        columns: ["Section", ...STRESS_ORDER.map((l) => STRESS_LABEL[l]), "Total"],
        rows: rows.map((r) => [r.label, ...STRESS_ORDER.map((l) => r[l]), r.total]),
      }}
    >
      {rows.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No approved students in these sections yet.
        </p>
      ) : (
        <div className="space-y-3">
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {STRESS_ORDER.map((level) => (
              <li key={level} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: LEVEL_COLOR[level] }}
                />
                {STRESS_LABEL[level]}
              </li>
            ))}
          </ul>
          {/* The 2px card-colored stroke is the gap between stacked segments. */}
          <div
            className="w-full [&_.recharts-bar-rectangle_path]:stroke-card [&_.recharts-bar-rectangle_path]:[stroke-width:2px]"
            style={{ height: rows.length * ROW_HEIGHT + AXIS_BAND }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={rows}
                layout="vertical"
                barSize={20}
                margin={{ top: 0, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid horizontal={false} stroke={GRID_COLOR} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={AXIS_TEXT}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={150}
                  tickLine={false}
                  axisLine={false}
                  tick={AXIS_TEXT}
                  tickFormatter={shorten}
                />
                <Tooltip
                  cursor={{ fill: "#f1f5f9" }}
                  content={({ active, payload }) => {
                    const row = payload?.[0]?.payload as SectionStressRow | undefined;
                    if (!active || !row) return null;
                    return (
                      <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-sm">
                        <p className="mb-1 font-medium">{row.label}</p>
                        {STRESS_ORDER.map((level) => (
                          <p key={level} className="flex items-center gap-1.5 text-muted-foreground">
                            <span
                              className="h-2 w-2 rounded-sm"
                              style={{ backgroundColor: LEVEL_COLOR[level] }}
                            />
                            {STRESS_LABEL[level]}: {row[level]}
                          </p>
                        ))}
                      </div>
                    );
                  }}
                />
                {STRESS_ORDER.map((level) => (
                  <Bar
                    key={level}
                    dataKey={level}
                    name={STRESS_LABEL[level]}
                    stackId="stress"
                    fill={LEVEL_COLOR[level]}
                    isAnimationActive={false}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </ChartCard>
  );
}
