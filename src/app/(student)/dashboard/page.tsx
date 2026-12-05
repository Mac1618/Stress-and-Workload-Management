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
import { CardSkeleton, StatGridSkeleton } from "@/components/shared/skeletons";
import { useAuth } from "@/context/auth-context";
import { useTasks } from "@/context/tasks-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { useStressResults } from "@/context/stress-results-context";
import { countOpenTasks } from "@/lib/workload-level";
import { getTodayIso } from "@/lib/date";
import { stressLevelLabel } from "@/lib/stress-assessment";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const firstName = currentUser?.name.split(" ")[0] ?? "there";
  const { tasks, loading: tasksLoading } = useTasks();
  const {
    computeWorkloadLevel,
    computeCapacityPercent,
    loading: configLoading,
  } = useWorkloadConfig();
  const { history, latest, loading: stressLoading } = useStressResults();

  const loading = tasksLoading || configLoading || stressLoading;
  const todayIso = getTodayIso();
  const openTaskCount = countOpenTasks(tasks);
  const workloadLevel = computeWorkloadLevel(openTaskCount);
  const capacityPercent = computeCapacityPercent(openTaskCount);
  // No level until the score ranges are set, so fall back to the score itself.
  const stressValue = !latest
    ? "Not assessed"
    : latest.level
      ? stressLevelLabel(latest.level)
      : `${latest.score} / 100`;
  const stressSublabel = !latest
    ? "Take your first assessment"
    : latest.level
      ? `Score ${latest.score} / 100, latest assessment`
      : "Latest score, no level yet";

  const tasksToday = tasks.filter((t) => t.dueDate === todayIso);
  const tasksTodayCompleted = tasksToday.filter((t) => t.status === "Completed").length;
  const openTasks = tasks.filter((t) => t.status !== "Completed");
  const upcoming = [...openTasks]
    .filter((t) => t.dueDate >= todayIso)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);
  const scheduleToday = [...tasksToday].sort((a, b) => a.dueTime.localeCompare(b.dueTime));

  const header = (
    <PageHeader
      title={`${getGreeting()}, ${firstName}! 👋`}
      subtitle="Stay organized, balance your workload, and take care of your well-being."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <StatGridSkeleton />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <CardSkeleton bodyClassName="h-56" />
          <CardSkeleton bodyClassName="h-56" />
          <CardSkeleton bodyClassName="h-56" />
        </div>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <CardSkeleton bodyClassName="h-40" />
          <CardSkeleton bodyClassName="h-40" />
          <CardSkeleton bodyClassName="h-40" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Tasks Today"
          value={tasksToday.length}
          sublabel={`${tasksTodayCompleted} Completed`}
          icon={ClipboardList}
          cardClassName="bg-emerald-50"
          iconWrapClassName="bg-emerald-100"
          iconClassName="text-emerald-600"
        />
        <StatCard
          label="Pending Tasks"
          value={openTasks.length}
          sublabel="Not yet completed"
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
          value={stressValue}
          sublabel={stressSublabel}
          icon={Smile}
          cardClassName="bg-violet-50"
          iconWrapClassName="bg-violet-100"
          iconClassName="text-violet-600"
          valueClassName="text-violet-700"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <TodaysScheduleCard tasks={scheduleToday} />
        <TasksOverviewCard tasks={tasks} />
        <StressCheckinCard history={history} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <QuickActionsCard />
        <UpcomingDeadlinesCard tasks={upcoming} />
        <ProgressCard />
      </div>
    </div>
  );
}
