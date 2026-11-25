import { ChartCard } from "@/components/admin/dashboard/chart-card";

interface TopStressorsCardProps {
  items: { stressor: string; count: number }[];
  /** Students with a check-in in the window: each bar is a share of these. */
  checkedIn: number;
}

export function TopStressorsCard({ items, checkedIn }: TopStressorsCardProps) {
  const plural = (n: number) => `${n} student${n === 1 ? "" : "s"}`;

  return (
    <ChartCard
      title="Top stressors"
      description={`From each student's latest check-in (${plural(checkedIn)}).`}
      table={{
        columns: ["Stressor", "Students"],
        rows: items.map((i) => [i.stressor, i.count]),
      }}
    >
      {items.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No stressors reported yet.
        </p>
      ) : (
        <ul className="space-y-3.5">
          {items.map((item) => (
            <li key={item.stressor}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0">{item.stressor}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {plural(item.count)}
                </span>
              </div>
              <div className="mt-1.5 h-2 rounded-full bg-violet-100 dark:bg-violet-950">
                <div
                  className="h-2 rounded-full bg-violet-600"
                  style={{ width: `${Math.max((item.count / Math.max(checkedIn, 1)) * 100, 2)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </ChartCard>
  );
}
