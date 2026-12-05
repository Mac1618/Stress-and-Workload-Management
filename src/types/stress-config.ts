import type { StressRanges } from "@/lib/stress-assessment";

export interface StressConfig {
  /**
   * Null until the Low / Moderate / High score ranges have been established
   * through expert review and pilot testing; results show scores only until then.
   */
  ranges: StressRanges | null;
}
