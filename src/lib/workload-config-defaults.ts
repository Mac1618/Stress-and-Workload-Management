import type { WorkloadConfig } from "@/types/workload-config";

export const DEFAULT_SUBJECTS = [
  "General Mathematics",
  "Oral Communication",
  "Practical Research 2",
  "Physical Education",
  "Science",
  "Filipino",
];

export const DEFAULT_TASK_TYPES = [
  "Assignment",
  "Quiz",
  "Project",
  "Presentation",
  "Journal",
  "Report",
  "Activity",
  "Exam",
  "Review",
  "Seatwork",
  "Written Work",
];

export const TASK_TYPE_DEFAULT_HOURS: Record<string, number> = {
  Assignment: 1.5,
  Quiz: 1,
  Project: 3,
  Presentation: 2,
  Journal: 1,
  Report: 2,
  Activity: 1,
  Exam: 2,
  Review: 1,
  Seatwork: 0.5,
  "Written Work": 1.5,
};

export const DEFAULT_WORKLOAD_CONFIG: WorkloadConfig = {
  subjects: DEFAULT_SUBJECTS,
  taskTypes: DEFAULT_TASK_TYPES,
  estimatedTimeOptions: [
    { label: "30 minutes", hours: 0.5 },
    { label: "1 hour", hours: 1 },
    { label: "2 hours", hours: 2 },
    { label: "3+ hours", hours: 3 },
  ],
  thresholds: {
    lowMaxHours: 8,
    mediumMaxHours: 16,
  },
  capacityMaxHours: 30,
};
