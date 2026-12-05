import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ASSESSMENT_ITEMS,
  ASSESSMENT_SECTIONS,
  highestDimensions,
  isAssessmentDue,
  isComplete,
  levelFor,
  nextDueIso,
  ratingLabel,
  scoreAssessment,
  stressLevelLabel,
  topStatements,
  type Answers,
} from "./stress-assessment.ts";
import {
  DIMENSION_ACTIONS_SHOWN,
  DIMENSION_GUIDANCE,
  LEVEL_ACTIONS_SHOWN,
  LEVEL_GUIDANCE,
  pickGuidance,
} from "./stress-guidance.ts";

/** Every statement in a section gets the same rating. */
function answersFor(emotional: number, physical: number, cognitive: number): Answers {
  const rating = { emotional, physical, cognitive };
  return Object.fromEntries(
    ASSESSMENT_SECTIONS.flatMap((s) => s.items.map((item) => [item.id, rating[s.dimension]])),
  );
}

test("the questionnaire has 15 statements, 5 per dimension, with unique ids", () => {
  assert.equal(ASSESSMENT_ITEMS.length, 15);
  assert.deepEqual(ASSESSMENT_SECTIONS.map((s) => s.items.length), [5, 5, 5]);
  assert.equal(new Set(ASSESSMENT_ITEMS.map((i) => i.id)).size, 15);
});

test("the rating scale reads as the PDF describes it", () => {
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(ratingLabel),
    [
      "Not experienced at all",
      "Very minimal",
      "Very minimal",
      "Mild",
      "Mild",
      "Moderate",
      "Moderate",
      "High",
      "High",
      "Very high",
      "Very high",
    ],
  );
});

test("scoreAssessment follows the PDF: dimension ÷ 50, overall ÷ 150, as percentages", () => {
  // Emotional 30/50, physical 20/50, cognitive 25/50 -> 75/150.
  assert.deepEqual(scoreAssessment(answersFor(6, 4, 5)), {
    emotional: 60,
    physical: 40,
    cognitive: 50,
    overall: 50,
  });
  assert.deepEqual(scoreAssessment(answersFor(0, 0, 0)), { emotional: 0, physical: 0, cognitive: 0, overall: 0 });
  assert.deepEqual(scoreAssessment(answersFor(10, 10, 10)), {
    emotional: 100,
    physical: 100,
    cognitive: 100,
    overall: 100,
  });
  // 76/150 = 50.67% rounds to 51.
  assert.equal(scoreAssessment({ ...answersFor(6, 4, 5), e1: 7 }).overall, 51);
});

test("isComplete needs all 15 ratings as whole numbers from 0 to 10", () => {
  const full = answersFor(1, 1, 1);
  assert.equal(isComplete(full), true);
  const partial: Answers = { ...full };
  delete partial.e1;
  assert.equal(isComplete(partial), false);
  assert.equal(isComplete({ ...full, e1: 11 }), false);
  assert.equal(isComplete({ ...full, e1: -1 }), false);
  assert.equal(isComplete({ ...full, e1: 2.5 }), false);
  assert.throws(() => scoreAssessment(partial));
});

test("levelFor gives no level until the ranges are set, then uses inclusive upper bounds", () => {
  assert.equal(levelFor(80, null), null);
  const ranges = { lowMax: 33, mediumMax: 66 };
  assert.equal(levelFor(0, ranges), "Low");
  assert.equal(levelFor(33, ranges), "Low");
  assert.equal(levelFor(34, ranges), "Medium");
  assert.equal(levelFor(66, ranges), "Medium");
  assert.equal(levelFor(67, ranges), "High");
  assert.equal(stressLevelLabel("Medium"), "Moderate");
  assert.equal(stressLevelLabel("High"), "High");
});

test("highestDimensions returns every tied top dimension, and none when nothing was reported", () => {
  assert.deepEqual(highestDimensions({ emotional: 60, physical: 40, cognitive: 50 }), ["emotional"]);
  assert.deepEqual(highestDimensions({ emotional: 60, physical: 40, cognitive: 60 }), ["emotional", "cognitive"]);
  assert.deepEqual(highestDimensions({ emotional: 0, physical: 0, cognitive: 0 }), []);
});

