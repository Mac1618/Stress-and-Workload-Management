"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LegendDonutItem {
  label: string;
  value: number;
  percent: number;
  color: string;
}

interface LegendDonutCardProps {
  title: string;
  items: LegendDonutItem[];
  total: number;
}

export function LegendDonutCard({ title, items, total }: LegendDonutCardProps) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-6">
        <div className="relative h-36 w-36 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={items}
                dataKey="value"
                nameKey="label"
                innerRadius={44}
                outerRadius={64}
                paddingAngle={2}
                strokeWidth={0}
              >
                {items.map((entry) => (
                  <Cell key={entry.label} fill={entry.color} />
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
          {items.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between text-sm"
            >
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>
              <span className="font-medium text-muted-foreground">
                {item.percent}% ({item.value})
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
