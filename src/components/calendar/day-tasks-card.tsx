import { CalendarX2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PriorityBadge, StatusBadge } from "@/components/shared/badges";
import { SubjectIcon } from "@/components/tasks/subject-icon";
import { formatDate } from "@/lib/format";
import type { Task } from "@/types/task";

interface DayTasksCardProps {
  dateIso: string;
  tasks: Task[];
}

export function DayTasksCard({ dateIso, tasks }: DayTasksCardProps) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">
          Tasks on {formatDate(dateIso)}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <CalendarX2 className="h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              No tasks due on this day.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {tasks.map((task) => (
              <li
                key={task.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-3"
              >
                <div className="flex items-center gap-3">
                  <SubjectIcon subject={task.subject} />
                  <div>
                    <p className="text-sm font-semibold">{task.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {task.subject} · {task.dueTime}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
