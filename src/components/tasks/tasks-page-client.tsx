"use client";

import { useSearchParams } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { TaskStats } from "@/components/tasks/task-stats";
import { TasksTable } from "@/components/tasks/tasks-table";
import { useTasks } from "@/context/tasks-context";

export function TasksPageClient() {
  const { tasks, deleteTask, markComplete } = useTasks();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic Workload Tracker (My Tasks)"
        subtitle="Track, manage, and stay on top of your academic responsibilities."
      />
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
