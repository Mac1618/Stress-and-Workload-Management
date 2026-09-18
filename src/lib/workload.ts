import { getSubjectMeta } from "@/lib/subject-meta";
import type { Task } from "@/types/task";

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface SubjectBreakdownItem {
  subject: string;
  count: number;
  percent: number;
  color: string;
}

export function getSubjectBreakdown(tasks: Task[]): SubjectBreakdownItem[] {
  const total = tasks.length || 1;
  const counts = new Map<string, number>();

  for (const task of tasks) {
    counts.set(task.subject, (counts.get(task.subject) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([subject, count]) => ({
      subject,
      count,
      percent: Math.round((count / total) * 100),
      color: getSubjectMeta(subject).chartColor,
    }))
    .sort((a, b) => b.count - a.count);
}

export interface StatusBreakdownItem {
  label: string;
  value: number;
  percent: number;
  color: string;
}

export function getStatusBreakdown(tasks: Task[]): StatusBreakdownItem[] {
  const total = tasks.length || 1;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const overdue = tasks.filter((t) => t.status === "Overdue").length;

  return [
    { label: "Completed", value: completed, color: "#22c55e" },
    { label: "In Progress", value: inProgress, color: "#3b82f6" },
    { label: "Pending", value: pending, color: "#f59e0b" },
    { label: "Overdue", value: overdue, color: "#ef4444" },
  ].map((item) => ({ ...item, percent: Math.round((item.value / total) * 100) }));
}

export interface WorkloadByDayItem {
  day: string;
  hours: number;
}

export function getWorkloadByDay(tasks: Task[]): WorkloadByDayItem[] {
  const hoursByDay = new Array(7).fill(0);

  for (const task of tasks) {
    const [year, month, day] = task.dueDate.split("-").map(Number);
    const weekday = new Date(year, month - 1, day).getDay();
    const index = weekday === 0 ? 6 : weekday - 1;
    hoursByDay[index] += task.estimatedHours;
  }

  return WEEKDAY_LABELS.map((day, index) => ({
    day,
    hours: Math.round(hoursByDay[index] * 10) / 10,
  }));
}

export function getActiveHours(tasks: Task[]): number {
  return tasks
    .filter((t) => t.status !== "Completed")
    .reduce((sum, t) => sum + t.estimatedHours, 0);
}
