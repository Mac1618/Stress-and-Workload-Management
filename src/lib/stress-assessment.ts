// The Academic Stress Assessment exactly as the school's psychologist wrote it
// ("Proposed Content for the Workload and Stress Tracking System"): the 15
// statements, the 0–10 rating scale, and the scoring. Don't reword or reweight
// anything here without their review. Pure, with relative imports only, so
// `node --test` can run it directly.
import type { StressLevel } from "../types/group.ts";

export type Dimension = "emotional" | "physical" | "cognitive";

export interface AssessmentItem {
  id: string;
  text: string;
}

export interface AssessmentSection {
  dimension: Dimension;
  letter: "A" | "B" | "C";
  title: string;
  description: string;
  items: AssessmentItem[];
}

export const ASSESSMENT_INTRO = {
  title: "Know Your Academic Stress Level",
  paragraphs: [
    "Academic responsibilities are an important part of student life. However, assignments, examinations, projects, deadlines, and other school requirements may sometimes contribute to academic stress.",
    "This assessment aims to help students recognize and monitor their experiences related to academic stress in three areas: emotional, physical, and cognitive symptoms.",
    "The results will provide students with appropriate suggestions and strategies for managing their academic responsibilities and maintaining their well-being.",
  ],
  important:
    "This assessment is intended for self-monitoring and educational support. It is not a psychological diagnostic test.",
  instructions: [
    "Read each statement carefully and rate how much you have experienced each situation in relation to your academic responsibilities during the past two weeks.",
    "Use the rating scale below. Choose the number that best represents your experience. There are no right or wrong answers. Please answer honestly.",
  ],
  scaleNote:
    "A rating of 0 represents no experience of the stated situation, while 10 represents the highest degree of experience.",
};

/** Shown with every result: the PDF's required framing. */
export const RESULTS_DISCLAIMER =
  "These results are self-reported academic stress indicators, not clinical diagnoses.";

export const ASSESSMENT_SECTIONS: AssessmentSection[] = [
  {
    dimension: "emotional",
    letter: "A",
    title: "Emotional Symptoms",
    description:
      "These statements assess emotional experiences associated with academic responsibilities.",
    items: [
      { id: "e1", text: "I feel overwhelmed by the number of academic requirements I need to complete." },
      { id: "e2", text: "I feel worried about meeting academic deadlines." },
      { id: "e3", text: "I feel anxious about my academic performance and grades." },
      { id: "e4", text: "I feel irritated or frustrated when I have several school tasks to accomplish." },
      { id: "e5", text: "I feel pressured by the academic expectations of my teachers, family, or myself." },
    ],
  },
  {
    dimension: "physical",
    letter: "B",
    title: "Physical Symptoms",
    description:
      "These statements assess physical experiences associated with academic responsibilities.",
    items: [
      { id: "p1", text: "I feel physically tired because of my academic responsibilities." },
      { id: "p2", text: "I experience headaches during periods of heavy academic workload." },
      { id: "p3", text: "I have difficulty sleeping because I think about my unfinished schoolwork." },
      { id: "p4", text: "I experience muscle tension when dealing with demanding academic tasks." },
      { id: "p5", text: "I feel physically exhausted after completing several academic requirements." },
    ],
  },
  {
    dimension: "cognitive",
    letter: "C",
    title: "Cognitive Symptoms",
    description:
      "These statements assess experiences involving concentration, memory, thinking, and organization when dealing with academic responsibilities.",
    items: [
      { id: "c1", text: "I have difficulty concentrating when completing my academic requirements." },
      { id: "c2", text: "I have difficulty remembering instructions related to my school tasks." },
      { id: "c3", text: "I find it difficult to organize and prioritize my academic requirements." },
      { id: "c4", text: "I have difficulty deciding which academic tasks to complete first." },
      {
        id: "c5",
        text: "I find it difficult to think clearly when I have several academic requirements to accomplish.",
      },
    ],
  },
];

export const ASSESSMENT_ITEMS: AssessmentItem[] = ASSESSMENT_SECTIONS.flatMap((s) => s.items);

export const DIMENSION_TITLE: Record<Dimension, string> = {
  emotional: "Emotional",
  physical: "Physical",
  cognitive: "Cognitive",
};

export const RATING_MIN = 0;
export const RATING_MAX = 10;

