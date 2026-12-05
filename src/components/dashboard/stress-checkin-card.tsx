"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { Line, LineChart, ResponsiveContainer, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateShort } from "@/lib/format";
import { stressLevelLabel } from "@/lib/stress-assessment";
import type { StressResult } from "@/types/stress-result";

const LEVEL_STYLES: Record<NonNullable<StressResult["level"]>, string> = {
  Low: "bg-emerald-100 text-emerald-700",
  Medium: "bg-amber-100 text-amber-700",
  High: "bg-rose-100 text-rose-700",
};

const RECENT_CHECKINS = 6;

export function StressCheckinCard({ history }: { history: StressResult[] }) {
  const latest = history[0] ?? null;
  // history arrives newest-first; the chart reads left-to-right in time.
  const points = history
    .slice(0, RECENT_CHECKINS)
    .map((result) => ({ date: formatDateShort(result.dateIso), value: result.score }))
    .reverse();

  return (
    <Card className="gap-4">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Recent Stress Assessments</CardTitle>
        <Link
          href="/stress-assessment"
          className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:underline"
        >
          View history
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-5">
        {latest ? (
          <>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">{latest.date}</p>
                <p className="text-xs text-muted-foreground">{latest.time}</p>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                  latest.level ? LEVEL_STYLES[latest.level] : "bg-muted text-muted-foreground"
                }`}
              >
                {latest.level ? stressLevelLabel(latest.level) : `Score ${latest.score} / 100`}
              </span>
            </div>

            <div className="flex gap-2">
              <div className="flex flex-col justify-between py-1 text-[11px] text-muted-foreground">
                <span>100</span>
                <span>50</span>
                <span>0</span>
              </div>
              <div className="h-20 flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={points} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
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
              {points.map((point, index) => (
                <span key={`${point.date}-${index}`}>{point.date}</span>
              ))}
            </div>
          </>
        ) : (
          <div className="py-6 text-center">
            <p className="text-sm text-muted-foreground">No check-ins yet.</p>
            <Link
              href="/stress-assessment"
              className="text-sm font-medium text-emerald-600 hover:underline"
            >
              Take your first assessment
            </Link>
          </div>
        )}

        <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4">
          <Heart className="mt-0.5 h-5 w-5 shrink-0 fill-rose-400 text-rose-400" />
          <div>
            <p className="text-sm font-semibold text-amber-900">Tip for You</p>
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
