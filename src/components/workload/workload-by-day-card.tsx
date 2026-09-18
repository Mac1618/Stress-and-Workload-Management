"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WorkloadByDayItem } from "@/lib/workload";

export function WorkloadByDayCard({ data }: { data: WorkloadByDayItem[] }) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">Workload by Day (Estimated Time)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="day"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12, fill: "#64748b" }}
                label={{
                  value: "Hours",
                  angle: -90,
                  position: "insideLeft",
                  style: { fontSize: 12, fill: "#64748b" },
                }}
              />
              <Bar dataKey="hours" fill="#7c6ef2" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
