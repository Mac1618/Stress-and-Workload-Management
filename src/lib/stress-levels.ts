export type StressLevelLabel = "Low" | "Medium" | "High";

export interface StressLevelMeta {
  emoji: string;
  bgClass: string;
}

const LEVEL_META: Record<StressLevelLabel, StressLevelMeta> = {
  Low: { emoji: "😄", bgClass: "bg-emerald-100 text-emerald-700" },
  Medium: { emoji: "😐", bgClass: "bg-amber-100 text-amber-700" },
  High: { emoji: "😣", bgClass: "bg-rose-100 text-rose-700" },
};

export function getStressLevelMeta(level: StressLevelLabel): StressLevelMeta {
  return LEVEL_META[level];
}
