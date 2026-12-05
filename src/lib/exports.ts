// The rows behind every CSV export, for students (their own data) and
// advisers (the students on the Class Checklist). Pure, with relative
// imports only, so `node --test` can run it directly.
import { NO_STRESSORS_PLACEHOLDER, stressLevelOf } from "./adviser-dashboard.ts";
import type { DimensionScores } from "./stress-assessment.ts";
import { toCsv, type CsvValue } from "./csv.ts";
import { workloadPercentOn } from "./stress-trend.ts";
import type { Group, StudentRecord } from "../types/group.ts";
import type { StressResult } from "../types/stress-result.ts";
import type { Task } from "../types/task.ts";

/** A task row as an adviser reads it: the task plus whose it is. */
export interface StudentTask extends Task {
  userId: string;
}

/** A stress check-in row as an adviser reads it. */
export interface StudentCheckIn {
  userId: string;
  score: number;
  level: string | null;
  /** Null for check-ins from the old questionnaire. */
  dimensions: DimensionScores | null;
  topStressors: string[];
  createdAt: string;
}

/** "Moderate" for the middle level, and a plain note when there's no level yet. */
function stressLevelCell(level: string | null): string {
  if (level === null) return "No level yet";
  return level === "Medium" ? "Moderate" : level;
}

const DIMENSION_HEADERS = ["Emotional (0–100)", "Physical (0–100)", "Cognitive (0–100)"];

function dimensionCells(dimensions: DimensionScores | null): CsvValue[] {
  return dimensions
    ? [dimensions.emotional, dimensions.physical, dimensions.cognitive]
    : ["", "", ""];
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar date, YYYY-MM-DD — spreadsheets read this as a date. */
export function localDateIso(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "8:05 AM". Built by hand: toLocaleTimeString may put a narrow no-break space before AM. */
export function localTime(date: Date): string {
  const hours = date.getHours();
  return `${hours % 12 || 12}:${pad(date.getMinutes())} ${hours < 12 ? "AM" : "PM"}`;
}

function stressorsCell(stressors: string[]): string {
  return stressors.filter((s) => s !== NO_STRESSORS_PLACEHOLDER).join("; ");
}

const TASK_HEADERS = [
  "Title",
  "Subject",
  "Type",
  "Description",
  "Due date",
  "Due time",
  "Estimated hours",
  "Priority",
  "Status",
  "Progress (%)",
  "Past due",
  "Created",
];

function taskCells(task: Task, todayIso: string): CsvValue[] {
  const pastDue = task.status !== "Completed" && task.dueDate < todayIso;
  return [
    task.title,
    task.subject,
    task.taskType,
    task.description,
    task.dueDate,
    task.dueTime,
    task.estimatedHours,
    task.priority,
    task.status,
    task.progress,
    pastDue ? "Yes" : "No",
    task.createdDate,
  ];
}

const byDueDate = (a: Task, b: Task) =>
  a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title);

// ---------------------------------------------------------------------------
// Student: their own data
// ---------------------------------------------------------------------------

/** One row per check-in, oldest first, with that day's workload as the charts show it. */
export function myCheckInsCsv(
  history: StressResult[],
  tasks: Task[],
  capacityMaxTasks: number,
): string {
  // history is newest-first.
  const rows = [...history].reverse().map((r) => [
    r.dateIso,
    r.time.replace(/\s/g, " "),
    r.score,
    stressLevelCell(r.level),
    ...dimensionCells(r.dimensions),
    stressorsCell(r.topStressors),
    workloadPercentOn(tasks, r.dateIso, capacityMaxTasks),
  ]);
  return toCsv(
    [
      "Date",
      "Time",
      "Overall stress score (0–100)",
      "Stress level",
      ...DIMENSION_HEADERS,
      "Top stressors",
      "Workload that day (% of capacity)",
    ],
    rows,
  );
}

export function myTasksCsv(tasks: Task[], todayIso: string): string {
  return toCsv(
    TASK_HEADERS,
    [...tasks].sort(byDueDate).map((t) => taskCells(t, todayIso)),
  );
}

// ---------------------------------------------------------------------------
// Adviser: the students shown on the Class Checklist, in that order
// ---------------------------------------------------------------------------

const STUDENT_HEADERS = ["Student", "Email", "Grade", "Section"];

function studentCellsFor(groups: Group[]) {
  const byId = new Map(groups.map((g) => [g.id, g]));
  return (student: StudentRecord): CsvValue[] => {
    const section = student.groupId ? byId.get(student.groupId) : undefined;
    return [
      student.name,
      student.email,
      section?.gradeLevel ?? "",
      section ? section.name : "Not in a section",
    ];
  };
}

export function classSummaryCsv(students: StudentRecord[], groups: Group[]): string {
  const studentCells = studentCellsFor(groups);
  const rows = students.map((s) => {
    const stress = stressLevelOf(s);
    return [
      ...studentCells(s),
      s.tasksPending,
      s.tasksOverdue,
      s.tasksCompleted,
      s.workloadLevel,
      stress === "None" ? "No check-in" : stressLevelCell(s.stressLevel),
      s.stressScore ?? "",
      s.lastCheckInAt ? localDateIso(new Date(s.lastCheckInAt)) : "Never",
    ];
  });
  return toCsv(
    [
      ...STUDENT_HEADERS,
      "Unfinished tasks",
      "Overdue tasks",
      "Completed tasks",
      "Workload level",
      "Stress level",
      "Latest stress score (0–100)",
      "Last check-in",
    ],
    rows,
  );
}

/** Rows for the given students only, grouped by student in their order, oldest first. */
export function classCheckInsCsv(
  checkIns: StudentCheckIn[],
  students: StudentRecord[],
  groups: Group[],
): string {
  const studentCells = studentCellsFor(groups);
  const rows: CsvValue[][] = [];
  for (const student of students) {
    const mine = checkIns
      .filter((c) => c.userId === student.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    for (const c of mine) {
      const at = new Date(c.createdAt);
      rows.push([
        ...studentCells(student),
        localDateIso(at),
        localTime(at),
        c.score,
        stressLevelCell(c.level),
        ...dimensionCells(c.dimensions),
        stressorsCell(c.topStressors),
      ]);
    }
  }
  return toCsv(
    [
      ...STUDENT_HEADERS,
      "Date",
      "Time",
      "Overall stress score (0–100)",
      "Stress level",
      ...DIMENSION_HEADERS,
      "Top stressors",
    ],
    rows,
  );
}

/** Rows for the given students only, grouped by student in their order, by due date. */
export function classTasksCsv(
  tasks: StudentTask[],
  students: StudentRecord[],
  groups: Group[],
  todayIso: string,
): string {
  const studentCells = studentCellsFor(groups);
  const rows: CsvValue[][] = [];
  for (const student of students) {
    const mine = tasks.filter((t) => t.userId === student.id).sort(byDueDate);
    for (const task of mine) rows.push([...studentCells(student), ...taskCells(task, todayIso)]);
  }
  return toCsv([...STUDENT_HEADERS, ...TASK_HEADERS], rows);
}
