import type { DimensionScores } from "@/lib/stress-assessment";

export interface StressResult {
  id: string;
  /** Overall score, 0–100. */
  score: number;
  /** Null when the result was saved before the score ranges were set. */
  level: "Low" | "Medium" | "High" | null;
  date: string;
  time: string;
  dateIso: string;
  topStressors: string[];
  /** Null for check-ins from the old 10-question form. */
  dimensions: DimensionScores | null;
}
