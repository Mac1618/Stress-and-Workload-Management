export type WorkloadLevel = "Low" | "Medium" | "High";
export type StressLevel = "Low" | "Medium" | "High";

export interface Group {
  id: string;
  name: string;
}

export interface StudentRecord {
  id: string;
  name: string;
  avatarInitials: string;
  groupId: string;
  workloadLevel: WorkloadLevel;
  stressLevel: StressLevel;
  tasksPending: number;
}
