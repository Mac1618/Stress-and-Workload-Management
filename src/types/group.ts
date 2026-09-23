import type { AccountStatus } from "@/types/auth";

export type WorkloadLevel = "Low" | "Medium" | "High";
export type StressLevel = "Low" | "Medium" | "High";

export interface Group {
  id: string;
  name: string;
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
  stressLevel: StressLevel;
  tasksPending: number;
}
