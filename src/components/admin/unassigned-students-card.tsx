"use client";

import { UserPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useRowAction } from "@/lib/use-action";
import type { ActionResult } from "@/lib/action-result";
import type { StudentRecord } from "@/types/group";

interface UnassignedStudentsCardProps {
  students: StudentRecord[];
  targetGroupName: string | null;
  onAssign: (studentId: string) => Promise<ActionResult>;
}

export function UnassignedStudentsCard({
  students,
  targetGroupName,
  onAssign,
}: UnassignedStudentsCardProps) {
  const assign = useRowAction(onAssign);

  return (
    <Card className="gap-3">
      <CardHeader>
        <CardTitle className="text-base">
          Unassigned students
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            {students.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {students.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Every approved student is already in a group.
          </p>
        ) : (
          <ul className="divide-y">
            {students.map((student) => (
              <li key={student.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-slate-200 text-xs font-semibold text-slate-700">
                      {student.avatarInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{student.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{student.email}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="shrink-0 gap-1.5"
                  disabled={!targetGroupName}
                  loading={assign.pendingId === student.id}
                  onClick={() => assign.run(student.id, student.id)}
                >
                  {assign.pendingId === student.id ? null : (
                    <UserPlus className="h-3.5 w-3.5" />
                  )}
                  {assign.pendingId === student.id ? "Adding..." : "Add"}
                </Button>
              </li>
            ))}
          </ul>
        )}

        {assign.error ? <p className="pt-3 text-sm text-rose-600">{assign.error}</p> : null}

        {targetGroupName ? (
          <p className="pt-3 text-xs text-muted-foreground">
            Adding places the student in <strong>{targetGroupName}</strong>.
          </p>
        ) : (
          <p className="pt-3 text-xs text-muted-foreground">
            Select a group first to add students to it.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
