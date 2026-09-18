"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { stressCheckinHistory } from "@/lib/mock-data";

export function StressCheckinCard() {
  return (
    <Card className="gap-4">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Recent Stress Check-in</CardTitle>
        <Link
          href="/stress-assessment"
          className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:underline"
        >
          View history
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">May 12, 2025</p>
            <p className="text-xs text-muted-foreground">8:30 AM</p>
          </div>
          <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
            Moderate
          </span>
        </div>

        <div className="flex gap-2">
          <div className="flex flex-col justify-between py-1 text-[11px] text-muted-foreground">
            <span>High</span>
            <span>Moderate</span>
            <span>Low</span>
          </div>
          <div className="h-20 flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={stressCheckinHistory}
                margin={{ top: 4, right: 8, bottom: 0, left: 8 }}
              >
                <YAxis domain={[0, 100]} hide />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#f59e0b", strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="flex justify-between pl-8 text-[11px] text-muted-foreground">
          {stressCheckinHistory.map((point) => (
            <span key={point.date}>{point.date}</span>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4">
          <Heart className="mt-0.5 h-5 w-5 shrink-0 fill-rose-400 text-rose-400" />
          <div>
            <p className="text-sm font-semibold text-amber-900">
              Tip for You
            </p>
            <p className="text-xs text-amber-800">
              Take short breaks, breathe, and be kind to yourself. You&apos;re
              doing great! 🌱
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
