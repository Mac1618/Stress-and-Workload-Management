import { test } from "node:test";
import assert from "node:assert/strict";
import { brandLabel, formatSectionLabel, GRADE_LEVELS, showsTrackField } from "./labels.ts";

const sampaguita = { name: "Sampaguita", gradeLevel: 7 };

test("GRADE_LEVELS is 7 through 12", () => {
  assert.deepEqual([...GRADE_LEVELS], [7, 8, 9, 10, 11, 12]);
});

test("formatSectionLabel joins grade and name", () => {
  assert.equal(formatSectionLabel(sampaguita), "Grade 7 · Sampaguita");
});

test("formatSectionLabel shows the bare name when there is no grade", () => {
  assert.equal(formatSectionLabel({ name: "Grade 12", gradeLevel: null }), "Grade 12");
});

test("brandLabel: adviser always sees Adviser Portal", () => {
  assert.equal(brandLabel("adviser", null, true), "Adviser Portal");
  assert.equal(brandLabel("adviser", sampaguita, false), "Adviser Portal");
});

test("brandLabel: student in a section sees grade and section", () => {
  assert.equal(brandLabel("student", sampaguita, false), "Grade 7 · Sampaguita");
});

test("brandLabel: student in a section with no grade sees the section name", () => {
  assert.equal(brandLabel("student", { name: "Old", gradeLevel: null }, false), "Old");
});

test("brandLabel: student with no section sees Student", () => {
  assert.equal(brandLabel("student", null, false), "Student");
});

test("brandLabel: student while loading sees nothing", () => {
  assert.equal(brandLabel("student", null, true), "");
  assert.equal(brandLabel("student", sampaguita, true), "");
});

test("showsTrackField is true only for Grade 11 and 12", () => {
  assert.deepEqual(GRADE_LEVELS.filter((g) => showsTrackField(g)), [11, 12]);
  assert.equal(showsTrackField(null), false);
  assert.equal(showsTrackField(undefined), false);
});
