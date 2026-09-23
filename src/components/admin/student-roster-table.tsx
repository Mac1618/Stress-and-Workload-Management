"use client";

import { UserMinus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LevelBadge } from "@/components/shared/badges";
import { useRowAction } from "@/lib/use-action";
import type { ActionResult } from "@/lib/action-result";
import type { StudentRecord } from "@/types/group";

interface StudentRosterTableProps {
  students: StudentRecord[];
  onRemoveStudent: (studentId: string) => Promise<ActionResult>;
}

export function StudentRosterTable({ students, onRemoveStudent }: StudentRosterTableProps) {
  const remove = useRowAction(onRemoveStudent);

  if (students.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No students in this group yet. Add one from the unassigned list below.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      {remove.error ? <p className="pb-2 text-sm text-rose-600">{remove.error}</p> : null}
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <th className="py-2 pr-4">Student</th>
            <th className="py-2 pr-4">Workload</th>
            <th className="py-2 pr-4">Stress</th>
            <th className="py-2 pr-4">Pending Tasks</th>
            <th className="py-2 pr-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id} className="border-b last:border-0">
              <td className="py-3 pr-4">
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
              <td className="py-3 pr-4">
                <LevelBadge level={student.workloadLevel} />
              </td>
              <td className="py-3 pr-4">
                <LevelBadge level={student.stressLevel} />
              </td>
              <td className="py-3 pr-4 text-muted-foreground">{student.tasksPending}</td>
              <td className="py-3 pr-4">
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    loading={remove.pendingId === student.id}
                    onClick={() => remove.run(student.id, student.id)}
                  >
                    {remove.pendingId === student.id ? null : (
                      <UserMinus className="h-3.5 w-3.5" />
                    )}
                    {remove.pendingId === student.id ? "Removing..." : "Remove"}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
