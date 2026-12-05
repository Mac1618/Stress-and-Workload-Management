import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LevelBadge, StressBadge } from "@/components/shared/badges";
import { stressLevelOf } from "@/lib/adviser-dashboard";
import { checkInLabel } from "@/lib/class-checklist";
import { cn } from "@/lib/utils";
import type { StudentRecord } from "@/types/group";

interface ChecklistTableProps {
  students: StudentRecord[];
  now: Date;
}

/** Read-only: one row per student with their task counts, levels, and last check-in. */
export function ChecklistTable({ students, now }: ChecklistTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium text-muted-foreground">
            <th className="py-2 pr-4">Student</th>
            <th className="py-2 pr-4 text-right">Unfinished</th>
            <th className="py-2 pr-4 text-right">Overdue</th>
            <th className="py-2 pr-4 text-right">Completed</th>
            <th className="py-2 pr-4">Workload</th>
            <th className="py-2 pr-4">Stress</th>
            <th className="py-2">Last check-in</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const lastCheckIn = checkInLabel(student.lastCheckInAt, now);
            return (
              <tr key={student.id} className="border-b last:border-0">
                <td className="py-2.5 pr-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-indigo-100 text-xs font-semibold text-indigo-700">
                        {student.avatarInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{student.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{student.email}</p>
                    </div>
                  </div>
                </td>
                <td className="py-2.5 pr-4 text-right tabular-nums">{student.tasksPending}</td>
                <td
                  className={cn(
                    "py-2.5 pr-4 text-right tabular-nums",
                    student.tasksOverdue > 0 ? "font-semibold text-rose-600" : "text-muted-foreground",
                  )}
                >
                  {student.tasksOverdue}
                </td>
                <td className="py-2.5 pr-4 text-right tabular-nums text-muted-foreground">
                  {student.tasksCompleted}
                </td>
                <td className="py-2.5 pr-4">
                  <LevelBadge level={student.workloadLevel} />
                </td>
                <td className="py-2.5 pr-4">
                  <StressBadge level={stressLevelOf(student)} score={student.stressScore} />
                </td>
                <td
                  className={cn(
                    "py-2.5 text-xs",
                    lastCheckIn === "Never" ? "text-rose-600" : "text-muted-foreground",
                  )}
                >
                  {lastCheckIn}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
