import { ChartCard } from "@/components/admin/dashboard/chart-card";
import { LEVELS, type GridCell } from "@/lib/adviser-dashboard";
import { cn } from "@/lib/utils";

// One hue, light → dark, for "how many students". Dark steps take white text.
const STEPS = [
  "bg-violet-100 text-violet-950",
  "bg-violet-200 text-violet-950",
  "bg-violet-300 text-violet-950",
  "bg-violet-500 text-white",
  "bg-violet-700 text-white",
];

function stepFor(count: number, max: number): string {
  if (count === 0) return "bg-muted text-muted-foreground";
  return STEPS[Math.min(STEPS.length - 1, Math.floor(((count - 1) / Math.max(max, 1)) * STEPS.length))];
}

interface StressWorkloadGridCardProps {
  cells: GridCell[];
  /** Students left out because they have never checked in. */
  noCheckIn: number;
}

export function StressWorkloadGridCard({ cells, noCheckIn }: StressWorkloadGridCardProps) {
  const max = Math.max(...cells.map((c) => c.count));
  const rows = [...LEVELS].reverse();

  return (
    <ChartCard
      title="Stress × workload"
      description="Students in each combination. Top-right is high on both."
      table={{
        columns: ["Stress \\ Workload", ...LEVELS],
        rows: rows.map((stress) => [
          stress,
          ...LEVELS.map(
            (workload) =>
              cells.find((c) => c.stress === stress && c.workload === workload)?.count ?? 0,
          ),
        ]),
      }}
    >
      <div className="grid grid-cols-[auto_repeat(3,minmax(0,1fr))] gap-1.5 text-xs">
        <span />
        {LEVELS.map((workload) => (
          <span key={workload} className="pb-1 text-center text-muted-foreground">
            {workload}
          </span>
        ))}
        {rows.map((stress) => (
          <div key={stress} className="contents">
            <span className="flex items-center pr-2 text-muted-foreground">{stress}</span>
            {LEVELS.map((workload) => {
              const count =
                cells.find((c) => c.stress === stress && c.workload === workload)?.count ?? 0;
              const critical = stress === "High" && workload === "High" && count > 0;
              return (
                <div
                  key={workload}
                  title={`${stress} stress · ${workload} workload: ${count} student${count === 1 ? "" : "s"}`}
                  className={cn(
                    "flex h-14 items-center justify-center rounded text-lg font-semibold",
                    stepFor(count, max),
                    critical && "ring-2 ring-rose-500 ring-offset-2 ring-offset-card",
                  )}
                >
                  {count}
                </div>
              );
            })}
          </div>
        ))}
        <span />
        <span className="col-span-3 pt-1 text-center text-muted-foreground">Workload →</span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Rows are stress (latest check-in).
        {noCheckIn > 0
          ? ` ${noCheckIn} student${noCheckIn === 1 ? " hasn't" : "s haven't"} checked in and ${noCheckIn === 1 ? "isn't" : "aren't"} shown.`
          : ""}
      </p>
    </ChartCard>
  );
}
