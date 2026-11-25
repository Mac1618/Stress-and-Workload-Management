"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, ClipboardList, Clock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ReportToolbar } from "@/components/shared/report-toolbar";
import { WorkloadStatCard } from "@/components/workload/workload-stat-card";
import { LegendDonutCard } from "@/components/workload/legend-donut-card";
import { WorkloadByDayCard } from "@/components/workload/workload-by-day-card";
import { ProductivityInsightsCard } from "@/components/workload/productivity-insights-card";
import { InsightsSummaryCard } from "@/components/workload/insights-summary-card";
import { CardSkeleton, StatGridSkeleton } from "@/components/shared/skeletons";
import { useTasks } from "@/context/tasks-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { getStatusBreakdown, getSubjectBreakdown, getWorkloadByDay } from "@/lib/workload";
import { countOpenTasks } from "@/lib/workload-level";

export default function WorkloadAnalysisPage() {
  const { tasks, loading: tasksLoading } = useTasks();
  const {
    computeWorkloadLevel,
    computeCapacityPercent,
    loading: configLoading,
  } = useWorkloadConfig();
  const [range, setRange] = useState("This Week");

  const loading = tasksLoading || configLoading;

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const overdue = tasks.filter((t) => t.status === "Overdue").length;
  const completedPercent = total === 0 ? 0 : Math.round((completed / total) * 100);
  const pendingPercent = total === 0 ? 0 : Math.round((pending / total) * 100);
  const overduePercent = total === 0 ? 0 : Math.round((overdue / total) * 100);

  const subjectBreakdown = getSubjectBreakdown(tasks).map((item) => ({
    label: item.subject,
    value: item.count,
    percent: item.percent,
    color: item.color,
  }));
  const statusBreakdown = getStatusBreakdown(tasks);
  const workloadByDay = getWorkloadByDay(tasks);

  const openTaskCount = countOpenTasks(tasks);
  const workloadLevel = computeWorkloadLevel(openTaskCount);
  const capacityPercent = computeCapacityPercent(openTaskCount);

  const header = (
    <PageHeader
      title="Workload Analysis"
      subtitle="Overview of your academic workload and productivity."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <StatGridSkeleton />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CardSkeleton bodyClassName="h-40" />
          <CardSkeleton bodyClassName="h-40" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CardSkeleton bodyClassName="h-56" />
          <CardSkeleton bodyClassName="h-56" />
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CardSkeleton bodyClassName="h-32" />
          <CardSkeleton bodyClassName="h-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <div className="flex justify-end">
        <ReportToolbar
          value={range}
          onValueChange={setRange}
          options={["This Week", "This Month", "This Year"]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <WorkloadStatCard
          label="Total Tasks"
          value={total}
          sublabel="All Subject Tasks"
          icon={ClipboardList}
          iconWrapClassName="bg-indigo-100"
          iconClassName="text-indigo-600"
        />
        <WorkloadStatCard
          label="Completed Tasks"
          value={completed}
          sublabel={`${completedPercent}% of total`}
          icon={CheckCircle2}
          iconWrapClassName="bg-emerald-100"
          iconClassName="text-emerald-600"
          valueClassName="text-emerald-600"
        />
        <WorkloadStatCard
          label="Pending Tasks"
          value={pending}
          sublabel={`${pendingPercent}% of total`}
          icon={Clock}
          iconWrapClassName="bg-amber-100"
          iconClassName="text-amber-600"
        />
        <WorkloadStatCard
          label="Overdue Tasks"
          value={overdue}
          sublabel={`${overduePercent}% of total`}
          icon={AlertCircle}
          iconWrapClassName="bg-rose-100"
          iconClassName="text-rose-600"
          valueClassName="text-rose-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LegendDonutCard
          title="Workload by Subject"
          items={subjectBreakdown}
          total={total}
        />
        <LegendDonutCard
          title="Task Status Overview"
          items={statusBreakdown}
          total={total}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WorkloadByDayCard data={workloadByDay} />
        <ProductivityInsightsCard
          completedPercent={completedPercent}
          pendingCount={pending}
          overdueCount={overdue}
        />
      </div>

      <InsightsSummaryCard workloadLevel={workloadLevel} capacityPercent={capacityPercent} />
    </div>
  );
}
