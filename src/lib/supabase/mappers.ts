import type { Task, TaskPriority, TaskStatus } from "@/types/task";
import type { Notification, NotificationType } from "@/types/notification";
import type { StressResult } from "@/types/stress-result";
import type { WorkloadConfig } from "@/types/workload-config";
import type { RecommendationCondition, RecommendationNode } from "@/types/recommendation";
import type { Group } from "@/types/group";
import type { AccountStatus, AppUser, Role } from "@/types/auth";
import { DEFAULT_WORKLOAD_CONFIG } from "@/lib/workload-config-defaults";

export interface TaskRow {
  id: string;
  title: string;
  description: string;
  subject: string;
  task_type: string;
  due_date: string;
  due_time: string;
  created_date: string;
  estimated_hours: number;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
}

export function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    subject: row.subject,
    taskType: row.task_type,
    dueDate: row.due_date,
    dueTime: row.due_time,
    createdDate: row.created_date,
    estimatedHours: row.estimated_hours,
    priority: row.priority,
    status: row.status,
    progress: row.progress,
  };
}

export interface NotificationRow {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  href: string;
  read: boolean;
  created_at: string;
}

export function formatNotificationTimestamp(createdAt: string): string {
  const created = new Date(createdAt);
  const now = new Date();
  const time = created.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  if (isSameDay(created, now)) return `Today, ${time}`;
  if (isSameDay(created, yesterday)) return `Yesterday, ${time}`;
  return created.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function rowToNotification(row: NotificationRow): Notification {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    description: row.description,
    href: row.href,
    read: row.read,
    timestamp: formatNotificationTimestamp(row.created_at),
  };
}

export interface StressResultRow {
  id: string;
  score: number;
  level: "Low" | "Medium" | "High" | null;
  top_stressors: string[];
  created_at: string;
  // Added in migration 0008; null for check-ins from the old questionnaire.
  emotional_score?: number | null;
  physical_score?: number | null;
  cognitive_score?: number | null;
}

export function rowToStressResult(row: StressResultRow): StressResult {
  const created = new Date(row.created_at);
  const yyyy = created.getFullYear();
  const mm = String(created.getMonth() + 1).padStart(2, "0");
  const dd = String(created.getDate()).padStart(2, "0");
  return {
    id: row.id,
    score: row.score,
    level: row.level,
    topStressors: row.top_stressors,
    dimensions:
      row.emotional_score != null && row.physical_score != null && row.cognitive_score != null
        ? {
            emotional: row.emotional_score,
            physical: row.physical_score,
            cognitive: row.cognitive_score,
          }
        : null,
    dateIso: `${yyyy}-${mm}-${dd}`,
    date: created.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    time: created.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

export interface WorkloadConfigRow {
  subjects: string[];
  task_types: string[];
  estimated_time_options: { label: string; hours: number }[];
  // Missing until migration 0005 has run; rowToWorkloadConfig falls back to defaults.
  low_max_tasks?: number | null;
  medium_max_tasks?: number | null;
  capacity_max_tasks?: number | null;
}

export function rowToWorkloadConfig(row: WorkloadConfigRow): WorkloadConfig {
  return {
    subjects: row.subjects,
    taskTypes: row.task_types,
    estimatedTimeOptions: row.estimated_time_options,
    thresholds: {
      lowMaxTasks: row.low_max_tasks ?? DEFAULT_WORKLOAD_CONFIG.thresholds.lowMaxTasks,
      mediumMaxTasks: row.medium_max_tasks ?? DEFAULT_WORKLOAD_CONFIG.thresholds.mediumMaxTasks,
    },
    capacityMaxTasks: row.capacity_max_tasks ?? DEFAULT_WORKLOAD_CONFIG.capacityMaxTasks,
  };
}

export interface RecommendationRow {
  id: string;
  title: string;
  description: string;
  workload_condition: RecommendationCondition;
  stress_condition: RecommendationCondition;
  sort_order: number;
}

export function rowToRecommendation(row: RecommendationRow): RecommendationNode {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    workloadCondition: row.workload_condition,
    stressCondition: row.stress_condition,
    order: row.sort_order,
  };
}

export interface GroupRow {
  id: string;
  name: string;
  grade_level: number | null;
}

export function rowToGroup(row: GroupRow): Group {
  return { id: row.id, name: row.name, gradeLevel: row.grade_level };
}

export interface ProfileRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  avatar_initials: string;
  group_id: string | null;
  track: string | null;
  grade_section: string | null;
  bio: string | null;
  member_since: string | null;
  created_at: string;
}

export function rowToAppUser(row: ProfileRow): AppUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    avatarInitials: row.avatar_initials,
  };
}
