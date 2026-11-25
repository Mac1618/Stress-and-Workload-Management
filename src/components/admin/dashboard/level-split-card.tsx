import { ChartCard } from "@/components/admin/dashboard/chart-card";
import { SegmentedBar } from "@/components/admin/dashboard/segmented-bar";
import { LEVEL_LABEL, STRESS_ORDER } from "@/components/admin/dashboard/chart-theme";
import { LEVELS, type StressCounts, type WorkloadCounts } from "@/lib/adviser-dashboard";

interface LevelSplitCardProps {
  stress: StressCounts;
  workload: WorkloadCounts;
}

export function LevelSplitCard({ stress, workload }: LevelSplitCardProps) {
  return (
    <ChartCard
      title="Stress & workload right now"
      description="Share of students at each level."
      table={{
        columns: ["Level", "Stress", "Workload"],
        rows: STRESS_ORDER.map((level) => [
          LEVEL_LABEL[level],
          stress[level],
          level === "None" ? "—" : workload[level],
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
            parts={STRESS_ORDER.map((level) => ({ level, value: stress[level] }))}
          />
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
