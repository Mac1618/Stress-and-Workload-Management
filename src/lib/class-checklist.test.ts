import { test } from "node:test";
import assert from "node:assert/strict";
import {
  UNASSIGNED,
  checkInLabel,
  filterStudents,
  groupBySection,
  sortStudents,
  summarize,
} from "./class-checklist.ts";
import type { Group, StudentRecord } from "../types/group.ts";

const NOW = new Date(2026, 10, 25, 12); // Wed 25 Nov 2026, noon local
const at = (month: number, day: number, hour = 9) => new Date(2026, month, day, hour).toISOString();

const groups: Group[] = [
  { id: "g7a", name: "Sampaguita", gradeLevel: 7 },
  { id: "g7b", name: "Rizal", gradeLevel: 7 },
  { id: "g8", name: "Narra", gradeLevel: 8 },
];

let seq = 0;
function student(overrides: Partial<StudentRecord> = {}): StudentRecord {
  seq += 1;
  return {
    id: `s${seq}`,
    name: `Student ${seq}`,
    email: `s${seq}@school.edu.ph`,
    avatarInitials: "ST",
    groupId: "g7a",
    status: "approved",
    registeredOn: at(9, 1),
    workloadLevel: "Low",
    stressLevel: "Low",
    lastCheckInAt: at(10, 24),
    tasksPending: 0,
    tasksOverdue: 0,
    tasksCompleted: 0,
    stressScore: 20,
    ...overrides,
  };
}

const noFilter = { grade: null, sectionId: null, query: "", attentionOnly: false };

test("filterStudents keeps approved students and applies grade, section, search, attention", () => {
  const ana = student({ name: "Ana Cruz", email: "ana@school.edu.ph", groupId: "g7a" });
  const ben = student({ name: "Ben Reyes", groupId: "g8", stressLevel: "High" });
  const cy = student({ name: "Cy Lim", groupId: null, tasksOverdue: 2 });
  const pending = student({ name: "Pending Pat", status: "pending" });
  const all = [ana, ben, cy, pending];
  const names = (list: StudentRecord[]) => list.map((s) => s.name);

  assert.deepEqual(names(filterStudents(all, groups, noFilter)), ["Ana Cruz", "Ben Reyes", "Cy Lim"]);
  assert.deepEqual(names(filterStudents(all, groups, { ...noFilter, grade: 8 })), ["Ben Reyes"]);
  assert.deepEqual(names(filterStudents(all, groups, { ...noFilter, sectionId: "g7a" })), ["Ana Cruz"]);
  assert.deepEqual(names(filterStudents(all, groups, { ...noFilter, sectionId: UNASSIGNED })), ["Cy Lim"]);
  assert.deepEqual(names(filterStudents(all, groups, { ...noFilter, query: "ANA@" })), ["Ana Cruz"]);
  assert.deepEqual(names(filterStudents(all, groups, { ...noFilter, attentionOnly: true })), [
    "Ben Reyes",
    "Cy Lim",
  ]);
});

test("sortStudents orders by the chosen column, worst first, then by name", () => {
  const a = student({ name: "Ana", stressLevel: "Medium", workloadLevel: "High", tasksOverdue: 1 });
  const b = student({ name: "Ben", stressLevel: "High", workloadLevel: "Low", tasksOverdue: 0 });
  const c = student({ name: "Cy", lastCheckInAt: null, workloadLevel: "High", tasksOverdue: 3 });
  const list = [c, b, a];
  const names = (sorted: StudentRecord[]) => sorted.map((s) => s.name);

  assert.deepEqual(names(sortStudents(list, "name")), ["Ana", "Ben", "Cy"]);
  assert.deepEqual(names(sortStudents(list, "stress")), ["Ben", "Ana", "Cy"]); // no check-in last
  assert.deepEqual(names(sortStudents(list, "workload")), ["Ana", "Cy", "Ben"]);
  assert.deepEqual(names(sortStudents(list, "overdue")), ["Cy", "Ana", "Ben"]);
  assert.deepEqual(names(list), ["Cy", "Ben", "Ana"], "input is not mutated");
});

test("groupBySection follows section order, skips empty sections, puts unassigned last", () => {
  const list = [
    student({ groupId: null }),
    student({ groupId: "g8" }),
    student({ groupId: "g7a" }),
  ];
  const blocks = groupBySection(list, groups);
  assert.deepEqual(
    blocks.map((b) => [b.id, b.label, b.students.length]),
    [
      ["g7a", "Grade 7 · Sampaguita", 1],
      ["g8", "Grade 8 · Narra", 1],
      [UNASSIGNED, "Not in a section", 1],
    ],
  );
});

test("summarize counts high stress (checked-in only), high workload, and overdue tasks", () => {
  const list = [
    student({ stressLevel: "High", workloadLevel: "High", tasksOverdue: 2 }),
    student({ stressLevel: "High", lastCheckInAt: null }), // no reading: not high stress
    student({ tasksOverdue: 1 }),
  ];
  assert.deepEqual(summarize(list), {
    students: 3,
    highStress: 1,
    highWorkload: 1,
    overdueTasks: 3,
  });
});

test("checkInLabel reads as a recent day, a date, or Never", () => {
  assert.equal(checkInLabel(at(10, 25, 8), NOW), "Today");
  assert.equal(checkInLabel(at(10, 24, 23), NOW), "Yesterday");
  assert.equal(checkInLabel(at(10, 21), NOW), "4 days ago");
  assert.equal(checkInLabel(at(10, 3), NOW), "Nov 3");
  assert.equal(checkInLabel(null, NOW), "Never");
});
