import Link from "next/link";
import { ArrowRight, CalendarClock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PriorityBadge } from "@/components/shared/badges";
import { formatDate } from "@/lib/format";
import type { Task } from "@/types/task";

export function UpcomingDeadlinesCard({ tasks }: { tasks: Task[] }) {
  return (
    <Card className="gap-4">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Upcoming Deadlines</CardTitle>
        <Link
          href="/my-tasks"
          className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:underline"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-2">
        {tasks.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No upcoming deadlines. You&apos;re all caught up!
          </p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-accent/50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50">
                  <CalendarClock className="h-4 w-4 text-emerald-600" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{task.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(task.dueDate)} &bull; {task.dueTime}
                  </p>
                </div>
              </div>
              <PriorityBadge priority={task.priority} />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
