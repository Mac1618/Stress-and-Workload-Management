import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

// Mirrors the 4-up StatCard / WorkloadStatCard row used on the dashboard,
// My Tasks, Workload Analysis and Graphs & Reports.
export function StatGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <Card key={i} className="gap-0">
          <CardContent className="flex items-start justify-between">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// A titled card with a block of body content. `bodyClassName` sets the height
// so a chart card can reserve the same space its chart will take.
export function CardSkeleton({
  bodyClassName = "h-40",
  className,
}: {
  bodyClassName?: string;
  className?: string;
}) {
  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
      </CardHeader>
      <CardContent>
        <Skeleton className={cn("w-full", bodyClassName)} />
      </CardContent>
    </Card>
  );
}

export function TableSkeleton({
  rows = 5,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <Card className="gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-9 w-32" />
      </div>
      <div className="space-y-3">
        <Skeleton className="h-8 w-full" />
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="flex items-center gap-4">
            {Array.from({ length: columns }, (_, col) => (
              <Skeleton
                key={col}
                className={cn("h-6", col === 0 ? "flex-[2]" : "flex-1")}
              />
            ))}
          </div>
        ))}
      </div>
    </Card>
  );
}

// Divided rows inside a single card — notifications, recommendation lists,
// group rosters.
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <Card className="gap-0 p-0">
      <div className="divide-y">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-start gap-3 px-5 py-4">
            <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
