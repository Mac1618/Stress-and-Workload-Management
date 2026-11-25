import { test } from "node:test";
import assert from "node:assert/strict";
import {
  capacityPercentFor,
  countOpenTasks,
  levelRanges,
  workloadLevelFor,
} from "./workload-level.ts";

const thresholds = { lowMaxTasks: 3, mediumMaxTasks: 6 };

test("countOpenTasks counts every task that isn't Completed, overdue included", () => {
  const tasks = [
    { status: "Pending" },
    { status: "In Progress" },
    { status: "Overdue" },
    { status: "Completed" },
  ];
  assert.equal(countOpenTasks(tasks), 3);
  assert.equal(countOpenTasks([]), 0);
});

test("workloadLevelFor uses inclusive upper bounds", () => {
  assert.equal(workloadLevelFor(0, thresholds), "Low");
  assert.equal(workloadLevelFor(3, thresholds), "Low");
  assert.equal(workloadLevelFor(4, thresholds), "Medium");
  assert.equal(workloadLevelFor(6, thresholds), "Medium");
  assert.equal(workloadLevelFor(7, thresholds), "High");
});

test("capacityPercentFor caps at 100 and guards a zero capacity", () => {
  assert.equal(capacityPercentFor(5, 10), 50);
  assert.equal(capacityPercentFor(15, 10), 100);
  assert.equal(capacityPercentFor(3, 0), 0);
});

test("levelRanges describes each level in plain words", () => {
  assert.deepEqual(levelRanges(thresholds), {
    Low: "0–3 tasks",
    Medium: "4–6 tasks",
    High: "7 or more tasks",
  });
  assert.deepEqual(levelRanges({ lowMaxTasks: 1, mediumMaxTasks: 2 }), {
    Low: "0–1 task",
    Medium: "2 tasks",
    High: "3 or more tasks",
  });
});
