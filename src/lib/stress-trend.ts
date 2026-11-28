// Relative value import so `node --test` can load this file (see exports.ts).
import { formatDateShort } from "./format.ts";
import type { StressResult } from "@/types/stress-result";
import type { Task } from "@/types/task";

export interface TrendPoint {
  date: string;
  stress: number;
  workload: number;
}

export interface TrendSummary {
  average: number;
  highest: number;
  highestDate: string;
  lowest: number;
  lowestDate: string;
}

const EMPTY_SUMMARY: TrendSummary = {
  average: 0,
  highest: 0,
  highestDate: "—",
  lowest: 0,
  lowestDate: "—",
};

function summarize(
  data: TrendPoint[],
  key: "stress" | "workload",
  decimals: number,
): TrendSummary {
  if (data.length === 0) return EMPTY_SUMMARY;

  const values = data.map((point) => point[key]);
  const factor = 10 ** decimals;
  const average =
    Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * factor) /
    factor;

  let highestIndex = 0;
  let lowestIndex = 0;
  values.forEach((value, index) => {
    if (value > values[highestIndex]) highestIndex = index;
    if (value < values[lowestIndex]) lowestIndex = index;
  });

  return {
    average,
    highest: values[highestIndex],
    highestDate: data[highestIndex].date,
    lowest: values[lowestIndex],
    lowestDate: data[lowestIndex].date,
  };
}

export function getStressSummary(data: TrendPoint[]): TrendSummary {
  return summarize(data, "stress", 1);
}

export function getWorkloadSummary(data: TrendPoint[]): TrendSummary {
  return summarize(data, "workload", 0);
}

export function getStressLabel(average: number): string {
  if (average < 2) return "Low";
  if (average < 4) return "Moderate";
  return "High";
}

// How loaded the student was on a given day: every task that had been created
// but was not yet past its due date counts toward that day's plate. Tasks
// carry no completion timestamp, so this measures what was *assigned*, which
// is the honest reading of the data we store.
export function workloadPercentOn(tasks: Task[], dateIso: string, capacityMaxTasks: number): number {
  const count = tasks.filter(
    (task) => task.createdDate <= dateIso && task.dueDate >= dateIso,
  ).length;
  if (capacityMaxTasks <= 0) return 0;
  return Math.min(100, Math.round((count / capacityMaxTasks) * 100));
}

// One point per day the student checked in, oldest first. Stress is rescaled
// from the stored 0-100 score to the 0-5 scale the charts label.
export function buildTrendPoints(
  history: StressResult[],
  tasks: Task[],
  capacityMaxTasks: number,
): TrendPoint[] {
  const latestPerDay = new Map<string, StressResult>();
  // history is newest-first, so the first entry seen for a day is that day's
  // most recent check-in.
  for (const result of history) {
    if (!latestPerDay.has(result.dateIso)) latestPerDay.set(result.dateIso, result);
  }

  return Array.from(latestPerDay.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dateIso, result]) => ({
      date: formatDateShort(dateIso),
      stress: Math.round((result.score / 20) * 10) / 10,
      workload: workloadPercentOn(tasks, dateIso, capacityMaxTasks),
    }));
}
