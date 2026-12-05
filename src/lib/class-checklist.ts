// Pure helpers behind the adviser's Class Checklist. Relative imports only,
// so `node --test` can run it directly.
import { attentionScore, stressLevelOf } from "./adviser-dashboard.ts";
import { formatSectionLabel } from "./labels.ts";
import type { Group, StudentRecord } from "../types/group.ts";

/** Section filter value for students who aren't in any section. */
export const UNASSIGNED = "unassigned";

export type ChecklistSort = "name" | "stress" | "workload" | "overdue";

export interface ChecklistFilter {
  grade: number | null;
  /** A section id, UNASSIGNED, or null for every section. */
  sectionId: string | null;
  query: string;
  attentionOnly: boolean;
}

export interface SectionSummary {
  students: number;
  highStress: number;
  highWorkload: number;
  overdueTasks: number;
}

export interface SectionBlock {
  id: string;
  label: string;
  students: StudentRecord[];
}

/** Approved students matching every active filter. */
export function filterStudents(
  students: StudentRecord[],
  groups: Group[],
  filter: ChecklistFilter,
): StudentRecord[] {
  const gradeOf = new Map(groups.map((g) => [g.id, g.gradeLevel]));
  const query = filter.query.trim().toLowerCase();

  return students.filter((s) => {
    if (s.status !== "approved") return false;
    if (filter.grade !== null && (s.groupId === null || gradeOf.get(s.groupId) !== filter.grade)) {
      return false;
    }
    if (filter.sectionId === UNASSIGNED && s.groupId !== null) return false;
    if (filter.sectionId && filter.sectionId !== UNASSIGNED && s.groupId !== filter.sectionId) {
      return false;
    }
    if (query && !s.name.toLowerCase().includes(query) && !s.email.toLowerCase().includes(query)) {
      return false;
    }
    if (filter.attentionOnly && attentionScore(s) === 0) return false;
    return true;
  });
}

const LEVEL_RANK = { None: 0, Unclassified: 1, Low: 2, Medium: 3, High: 4 } as const;

/** A sorted copy: worst first for every column except name. */
export function sortStudents(students: StudentRecord[], sort: ChecklistSort): StudentRecord[] {
  const byName = (a: StudentRecord, b: StudentRecord) => a.name.localeCompare(b.name);
  const key: Record<ChecklistSort, (s: StudentRecord) => number> = {
    name: () => 0,
    // Level first, then score (0–100) within a level, so results without a
    // level yet still sort by how stressed the student reported being.
    stress: (s) => LEVEL_RANK[stressLevelOf(s)] * 1000 + (s.stressScore ?? 0),
    workload: (s) => LEVEL_RANK[s.workloadLevel],
    overdue: (s) => s.tasksOverdue,
  };
  return [...students].sort((a, b) => key[sort](b) - key[sort](a) || byName(a, b));
}

/** Sections in list order (empty ones skipped), then "Not in a section". */
export function groupBySection(students: StudentRecord[], groups: Group[]): SectionBlock[] {
  const blocks: SectionBlock[] = groups
    .map((g) => ({
      id: g.id,
      label: formatSectionLabel(g),
      students: students.filter((s) => s.groupId === g.id),
    }))
    .filter((b) => b.students.length > 0);

  const known = new Set(groups.map((g) => g.id));
  const unassigned = students.filter((s) => s.groupId === null || !known.has(s.groupId));
  if (unassigned.length > 0) {
    blocks.push({ id: UNASSIGNED, label: "Not in a section", students: unassigned });
  }
  return blocks;
}

export function summarize(students: StudentRecord[]): SectionSummary {
  return {
    students: students.length,
    highStress: students.filter((s) => stressLevelOf(s) === "High").length,
    highWorkload: students.filter((s) => s.workloadLevel === "High").length,
    overdueTasks: students.reduce((sum, s) => sum + s.tasksOverdue, 0),
  };
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** "Today", "Yesterday", "4 days ago", "Nov 3", or "Never". */
export function checkInLabel(lastCheckInAt: string | null, now: Date): string {
  if (!lastCheckInAt) return "Never";
  const checkedIn = new Date(lastCheckInAt);
  const days = Math.round((startOfDay(now) - startOfDay(checkedIn)) / (24 * 60 * 60 * 1000));
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return checkedIn.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
