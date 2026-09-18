"use client";

import { useState } from "react";
import { AlertCircle, BookOpen, CheckCircle2, Frown } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ReportToolbar } from "@/components/shared/report-toolbar";
import { WorkloadStatCard } from "@/components/workload/workload-stat-card";
import { StressOverTimeCard } from "@/components/reports/stress-over-time-card";
import { WorkloadOverTimeCard } from "@/components/reports/workload-over-time-card";
import { StressVsWorkloadCard } from "@/components/reports/stress-vs-workload-card";
import { InsightBanner } from "@/components/reports/insight-banner";
import { useTasks } from "@/context/tasks-context";
import { stressWorkloadTrend } from "@/lib/mock-data";
import {
  getStressLabel,
  getStressSummary,
  getWorkloadSummary,
} from "@/lib/stress-trend";

export default function GraphsReportsPage() {
  const { tasks } = useTasks();
  const [range, setRange] = useState("This Month");

  const stressSummary = getStressSummary(stressWorkloadTrend);
  const workloadSummary = getWorkloadSummary(stressWorkloadTrend);
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const overdue = tasks.filter((t) => t.status === "Overdue").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stress & Workload Graphs"
        subtitle="Visualize your trends and track your progress over time."
      />

      <div className="flex justify-end">
        <ReportToolbar
          value={range}
          onValueChange={setRange}
          options={["This Week", "This Month", "This Year"]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <WorkloadStatCard
          label="Average Stress Level"
          value={`${stressSummary.average} / 5`}
          sublabel={getStressLabel(stressSummary.average)}
          icon={Frown}
          iconWrapClassName="bg-violet-100"
          iconClassName="text-violet-600"
          valueClassName="text-violet-600"
        />
        <WorkloadStatCard
          label="Average Workload"
          value={`${workloadSummary.average}%`}
          sublabel="of Capacity"
          icon={BookOpen}
          iconWrapClassName="bg-emerald-100"
          iconClassName="text-emerald-600"
          valueClassName="text-emerald-600"
        />
        <WorkloadStatCard
          label="Tasks Completed"
          value={completed}
          sublabel="This Month"
          icon={CheckCircle2}
          iconWrapClassName="bg-amber-100"
          iconClassName="text-amber-600"
        />
        <WorkloadStatCard
          label="Overdue Tasks"
          value={overdue}
          sublabel="This Month"
          icon={AlertCircle}
          iconWrapClassName="bg-rose-100"
          iconClassName="text-rose-600"
          valueClassName="text-rose-600"
        />
      </div>

      <StressOverTimeCard data={stressWorkloadTrend} />
      <WorkloadOverTimeCard data={stressWorkloadTrend} />
      <StressVsWorkloadCard data={stressWorkloadTrend} />

      <InsightBanner message="Your stress tends to increase when your workload goes above 75% of your capacity." />
    </div>
  );
}
