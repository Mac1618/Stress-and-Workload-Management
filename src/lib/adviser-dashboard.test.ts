import { test } from "node:test";
import assert from "node:assert/strict";
import {
  averageLatestScore,
  NO_STRESSORS_PLACEHOLDER,
  countStress,
  countWorkload,
  needsAttention,
  notCheckedInSince,
  scopeStudents,
  stressBySection,
  stressLevelOf,
  stressWorkloadGrid,
  topStressors,
  weeklyAverageStress,
} from "./adviser-dashboard.ts";
import type { Group, StudentRecord } from "../types/group.ts";

// Wednesday 25 Nov 2026, noon local time; its week starts Monday 23 Nov.
const NOW = new Date(2026, 10, 25, 12);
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

test("scopeStudents keeps approved students, optionally of one grade", () => {
  const a = student({ groupId: "g7a" });
  const b = student({ groupId: "g8" });
  const c = student({ groupId: null });
  const pending = student({ status: "pending" });
  const all = [a, b, c, pending];
  assert.deepEqual(scopeStudents(all, groups, null).map((s) => s.id), [a.id, b.id, c.id]);
  assert.deepEqual(scopeStudents(all, groups, 8).map((s) => s.id), [b.id]);
});

test("stressLevelOf reports None for a student who never checked in", () => {
  assert.equal(stressLevelOf(student({ stressLevel: "High" })), "High");
  assert.equal(stressLevelOf(student({ stressLevel: "Low", lastCheckInAt: null })), "None");
});

test("countStress and countWorkload tally each level", () => {
  const list = [
    student({ stressLevel: "High", workloadLevel: "High" }),
    student({ stressLevel: "High", workloadLevel: "Medium" }),
    student({ stressLevel: "Low", workloadLevel: "Low" }),
    student({ lastCheckInAt: null, workloadLevel: "Low" }),
  ];
  assert.deepEqual(countStress(list), { Low: 1, Medium: 0, High: 2, Unclassified: 0, None: 1 });
  assert.deepEqual(countWorkload(list), { Low: 2, Medium: 1, High: 1 });
});

test("notCheckedInSince counts stale and missing check-ins", () => {
  const list = [
    student({ lastCheckInAt: at(10, 24) }), // yesterday: fine
    student({ lastCheckInAt: at(10, 10) }), // 15 days ago: stale
    student({ lastCheckInAt: null }), // never
  ];
  assert.equal(notCheckedInSince(list, NOW, 7), 2);
});

test("stressBySection follows group order, skips empty sections, puts Unassigned last", () => {
  const list = [
    student({ groupId: "g8", stressLevel: "High" }),
    student({ groupId: null, stressLevel: "Medium" }),
    student({ groupId: "g7a", stressLevel: "Low" }),
    student({ groupId: "g7a", lastCheckInAt: null }),
  ];
  const rows = stressBySection(list, groups);
  assert.deepEqual(
    rows.map((r) => r.label),
    ["Grade 7 · Sampaguita", "Grade 8 · Narra", "Unassigned"],
  );
  assert.deepEqual(rows[0], {
    label: "Grade 7 · Sampaguita",
    Low: 1,
    Medium: 0,
    High: 0,
    Unclassified: 0,
    None: 1,
    total: 2,
  });
});

test("weeklyAverageStress buckets by Monday-start week, oldest first, null for empty weeks", () => {
  const history = [
    { userId: "a", score: 70, createdAt: at(10, 24), topStressors: [] }, // this week
    { userId: "b", score: 50, createdAt: at(10, 23), topStressors: [] }, // this week (Mon)
    { userId: "a", score: 30, createdAt: at(10, 22), topStressors: [] }, // last week (Sun)
    { userId: "a", score: 99, createdAt: at(8, 1), topStressors: [] }, // outside the window
  ];
  const weeks = weeklyAverageStress(history, NOW, 3);
  assert.deepEqual(weeks, [
    { weekStart: "2026-11-09", average: null, checkIns: 0 },
    { weekStart: "2026-11-16", average: 30, checkIns: 1 },
    { weekStart: "2026-11-23", average: 60, checkIns: 2 },
  ]);
});

test("topStressors counts each student's latest check-in once, skipping the placeholder", () => {
  const history = [
    { userId: "a", score: 70, createdAt: at(10, 24), topStressors: ["Exams", "Sleep"] },
    { userId: "a", score: 60, createdAt: at(10, 20), topStressors: ["Homework"] }, // older: ignored
    { userId: "b", score: 50, createdAt: at(10, 23), topStressors: ["Exams"] },
    { userId: "c", score: 10, createdAt: at(10, 23), topStressors: [NO_STRESSORS_PLACEHOLDER] },
  ];
  assert.deepEqual(topStressors(history, 5), [
    { stressor: "Exams", count: 2 },
    { stressor: "Sleep", count: 1 },
  ]);
  assert.deepEqual(topStressors(history, 1), [{ stressor: "Exams", count: 2 }]);
});

test("stressWorkloadGrid counts checked-in students per stress × workload cell", () => {
  const list = [
    student({ stressLevel: "High", workloadLevel: "High" }),
    student({ stressLevel: "High", workloadLevel: "High" }),
    student({ stressLevel: "Low", workloadLevel: "Medium" }),
    student({ lastCheckInAt: null, workloadLevel: "High" }), // no check-in: left out
  ];
  const grid = stressWorkloadGrid(list);
  assert.equal(grid.length, 9);
  const cell = (stress: string, workload: string) =>
    grid.find((c) => c.stress === stress && c.workload === workload)?.count;
  assert.equal(cell("High", "High"), 2);
  assert.equal(cell("Low", "Medium"), 1);
  assert.equal(cell("Low", "High"), 0);
  assert.equal(grid.reduce((sum, c) => sum + c.count, 0), 3);
});

test("needsAttention ranks high stress + high workload first, then by overdue, and caps the list", () => {
  const both = student({ name: "Both", stressLevel: "High", workloadLevel: "High" });
  const stressOnly = student({ name: "Stress", stressLevel: "High", tasksOverdue: 1 });
  const workloadOnly = student({ name: "Workload", workloadLevel: "High" });
  const overdueOnly = student({ name: "Overdue", tasksOverdue: 3 });
  const fine = student({ name: "Fine" });
  const staleHigh = student({ name: "Never", stressLevel: "High", lastCheckInAt: null });
  const list = [fine, overdueOnly, workloadOnly, stressOnly, both, staleHigh];
  assert.deepEqual(
    needsAttention(list, 10).map((s) => s.name),
    ["Both", "Stress", "Workload", "Overdue"],
  );
  assert.equal(needsAttention(list, 2).length, 2);
});

test("a check-in without a level counts as Unclassified, not as Low", () => {
  const list = [
    student({ stressLevel: null, stressScore: 70 }),
    student({ stressLevel: "High", stressScore: 90 }),
    student({ lastCheckInAt: null, stressLevel: null, stressScore: null }),
  ];
  assert.deepEqual(countStress(list), { Low: 0, Medium: 0, High: 1, Unclassified: 1, None: 1 });
  assert.equal(stressLevelOf(list[0]), "Unclassified");
  assert.equal(averageLatestScore(list), 80);
  assert.equal(averageLatestScore([list[2]]), null);
});
