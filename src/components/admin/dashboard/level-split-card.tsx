import { ChartCard } from "@/components/admin/dashboard/chart-card";
import { SegmentedBar } from "@/components/admin/dashboard/segmented-bar";
import { STRESS_LABEL, STRESS_ORDER } from "@/components/admin/dashboard/chart-theme";
import { LEVELS, type StressCounts, type WorkloadCounts } from "@/lib/adviser-dashboard";

interface LevelSplitCardProps {
  stress: StressCounts;
  workload: WorkloadCounts;
  /** False until the stress score ranges are set; stress then has no levels. */
  rangesSet: boolean;
}

const tableLabel = (level: (typeof STRESS_ORDER)[number]) =>
  level === "Medium" ? "Moderate (stress) / Medium (workload)" : STRESS_LABEL[level];

export function LevelSplitCard({ stress, workload, rangesSet }: LevelSplitCardProps) {
  return (
    <ChartCard
      title="Stress & workload right now"
      description="Share of students at each level."
      table={{
        columns: ["Level", "Stress", "Workload"],
        rows: STRESS_ORDER.map((level) => [
          tableLabel(level),
          stress[level],
          level === "None" || level === "Unclassified" ? "—" : workload[level],
        ]),
      }}
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-medium">
            Stress <span className="font-normal text-muted-foreground">· latest check-in</span>
          </p>
          <SegmentedBar
            name="Stress"
            labels={STRESS_LABEL}
            parts={STRESS_ORDER.map((level) => ({ level, value: stress[level] }))}
          />
          {rangesSet ? null : (
            <p className="text-xs text-muted-foreground">
              Stress levels appear once the score ranges are set in Stress Assessment settings.
            </p>
          )}
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium">
            Workload <span className="font-normal text-muted-foreground">· unfinished tasks</span>
          </p>
          <SegmentedBar
            name="Workload"
            parts={LEVELS.map((level) => ({ level, value: workload[level] }))}
          />
        </div>
      </div>
    </ChartCard>
  );
}
