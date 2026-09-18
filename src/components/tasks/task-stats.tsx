import { AlertCircle, ClipboardList, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import { CircularProgress } from "@/components/shared/circular-progress";
import type { Task } from "@/types/task";

export function TaskStats({ tasks }: { tasks: Task[] }) {
  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const overdue = tasks.filter((t) => t.status === "Overdue").length;
  const completedPercent =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Tasks"
        value={total}
        sublabel="All Subject Tasks"
        icon={ClipboardList}
        cardClassName="bg-emerald-50"
        iconWrapClassName="bg-emerald-100"
        iconClassName="text-emerald-600"
      />
      <StatCard
        label="Pending Tasks"
        value={pending}
        sublabel="Due Soon"
        icon={Clock}
        cardClassName="bg-amber-50"
        iconWrapClassName="bg-amber-100"
        iconClassName="text-amber-600"
      />
      <Card className="border-none bg-blue-50 shadow-none">
        <CardContent className="flex items-center justify-between px-5 py-4">
          <div>
            <p className="text-sm font-medium text-foreground/70">
              Completed Tasks
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-700">
              {completed}
            </p>
            <p className="mt-1 text-xs text-foreground/60">Completed</p>
          </div>
          <CircularProgress
            value={completedPercent}
            label={`${completedPercent}%`}
            trackClassName="stroke-blue-100"
            progressClassName="stroke-blue-600"
          />
        </CardContent>
      </Card>
      <StatCard
        label="Overdue Tasks"
        value={overdue}
        sublabel="Need Attention"
        icon={AlertCircle}
        cardClassName="bg-violet-50"
        iconWrapClassName="bg-violet-100"
        iconClassName="text-violet-600"
        valueClassName="text-violet-700"
      />
    </div>
  );
}
