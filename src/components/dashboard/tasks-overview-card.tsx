"use client";

import Link from "next/link";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStatusBreakdown } from "@/lib/workload";
import type { Task } from "@/types/task";

export function TasksOverviewCard({ tasks }: { tasks: Task[] }) {
  const breakdown = getStatusBreakdown(tasks);
  const total = tasks.length;
  const completed = breakdown.find((item) => item.label === "Completed")?.value ?? 0;
  const completedPercent = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Recharts renders nothing for an all-zero pie, so show a single grey ring
  // as the empty state instead of a blank hole in the card.
  const chartData =
    total === 0
      ? [{ label: "No tasks", value: 1, color: "#e2e8f0" }]
      : breakdown.filter((item) => item.value > 0);

  return (
    <Card className="gap-4">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Tasks Overview</CardTitle>
        <Link
          href="/my-tasks"
          className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:underline"
        >
          View all tasks
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center gap-6">
          <div className="relative h-36 w-36 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={44}
                  outerRadius={64}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{total}</span>
              <span className="text-[11px] text-muted-foreground">Total Tasks</span>
            </div>
          </div>

          <ul className="flex-1 space-y-2.5">
            {breakdown.map((entry) => (
              <li key={entry.label} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.label}
                </span>
                <span className="font-medium text-muted-foreground">
                  {entry.value} ({total === 0 ? 0 : entry.percent}%)
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4">
          <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
          <div>
            <p className="text-sm font-semibold text-blue-900">
              {total === 0 ? "Nothing on your plate" : "Keep going!"}
            </p>
            <p className="text-xs text-blue-700">
              {total === 0
                ? "Add your first task to start tracking your workload."
                : `${completedPercent}% of your tasks are already completed.`}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
