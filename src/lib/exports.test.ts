import { test } from "node:test";
import assert from "node:assert/strict";
import { exportFileName, toCsv } from "./csv.ts";
import {
  classCheckInsCsv,
  classSummaryCsv,
  classTasksCsv,
  localTime,
  myCheckInsCsv,
  myTasksCsv,
  type StudentTask,
} from "./exports.ts";
import { NO_STRESSORS_PLACEHOLDER } from "./adviser-dashboard.ts";
import type { Group, StudentRecord } from "../types/group.ts";
import type { StressResult } from "../types/stress-result.ts";
import type { Task } from "../types/task.ts";

const TODAY = "2026-11-25";
const lines = (csv: string) => csv.trimEnd().split("\r\n");

const groups: Group[] = [{ id: "g7a", name: "Sampaguita", gradeLevel: 7 }];

function student(overrides: Partial<StudentRecord>): StudentRecord {
  return {
    id: "s1",
    name: "Ana Cruz",
    email: "ana@school.edu.ph",
    avatarInitials: "AC",
    groupId: "g7a",
    status: "approved",
    registeredOn: "2026-10-01",
    workloadLevel: "Low",
    stressLevel: "Low",
    lastCheckInAt: null,
    tasksPending: 0,
    tasksOverdue: 0,
    tasksCompleted: 0,
    stressScore: null,
    ...overrides,
  };
}

function task(overrides: Partial<StudentTask>): StudentTask {
  return {
    id: "t1",
    userId: "s1",
    title: "Essay",
    description: "",
    subject: "English",
    taskType: "Assignment",
    dueDate: "2026-11-20",
    dueTime: "11:59 PM",
    createdDate: "2026-11-10",
    estimatedHours: 2,
    priority: "High",
    status: "Pending",
    progress: 0,
    ...overrides,
  };
}

test("toCsv quotes commas, quotes and line breaks, and defuses formulas", () => {
  const csv = toCsv(["A", "B"], [
    ['Say "hi", then', "line\nbreak"],
    ["=SUM(A1)", -3],
    [null, undefined],
  ]);
  assert.deepEqual(csv.split("\r\n"), [
    "A,B",
    '"Say ""hi"", then","line\nbreak"',
    "'=SUM(A1),-3", // numbers are left alone, text formulas are not
    ",",
    "",
  ]);
});

test("exportFileName makes a safe, dated file name", () => {
  assert.equal(exportFileName(["Tasks", "Grade 7 · Sampaguita"], TODAY), "tasks-grade-7-sampaguita-2026-11-25.csv");
  assert.equal(exportFileName(["Peñaflor"], TODAY), "penaflor-2026-11-25.csv");
  assert.equal(exportFileName(["···"], TODAY), "export-2026-11-25.csv");
});

test("localTime is a plain 12-hour clock", () => {
  assert.equal(localTime(new Date(2026, 10, 25, 0, 5)), "12:05 AM");
  assert.equal(localTime(new Date(2026, 10, 25, 13, 30)), "1:30 PM");
});

test("myCheckInsCsv lists check-ins oldest first with that day's workload", () => {
  const history: StressResult[] = [
    {
      id: "b",
      score: 70,
      level: null,
      date: "",
      time: "8:00 PM",
      dateIso: "2026-11-24",
      topStressors: ["Exams", "Sleep"],
      dimensions: { emotional: 80, physical: 60, cognitive: 70 },
    },
    {
      id: "a",
      score: 20,
      level: "Medium",
      date: "",
      time: "7:15 AM",
      dateIso: "2026-11-21",
      topStressors: [NO_STRESSORS_PLACEHOLDER],
      dimensions: null, // old questionnaire
    },
  ];
  // Open on the 24th (created before, due after), not on the 21st.
  const tasks: Task[] = [task({ createdDate: "2026-11-22", dueDate: "2026-11-30" })];

  assert.deepEqual(lines(myCheckInsCsv(history, tasks, 10)), [
    "Date,Time,Overall stress score (0–100),Stress level,Emotional (0–100),Physical (0–100),Cognitive (0–100),Top stressors,Workload that day (% of capacity)",
    "2026-11-21,7:15 AM,20,Moderate,,,,,0",
    "2026-11-24,8:00 PM,70,No level yet,80,60,70,Exams; Sleep,10",
  ]);
});

