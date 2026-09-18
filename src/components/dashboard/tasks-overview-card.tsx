"use client";

import Link from "next/link";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { tasksOverview } from "@/lib/mock-data";

const chartData = [
  { name: "Completed", value: tasksOverview.completed, color: "#22c55e" },
  { name: "In Progress", value: tasksOverview.inProgress, color: "#3b82f6" },
  { name: "Pending", value: tasksOverview.pending, color: "#f59e0b" },
  { name: "Not Started", value: tasksOverview.notStarted, color: "#cbd5e1" },
];

const total = chartData.reduce((sum, item) => sum + item.value, 0);

export function TasksOverviewCard() {
  const completedPercent = Math.round(
    (tasksOverview.completed / total) * 100,
  );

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
                  nameKey="name"
                  innerRadius={44}
                  outerRadius={64}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{total}</span>
              <span className="text-[11px] text-muted-foreground">
                Total Tasks
              </span>
            </div>
          </div>

          <ul className="flex-1 space-y-2.5">
            {chartData.map((entry) => (
              <li
                key={entry.name}
                className="flex items-center justify-between text-sm"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}
                </span>
                <span className="font-medium text-muted-foreground">
                  {entry.value} ({Math.round((entry.value / total) * 100)}%)
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4">
          <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
          <div>
            <p className="text-sm font-semibold text-blue-900">
              Keep going!
            </p>
            <p className="text-xs text-blue-700">
              {completedPercent}% of your tasks are already completed.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
