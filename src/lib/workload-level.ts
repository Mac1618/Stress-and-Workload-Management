// Workload is the number of unfinished tasks (anything not Completed, overdue
// included). Pure and type-only imports, so `node --test` can run it.
import type { WorkloadLevel } from "../types/group.ts";
import type { WorkloadThresholds } from "../types/workload-config.ts";

export function countOpenTasks(tasks: { status: string }[]): number {
  return tasks.filter((t) => t.status !== "Completed").length;
}

export function workloadLevelFor(openTasks: number, thresholds: WorkloadThresholds): WorkloadLevel {
  if (openTasks <= thresholds.lowMaxTasks) return "Low";
  if (openTasks <= thresholds.mediumMaxTasks) return "Medium";
  return "High";
}

export function capacityPercentFor(openTasks: number, capacityMaxTasks: number): number {
  if (capacityMaxTasks <= 0) return 0;
  return Math.min(100, Math.round((openTasks / capacityMaxTasks) * 100));
}

const unit = (n: number) => (n === 1 ? "task" : "tasks");

/** "0–3 tasks", "4–6 tasks", "7 or more tasks" for the given thresholds. */
export function levelRanges(thresholds: WorkloadThresholds): Record<WorkloadLevel, string> {
  const { lowMaxTasks: low, mediumMaxTasks: medium } = thresholds;
  return {
    Low: `0–${low} ${unit(low)}`,
    Medium: low + 1 === medium ? `${medium} ${unit(medium)}` : `${low + 1}–${medium} ${unit(medium)}`,
    High: `${medium + 1} or more tasks`,
  };
}
