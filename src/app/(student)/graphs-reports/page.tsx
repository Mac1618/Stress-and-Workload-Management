"use client";

import { useMemo, useState } from "react";
import { AlertCircle, BookOpen, CheckCircle2, Frown } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { ReportToolbar } from "@/components/shared/report-toolbar";
import { WorkloadStatCard } from "@/components/workload/workload-stat-card";
import { StressOverTimeCard } from "@/components/reports/stress-over-time-card";
import { WorkloadOverTimeCard } from "@/components/reports/workload-over-time-card";
import { StressVsWorkloadCard } from "@/components/reports/stress-vs-workload-card";
import { InsightBanner } from "@/components/reports/insight-banner";
import { CardSkeleton, StatGridSkeleton } from "@/components/shared/skeletons";
import { useTasks } from "@/context/tasks-context";
import { useStressResults } from "@/context/stress-results-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { getTodayIso } from "@/lib/date";
import { useStressConfig } from "@/context/stress-config-context";
import { stressLevelLabel } from "@/lib/stress-assessment";
import {
  buildTrendPoints,
  getStressSummary,
  getWorkloadSummary,
  type TrendPoint,
} from "@/lib/stress-trend";

const RANGES = ["This Week", "This Month", "This Year"] as const;
type Range = (typeof RANGES)[number];

// Inclusive ISO date marking how far back the selected range reaches.
function rangeStartIso(range: Range, todayIso: string): string {
  const [y, m, d] = todayIso.split("-").map(Number);
  const start =
    range === "This Week"
      ? new Date(y, m - 1, d - 6)
      : range === "This Month"
        ? new Date(y, m - 1, 1)
        : new Date(y, 0, 1);
  const yyyy = start.getFullYear();
  const mm = String(start.getMonth() + 1).padStart(2, "0");
  const dd = String(start.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function buildInsight(points: TrendPoint[]): string {
  if (points.length < 3) {
    return "Keep checking in — once you have a few assessments logged, your stress and workload patterns will show up here.";
  }

  const busy = points.filter((p) => p.workload >= 60);
  const calm = points.filter((p) => p.workload < 60);
  if (busy.length === 0 || calm.length === 0) {
    const summary = getStressSummary(points);
    return `Your average stress score this period is ${summary.average} out of 100.`;
  }

  const avg = (list: TrendPoint[]) =>
    list.reduce((sum, p) => sum + p.stress, 0) / list.length;
  const busyAvg = avg(busy);
  const calmAvg = avg(calm);
  const delta = Math.round(busyAvg - calmAvg);

  if (delta >= 6) {
    return `Your stress runs about ${delta} points higher on days your workload is above 60% of capacity.`;
  }
  if (delta <= -6) {
    return `Interestingly, your stress is lower on your busier days — a full schedule seems to suit you.`;
  }
  return "Your stress stays fairly steady regardless of how heavy your workload gets.";
}

export default function GraphsReportsPage() {
  const { tasks, loading: tasksLoading } = useTasks();
  const { history, loading: stressLoading } = useStressResults();
  const { config, loading: configLoading } = useWorkloadConfig();
  const {
    config: stressConfig,
    computeStressLevel,
    loading: stressConfigLoading,
  } = useStressConfig();
  const [range, setRange] = useState<Range>("This Month");

  const loading = tasksLoading || stressLoading || configLoading || stressConfigLoading;

  const todayIso = getTodayIso();
  const startIso = rangeStartIso(range, todayIso);

  const points = useMemo(() => {
    const inRange = history.filter((r) => r.dateIso >= startIso && r.dateIso <= todayIso);
    return buildTrendPoints(inRange, tasks, config.capacityMaxTasks);
  }, [history, tasks, config.capacityMaxTasks, startIso, todayIso]);

  const tasksInRange = tasks.filter((t) => t.dueDate >= startIso && t.dueDate <= todayIso);
  const completed = tasksInRange.filter((t) => t.status === "Completed").length;
  const overdue = tasksInRange.filter((t) => t.status === "Overdue").length;

  const stressSummary = getStressSummary(points);
  const averageLevel = computeStressLevel(stressSummary.average);
  const averageStressSublabel = averageLevel ? stressLevelLabel(averageLevel) : "Out of 100";
  const workloadSummary = getWorkloadSummary(points);
  const hasData = points.length > 0;

  const header = (
    <PageHeader
      title="Stress & Workload Graphs"
      subtitle="Visualize your trends and track your progress over time."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <StatGridSkeleton />
        <CardSkeleton bodyClassName="h-64" />
        <CardSkeleton bodyClassName="h-64" />
        <CardSkeleton bodyClassName="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <div className="flex justify-end">
        <ReportToolbar
          value={range}
          onValueChange={(value) => setRange(value as Range)}
          options={[...RANGES]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <WorkloadStatCard
          label="Average Stress Score"
          value={hasData ? `${stressSummary.average} / 100` : "—"}
          sublabel={hasData ? averageStressSublabel : "No assessments yet"}
          icon={Frown}
          iconWrapClassName="bg-violet-100"
          iconClassName="text-violet-600"
          valueClassName="text-violet-600"
        />
        <WorkloadStatCard
          label="Average Workload"
          value={hasData ? `${workloadSummary.average}%` : "—"}
          sublabel="of Capacity"
          icon={BookOpen}
          iconWrapClassName="bg-emerald-100"
          iconClassName="text-emerald-600"
          valueClassName="text-emerald-600"
        />
        <WorkloadStatCard
          label="Tasks Completed"
          value={completed}
          sublabel={range}
          icon={CheckCircle2}
          iconWrapClassName="bg-amber-100"
          iconClassName="text-amber-600"
        />
        <WorkloadStatCard
          label="Overdue Tasks"
          value={overdue}
          sublabel={range}
          icon={AlertCircle}
          iconWrapClassName="bg-rose-100"
          iconClassName="text-rose-600"
          valueClassName="text-rose-600"
        />
      </div>

      {hasData ? (
        <>
          <StressOverTimeCard data={points} ranges={stressConfig.ranges} />
          <WorkloadOverTimeCard data={points} />
          <StressVsWorkloadCard data={points} />
        </>
      ) : (
        <Card>
          <CardContent className="px-5 py-12 text-center">
            <p className="text-sm font-medium">No data for {range.toLowerCase()} yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Your charts fill in as you complete stress assessments. Take one to
              plot your first point.
            </p>
          </CardContent>
        </Card>
      )}

      <InsightBanner message={buildInsight(points)} />
    </div>
  );
}
