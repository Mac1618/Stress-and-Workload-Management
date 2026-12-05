// Pure aggregations behind the adviser dashboard. No React, no Supabase, and
// relative imports only, so `node --test` can run it directly.
import { formatSectionLabel } from "./labels.ts";
import type { Group, StressLevel, StudentRecord, WorkloadLevel } from "../types/group.ts";

/** What the stress assessment saves when no question contributed any points. */
export const NO_STRESSORS_PLACEHOLDER = "No major stressors reported. Nice!";

export const LEVELS = ["Low", "Medium", "High"] as const;

/**
 * A student's stress level from their latest check-in. "Unclassified" means
 * they checked in but the result has no level (the score ranges weren't set);
 * "None" means they have never checked in.
 */
export type CheckInLevel = StressLevel | "Unclassified" | "None";

export type StressCounts = Record<CheckInLevel, number>;
export type WorkloadCounts = Record<WorkloadLevel, number>;

export interface StressHistoryEntry {
  userId: string;
  score: number;
  createdAt: string;
  topStressors: string[];
}

export interface SectionStressRow extends StressCounts {
  label: string;
  total: number;
}

export interface WeeklyStressPoint {
  /** Local date (YYYY-MM-DD) of the week's Monday. */
  weekStart: string;
  average: number | null;
  checkIns: number;
}

export interface GridCell {
  stress: StressLevel;
  workload: WorkloadLevel;
  count: number;
}

/** Approved students only; `grade` null means every grade. */
export function scopeStudents(
  students: StudentRecord[],
  groups: Group[],
  grade: number | null,
): StudentRecord[] {
  const approved = students.filter((s) => s.status === "approved");
  if (grade === null) return approved;
  const sectionIds = new Set(groups.filter((g) => g.gradeLevel === grade).map((g) => g.id));
  return approved.filter((s) => s.groupId !== null && sectionIds.has(s.groupId));
}

export function stressLevelOf(student: StudentRecord): CheckInLevel {
  if (!student.lastCheckInAt) return "None";
  return student.stressLevel ?? "Unclassified";
}

/** Average latest stress score of the students who have checked in, or null. */
export function averageLatestScore(students: StudentRecord[]): number | null {
  const scores = students
    .map((s) => s.stressScore)
    .filter((score): score is number => score !== null);
  if (scores.length === 0) return null;
  return Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length);
}

export function countStress(students: StudentRecord[]): StressCounts {
  const counts: StressCounts = { Low: 0, Medium: 0, High: 0, Unclassified: 0, None: 0 };
  for (const s of students) counts[stressLevelOf(s)] += 1;
  return counts;
}

export function countWorkload(students: StudentRecord[]): WorkloadCounts {
  const counts: WorkloadCounts = { Low: 0, Medium: 0, High: 0 };
  for (const s of students) counts[s.workloadLevel] += 1;
  return counts;
}

/** Students whose latest check-in is older than `days`, or who never checked in. */
export function notCheckedInSince(students: StudentRecord[], now: Date, days: number): number {
  const cutoff = now.getTime() - days * 24 * 60 * 60 * 1000;
  return students.filter(
    (s) => !s.lastCheckInAt || new Date(s.lastCheckInAt).getTime() < cutoff,
  ).length;
}

/** One row per section that has students, in `groups` order, then "Unassigned". */
export function stressBySection(students: StudentRecord[], groups: Group[]): SectionStressRow[] {
  const rowFor = (label: string, members: StudentRecord[]): SectionStressRow => ({
    label,
    ...countStress(members),
    total: members.length,
  });

  const rows = groups
    .map((g) => rowFor(formatSectionLabel(g), students.filter((s) => s.groupId === g.id)))
    .filter((row) => row.total > 0);

  const known = new Set(groups.map((g) => g.id));
  const unassigned = students.filter((s) => s.groupId === null || !known.has(s.groupId));
  if (unassigned.length > 0) rows.push(rowFor("Unassigned", unassigned));
  return rows;
}

function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - daysSinceMonday);
  return d;
}

function toLocalIso(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}

/** Average check-in score per week for the last `weeks` weeks, oldest first. */
export function weeklyAverageStress(
  history: StressHistoryEntry[],
  now: Date,
  weeks: number,
): WeeklyStressPoint[] {
  const thisWeek = startOfWeek(now);
  const buckets = new Map<string, number[]>();
  for (let i = weeks - 1; i >= 0; i -= 1) {
    const start = new Date(thisWeek);
    start.setDate(start.getDate() - 7 * i);
    buckets.set(toLocalIso(start), []);
  }

  for (const entry of history) {
    const scores = buckets.get(toLocalIso(startOfWeek(new Date(entry.createdAt))));
    scores?.push(entry.score);
  }

  return [...buckets.entries()].map(([weekStart, scores]) => ({
    weekStart,
    average:
      scores.length > 0
        ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
        : null,
    checkIns: scores.length,
  }));
}

/** Most-reported stressors, counting each student's latest check-in once. */
export function topStressors(
  history: StressHistoryEntry[],
  limit: number,
): { stressor: string; count: number }[] {
  const latestByUser = new Map<string, StressHistoryEntry>();
  for (const entry of history) {
    const current = latestByUser.get(entry.userId);
    if (!current || entry.createdAt > current.createdAt) latestByUser.set(entry.userId, entry);
  }

  const counts = new Map<string, number>();
  for (const entry of latestByUser.values()) {
    for (const stressor of new Set(entry.topStressors)) {
      if (stressor === NO_STRESSORS_PLACEHOLDER) continue;
      counts.set(stressor, (counts.get(stressor) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .map(([stressor, count]) => ({ stressor, count }))
    .sort((a, b) => b.count - a.count || a.stressor.localeCompare(b.stressor))
    .slice(0, limit);
}

/** 3×3 counts, rows High → Low stress, columns Low → High workload. */
export function stressWorkloadGrid(students: StudentRecord[]): GridCell[] {
  const cells: GridCell[] = [];
  for (const stress of [...LEVELS].reverse()) {
    for (const workload of LEVELS) {
      cells.push({
        stress,
        workload,
        count: students.filter(
          (s) => stressLevelOf(s) === stress && s.workloadLevel === workload,
        ).length,
      });
    }
  }
  return cells;
}

/** 0 means nothing stands out; higher is more urgent. */
export function attentionScore(student: StudentRecord): number {
  return (
    (stressLevelOf(student) === "High" ? 2 : 0) +
    (student.workloadLevel === "High" ? 2 : 0) +
    (student.tasksOverdue > 0 ? 1 : 0)
  );
}

/**
 * High stress, high workload, or overdue tasks — worst first. A "High" with no
 * check-in behind it is the default, not a reading, so it doesn't count.
 */
export function needsAttention(students: StudentRecord[], limit: number): StudentRecord[] {
  return students
    .filter((s) => attentionScore(s) > 0)
    .sort(
      (a, b) =>
        attentionScore(b) - attentionScore(a) ||
        b.tasksOverdue - a.tasksOverdue ||
        a.name.localeCompare(b.name),
    )
    .slice(0, limit);
}
