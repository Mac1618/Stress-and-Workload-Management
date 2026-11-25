import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LevelBadge } from "@/components/shared/badges";
import { stressLevelOf } from "@/lib/adviser-dashboard";
import type { StudentRecord } from "@/types/group";

interface NeedsAttentionCardProps {
  students: StudentRecord[];
  sectionLabelOf: (student: StudentRecord) => string;
}

export function NeedsAttentionCard({ students, sectionLabelOf }: NeedsAttentionCardProps) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-4 w-4 text-rose-500" aria-hidden />
          Needs attention
        </CardTitle>
        <CardDescription>High stress, high workload, or overdue tasks — worst first.</CardDescription>
        <CardAction>
          <Link href="/admin/groups" className="text-sm font-medium text-primary hover:underline">
            Groups
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {students.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Nobody stands out right now.
          </p>
        ) : (
          <ul className="divide-y">
            {students.map((student) => {
              const stress = stressLevelOf(student);
              return (
                <li key={student.id} className="flex flex-wrap items-center gap-3 py-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-indigo-100 text-xs font-semibold text-indigo-700">
                      {student.avatarInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{student.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {sectionLabelOf(student)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      Stress
                      {stress === "None" ? (
                        <span className="rounded-full bg-muted px-2.5 py-1 font-semibold">
                          No check-in
                        </span>
                      ) : (
                        <LevelBadge level={stress} />
                      )}
                    </span>
                    <span className="flex items-center gap-1">
                      Workload <LevelBadge level={student.workloadLevel} />
                    </span>
                    {student.tasksOverdue > 0 ? (
                      <span className="font-medium text-rose-600">
                        {student.tasksOverdue} overdue
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
