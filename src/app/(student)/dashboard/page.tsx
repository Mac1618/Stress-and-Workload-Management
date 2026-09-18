"use client";

import { BarChart3, ClipboardList, Clock, Smile } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { TodaysScheduleCard } from "@/components/dashboard/todays-schedule-card";
import { TasksOverviewCard } from "@/components/dashboard/tasks-overview-card";
import { StressCheckinCard } from "@/components/dashboard/stress-checkin-card";
import { QuickActionsCard } from "@/components/dashboard/quick-actions-card";
import { UpcomingDeadlinesCard } from "@/components/dashboard/upcoming-deadlines-card";
import { ProgressCard } from "@/components/dashboard/progress-card";
import { WorkloadGateBanner } from "@/components/dashboard/workload-gate-banner";
import { dashboardSummary } from "@/lib/mock-data";
import { useAuth } from "@/context/auth-context";
import { useTasks } from "@/context/tasks-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { useStressResults } from "@/context/stress-results-context";
import { getActiveHours } from "@/lib/workload";
import { getTodayIso } from "@/lib/date";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const firstName = currentUser?.name.split(" ")[0] ?? "there";
  const { tasks } = useTasks();
  const { computeWorkloadLevel, computeCapacityPercent } = useWorkloadConfig();
  const { latest, hasCompletedOn } = useStressResults();

  const activeHours = getActiveHours(tasks);
  const workloadLevel = computeWorkloadLevel(activeHours);
  const capacityPercent = computeCapacityPercent(activeHours);
  const stressLevel = latest?.level ?? "Not Assessed";
  const showWorkloadGate = workloadLevel === "High" && !hasCompletedOn(getTodayIso());

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${getGreeting()}, ${firstName}! 👋`}
        subtitle="Stay organized, balance your workload, and take care of your well-being."
      />

      {showWorkloadGate ? <WorkloadGateBanner /> : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tasks Today"
          value={dashboardSummary.tasksToday}
          sublabel={`${dashboardSummary.tasksTodayCompleted} Completed`}
          icon={ClipboardList}
          cardClassName="bg-emerald-50"
          iconWrapClassName="bg-emerald-100"
          iconClassName="text-emerald-600"
        />
        <StatCard
          label="Pending Tasks"
          value={dashboardSummary.pendingTasks}
          sublabel="Due Soon"
          icon={Clock}
          cardClassName="bg-amber-50"
          iconWrapClassName="bg-amber-100"
          iconClassName="text-amber-600"
        />
        <StatCard
          label="Workload Level"
          value={workloadLevel}
          sublabel={`${capacityPercent}% of Capacity`}
          icon={BarChart3}
          cardClassName="bg-blue-50"
          iconWrapClassName="bg-blue-100"
          iconClassName="text-blue-600"
          valueClassName="text-blue-700"
        />
        <StatCard
          label="Stress Level"
          value={stressLevel}
          sublabel="Your average stress"
          icon={Smile}
          cardClassName="bg-violet-50"
          iconWrapClassName="bg-violet-100"
          iconClassName="text-violet-600"
          valueClassName="text-violet-700"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <TodaysScheduleCard />
        <TasksOverviewCard />
        <StressCheckinCard />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <QuickActionsCard />
        <UpcomingDeadlinesCard />
        <ProgressCard />
      </div>
    </div>
  );
}
