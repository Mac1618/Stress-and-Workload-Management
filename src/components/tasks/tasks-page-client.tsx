"use client";

import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { TaskStats } from "@/components/tasks/task-stats";
import { TasksTable } from "@/components/tasks/tasks-table";
import { StatGridSkeleton, TableSkeleton } from "@/components/shared/skeletons";
import { useTasks } from "@/context/tasks-context";

export function TasksPageClient() {
  const { tasks, loading, deleteTask, markComplete } = useTasks();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";

  const header = (
    <PageHeader
      title="Academic Workload Tracker (My Tasks)"
      subtitle="Track, manage, and stay on top of your academic responsibilities."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <StatGridSkeleton />
        <TableSkeleton rows={6} columns={6} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}
      <TaskStats tasks={tasks} />
      <TasksTable
        tasks={tasks}
        onDelete={deleteTask}
        onMarkComplete={markComplete}
        initialSearch={initialSearch}
      />
    </div>
  );
}
