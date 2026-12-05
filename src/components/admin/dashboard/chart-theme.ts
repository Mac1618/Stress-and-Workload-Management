import type { CheckInLevel } from "@/lib/adviser-dashboard";

// Low/Medium/High mean good → bad, so they keep the app's status colors
// (same hexes as the student charts) and always appear beside a text label.
// "No level yet" and "No check-in" are grays: missing data, not levels.
export const LEVEL_COLOR: Record<CheckInLevel, string> = {
  Low: "#22c55e",
  Medium: "#f59e0b",
  High: "#ef4444",
  Unclassified: "#94a3b8",
  None: "#cbd5e1",
};

/** Text printed inside a filled block, picked by the fill's lightness. */
export const LEVEL_INK: Record<CheckInLevel, string> = {
  Low: "#052e16",
  Medium: "#1c1917",
  High: "#ffffff",
  Unclassified: "#0f172a",
  None: "#1e293b",
};

/** Workload level names. */
export const LEVEL_LABEL: Record<CheckInLevel, string> = {
  Low: "Low",
  Medium: "Medium",
  High: "High",
  Unclassified: "No level yet",
  None: "No check-in",
};

/** Stress level names: the assessment calls the middle level "Moderate". */
export const STRESS_LABEL: Record<CheckInLevel, string> = {
  ...LEVEL_LABEL,
  Medium: "Moderate",
};

export const STRESS_ORDER: CheckInLevel[] = ["Low", "Medium", "High", "Unclassified", "None"];

/** Single-series accent (matches the student stress chart). */
export const ACCENT = "#7c3aed";

/** Recessive chrome: hairline grid and muted axis text. */
export const GRID_COLOR = "#e2e8f0";
export const AXIS_TEXT = { fontSize: 11, fill: "#64748b" };
