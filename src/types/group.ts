import type { AccountStatus } from "@/types/auth";

export type WorkloadLevel = "Low" | "Medium" | "High";
export type StressLevel = "Low" | "Medium" | "High";

export interface Group {
  id: string;
  name: string;
  // 7–12; null only for older sections whose name didn't follow
  // "Grade N - X" when migration 0003 converted them.
  gradeLevel: number | null;
}

export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  // null means "not assigned to any section yet" — there is no placeholder
  // group row for this (see migration 0002).
  groupId: string | null;
  status: AccountStatus;
  registeredOn: string;
  workloadLevel: WorkloadLevel;
  // From the latest check-in. Null when there's no check-in yet, or when that
  // check-in was taken before the score ranges were set (no level, just a score).
  stressLevel: StressLevel | null;
  /** Latest overall stress score, 0–100; null before the first check-in. */
  stressScore: number | null;
  lastCheckInAt: string | null;
  tasksPending: number;
  tasksOverdue: number;
  tasksCompleted: number;
}