export const RATING_SCALE: { min: number; max: number; label: string }[] = [
  { min: 0, max: 0, label: "Not experienced at all" },
  { min: 1, max: 2, label: "Very minimal" },
  { min: 3, max: 4, label: "Mild" },
  { min: 5, max: 6, label: "Moderate" },
  { min: 7, max: 8, label: "High" },
  { min: 9, max: 10, label: "Very high" },
];

export function ratingLabel(rating: number): string {
  return RATING_SCALE.find((r) => rating >= r.min && rating <= r.max)?.label ?? "";
}

/** The statements ask about the past two weeks, so that's how often it's due. */
export const ASSESSMENT_INTERVAL_DAYS = 14;

export type Answers = Record<string, number>;

export interface DimensionScores {
  emotional: number;
  physical: number;
  cognitive: number;
}

export interface AssessmentScores extends DimensionScores {
  overall: number;
}

function isRating(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= RATING_MIN && (value as number) <= RATING_MAX;
}

/** Every one of the 15 statements has a whole-number rating from 0 to 10. */
export function isComplete(answers: Answers): boolean {
  return ASSESSMENT_ITEMS.every((item) => isRating(answers[item.id]));
}

/**
 * Dimension score (%) = dimension total ÷ 50 × 100, and
 * overall score (%) = total of all 15 ÷ 150 × 100, rounded to a whole number.
 */
export function scoreAssessment(answers: Answers): AssessmentScores {
  if (!isComplete(answers)) throw new Error("Rate all 15 statements from 0 to 10.");
  const totalOf = (section: AssessmentSection) =>
    section.items.reduce((sum, item) => sum + answers[item.id], 0);
  const [emotional, physical, cognitive] = ASSESSMENT_SECTIONS.map(totalOf);
  const percentOf = (total: number, max: number) => Math.round((total / max) * 100);
  return {
    emotional: percentOf(emotional, 50),
    physical: percentOf(physical, 50),
    cognitive: percentOf(cognitive, 50),
    overall: percentOf(emotional + physical + cognitive, 150),
  };
}

/** Upper bounds (inclusive) for Low and Moderate; anything above is High. */
export interface StressRanges {
  lowMax: number;
  mediumMax: number;
}

/**
 * The level for an overall score, or null while the score ranges haven't been
 * established. The PDF is explicit: no made-up cutoffs in the meantime.
 */
export function levelFor(score: number, ranges: StressRanges | null): StressLevel | null {
  if (!ranges) return null;
  if (score <= ranges.lowMax) return "Low";
  if (score <= ranges.mediumMax) return "Medium";
  return "High";
}

/** The assessment calls the middle level "Moderate" (it's stored as "Medium"). */
export function stressLevelLabel(level: StressLevel): string {
  return level === "Medium" ? "Moderate" : level;
}

/**
 * The dimension(s) with the highest score; every tied one is included. Empty
 * when nothing was reported, since no dimension stands out.
 */
export function highestDimensions(scores: DimensionScores): Dimension[] {
  const max = Math.max(scores.emotional, scores.physical, scores.cognitive);
  if (max === 0) return [];
  return ASSESSMENT_SECTIONS.map((s) => s.dimension).filter((d) => scores[d] === max);
}

/** The highest-rated statements (rating above 0), ties in questionnaire order. */
export function topStatements(answers: Answers, limit: number): string[] {
  return ASSESSMENT_ITEMS.map((item, index) => ({ item, index, rating: answers[item.id] ?? 0 }))
    .filter((entry) => entry.rating > 0)
    .sort((a, b) => b.rating - a.rating || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.item.text);
}

/** The local date (YYYY-MM-DD) the next assessment is due after one taken on `lastIso`. */
export function nextDueIso(lastIso: string): string {
  const [y, m, d] = lastIso.split("-").map(Number);
  const due = new Date(y, m - 1, d + ASSESSMENT_INTERVAL_DAYS);
  const mm = String(due.getMonth() + 1).padStart(2, "0");
  const dd = String(due.getDate()).padStart(2, "0");
  return `${due.getFullYear()}-${mm}-${dd}`;
}

export function isAssessmentDue(lastIso: string | null, todayIso: string): boolean {
  return lastIso === null || todayIso >= nextDueIso(lastIso);
}