test("myTasksCsv sorts by due date and flags unfinished past-due tasks", () => {
  const csv = myTasksCsv(
    [
      task({ title: "Later", dueDate: "2026-12-01" }),
      task({ title: "Done late", dueDate: "2026-11-01", status: "Completed", progress: 100 }),
      task({ title: "Late", dueDate: "2026-11-02", description: "Ch. 1, 2" }),
    ],
    TODAY,
  );
  const rows = lines(csv);
  assert.equal(rows[0].split(",").length, 12);
  assert.equal(rows[1], "Done late,English,Assignment,,2026-11-01,11:59 PM,2,High,Completed,100,No,2026-11-10");
  assert.equal(rows[2], 'Late,English,Assignment,"Ch. 1, 2",2026-11-02,11:59 PM,2,High,Pending,0,Yes,2026-11-10');
  assert.match(rows[3], /^Later,.*,No,2026-11-10$/);
});

test("classSummaryCsv writes one row per student with section and levels", () => {
  const csv = classSummaryCsv(
    [
      student({
        stressLevel: "High",
        stressScore: 72,
        lastCheckInAt: new Date(2026, 10, 24, 9).toISOString(),
        tasksPending: 4,
        tasksOverdue: 1,
        tasksCompleted: 9,
        workloadLevel: "Medium",
      }),
      student({ id: "s2", name: "Ben Reyes", email: "ben@school.edu.ph", groupId: null }),
      student({
        id: "s3",
        name: "Cy Lim",
        email: "cy@school.edu.ph",
        stressLevel: null, // checked in before the score ranges were set
        stressScore: 41,
        lastCheckInAt: new Date(2026, 10, 23, 9).toISOString(),
      }),
    ],
    groups,
  );
  assert.deepEqual(lines(csv), [
    "Student,Email,Grade,Section,Unfinished tasks,Overdue tasks,Completed tasks,Workload level,Stress level,Latest stress score (0–100),Last check-in",
    "Ana Cruz,ana@school.edu.ph,7,Sampaguita,4,1,9,Medium,High,72,2026-11-24",
    "Ben Reyes,ben@school.edu.ph,,Not in a section,0,0,0,Low,No check-in,,Never",
    "Cy Lim,cy@school.edu.ph,7,Sampaguita,0,0,0,Low,No level yet,41,2026-11-23",
  ]);
});

test("class exports keep only the given students, in their order", () => {
  const ana = student({});
  const ben = student({ id: "s2", name: "Ben Reyes", email: "ben@school.edu.ph" });
  const at = (day: number) => new Date(2026, 10, day, 9).toISOString();
  const dims = { emotional: 60, physical: 40, cognitive: 50 };
  const checkIns = [
    { userId: "s1", score: 60, level: "Medium", dimensions: dims, topStressors: ["Exams"], createdAt: at(24) },
    { userId: "s2", score: 30, level: null, dimensions: dims, topStressors: [], createdAt: at(23) },
    { userId: "s1", score: 80, level: "High", dimensions: null, topStressors: [], createdAt: at(20) },
    { userId: "hidden", score: 99, level: "High", dimensions: null, topStressors: [], createdAt: at(20) },
  ];

  assert.deepEqual(lines(classCheckInsCsv(checkIns, [ben, ana], groups)).slice(1), [
    "Ben Reyes,ben@school.edu.ph,7,Sampaguita,2026-11-23,9:00 AM,30,No level yet,60,40,50,",
    "Ana Cruz,ana@school.edu.ph,7,Sampaguita,2026-11-20,9:00 AM,80,High,,,,",
    "Ana Cruz,ana@school.edu.ph,7,Sampaguita,2026-11-24,9:00 AM,60,Moderate,60,40,50,Exams",
  ]);

  const tasks = [
    task({ id: "x", userId: "hidden", title: "Secret" }),
    task({ id: "b", userId: "s1", title: "B", dueDate: "2026-12-02" }),
    task({ id: "a", userId: "s1", title: "A", dueDate: "2026-12-01" }),
  ];
  const taskRows = lines(classTasksCsv(tasks, [ana], groups, TODAY));
  assert.equal(taskRows[0], `Student,Email,Grade,Section,${"Title,Subject,Type,Description,Due date,Due time,Estimated hours,Priority,Status,Progress (%),Past due,Created"}`);
  assert.deepEqual(
    taskRows.slice(1).map((r) => r.split(",")[4]),
    ["A", "B"],
  );
});