test("topStatements lists the highest ratings first, skipping zeros", () => {
  const answers = { ...answersFor(0, 0, 0), p3: 9, c1: 9, e2: 4 };
  assert.deepEqual(topStatements(answers, 3), [
    "I have difficulty sleeping because I think about my unfinished schoolwork.",
    "I have difficulty concentrating when completing my academic requirements.",
    "I feel worried about meeting academic deadlines.",
  ]);
  assert.deepEqual(topStatements(answersFor(0, 0, 0), 3), []);
});

test("the assessment is due again 14 days after the last one", () => {
  assert.equal(nextDueIso("2026-11-25"), "2026-12-09");
  assert.equal(nextDueIso("2026-12-25"), "2027-01-08");
  assert.equal(isAssessmentDue(null, "2026-12-02"), true);
  assert.equal(isAssessmentDue("2026-11-25", "2026-12-08"), false);
  assert.equal(isAssessmentDue("2026-11-25", "2026-12-09"), true);
});

test("the guidance library matches the PDF's counts", () => {
  for (const level of ["Low", "Medium", "High"] as const) {
    assert.equal(LEVEL_GUIDANCE[level].actions.length, 10);
    assert.equal(LEVEL_GUIDANCE[level].motivation.length, 3);
  }
  for (const dimension of ["emotional", "physical", "cognitive"] as const) {
    assert.equal(DIMENSION_GUIDANCE[dimension].actions.length, 7);
  }
});

test("pickGuidance shows 3–5 actions and one message, in the PDF's order", () => {
  const scores = { emotional: 60, physical: 40, cognitive: 50 };
  const picked = pickGuidance({ level: "Medium", scores, seed: "result-1" });

  assert.ok(picked.level);
  assert.equal(picked.level.title, "Moderate reported academic stress");
  assert.equal(picked.level.actions.length, LEVEL_ACTIONS_SHOWN);
  const library = LEVEL_GUIDANCE.Medium.actions;
  const positions = picked.level.actions.map((a) => library.indexOf(a));
  assert.ok(positions.every((p) => p >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.ok(LEVEL_GUIDANCE.Medium.motivation.includes(picked.level.motivation));

  assert.deepEqual(picked.dimensions.map((d) => d.dimension), ["emotional"]);
  assert.equal(picked.dimensions[0].actions.length, DIMENSION_ACTIONS_SHOWN);
  assert.equal(picked.dimensions[0].motivation, DIMENSION_GUIDANCE.emotional.motivation);

  assert.deepEqual(pickGuidance({ level: "Medium", scores, seed: "result-1" }), picked, "stable per result");
});

test("High results always include the support actions", () => {
  const support = [
    "Consider scheduling a consultation with the school Guidance Center.",
    "Seek appropriate support if your experiences persist or interfere with your daily functioning.",
  ];
  for (const seed of ["a", "b", "c", "d", "e", "f"]) {
    const picked = pickGuidance({ level: "High", scores: { emotional: 90, physical: 80, cognitive: 70 }, seed });
    assert.equal(picked.level?.actions.length, LEVEL_ACTIONS_SHOWN);
    for (const action of support) assert.ok(picked.level?.actions.includes(action), `${seed}: ${action}`);
  }
});

test("without a level only the dimension tips show; ties show each dimension", () => {
  const picked = pickGuidance({
    level: null,
    scores: { emotional: 70, physical: 70, cognitive: 20 },
    seed: "x",
  });
  assert.equal(picked.level, null);
  assert.deepEqual(picked.dimensions.map((d) => d.title), ["Emotional Symptoms", "Physical Symptoms"]);

  const nothingReported = pickGuidance({ level: null, scores: { emotional: 0, physical: 0, cognitive: 0 }, seed: "x" });
  assert.deepEqual(nothingReported, { level: null, dimensions: [] });
});
