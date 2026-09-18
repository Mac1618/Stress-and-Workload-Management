import { BarChart3, ListTree } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStressLevelMeta, type StressLevelLabel } from "@/lib/stress-levels";

interface StressSummaryCardsProps {
  score: number;
  level: StressLevelLabel;
  topStressors: string[];
  checkinsThisMonth: number;
}

export function StressSummaryCards({
  score,
  level,
  topStressors,
  checkinsThisMonth,
}: StressSummaryCardsProps) {
  const meta = getStressLevelMeta(level);

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">Your Stress Summary</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border p-4 text-center">
          <p className="text-sm text-muted-foreground">Your Stress Level</p>
          <div className="mt-3 flex flex-col items-center gap-1">
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl ${meta.bgClass}`}
            >
              {meta.emoji}
            </span>
            <p className="mt-1 text-lg font-bold">{level}</p>
            <p className="text-xs text-muted-foreground">Score: {score}/100</p>
          </div>
        </div>

        <div className="rounded-xl border p-4">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <ListTree className="h-4 w-4" />
            Top Stressors
          </p>
          <ul className="mt-3 space-y-2.5">
            {topStressors.map((stressor) => (
              <li key={stressor} className="text-sm">
                {stressor}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border p-4">
          <p className="text-sm text-muted-foreground">Check-in History</p>
          <p className="mt-1 text-sm text-muted-foreground">
            You&apos;ve checked in
          </p>
          <div className="mt-1 flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold">{checkinsThisMonth}</p>
              <p className="text-xs text-muted-foreground">times this month</p>
            </div>
            <BarChart3 className="h-8 w-8 text-indigo-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
