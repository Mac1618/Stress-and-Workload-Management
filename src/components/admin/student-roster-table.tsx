"use client";

import { UserMinus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LevelBadge, StressBadge } from "@/components/shared/badges";
import { useRowAction } from "@/lib/use-action";
import { stressLevelOf } from "@/lib/adviser-dashboard";
import { formatSectionLabel } from "@/lib/labels";
import type { ActionResult } from "@/lib/action-result";
import type { Group, StudentRecord } from "@/types/group";

interface StudentRosterTableProps {
  students: StudentRecord[];
  /** Every section; the current one is left out of "Move to". */
  sections: Group[];
  currentSectionId: string;
  onMove: (studentId: string, sectionId: string) => Promise<ActionResult>;
  onRemove: (studentId: string) => Promise<ActionResult>;
}

export function StudentRosterTable({
  students,
  sections,
  currentSectionId,
  onMove,
  onRemove,
}: StudentRosterTableProps) {
  const move = useRowAction(onMove);
  const remove = useRowAction(onRemove);
  const busy = (id: string) => move.pendingId === id || remove.pendingId === id;
  const error = move.error || remove.error;
  const moveTargets = sections
    .filter((s) => s.id !== currentSectionId)
    .map((s) => ({ value: s.id, label: formatSectionLabel(s) }));

  return (
    <div className="overflow-x-auto">
      {error ? <p className="pb-2 text-sm text-rose-600">{error}</p> : null}
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium text-muted-foreground">
            <th className="py-2 pr-4">Student</th>
            <th className="py-2 pr-4">Workload</th>
            <th className="py-2 pr-4">Stress</th>
            <th className="py-2 pr-4">Open tasks</th>
            <th className="py-2 text-right">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const stress = stressLevelOf(student);
            return (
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
                  <StressBadge level={stress} score={student.stressScore} />
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {student.tasksPending}
                  {student.tasksOverdue > 0 ? (
                    <span className="ml-1.5 text-xs font-medium text-rose-600">
                      ({student.tasksOverdue} overdue)
                    </span>
                  ) : null}
                </td>
                <td className="py-3">
                  <div className="flex items-center justify-end gap-2">
                    {moveTargets.length > 0 ? (
                      <Select
                        value={null}
                        items={moveTargets}
                        disabled={busy(student.id)}
                        onValueChange={(v) => {
                          if (v) move.run(student.id, student.id, v as string);
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          className="w-36"
                          aria-label={`Move ${student.name} to another section`}
                        >
                          <SelectValue placeholder={move.pendingId === student.id ? "Moving..." : "Move to…"} />
                        </SelectTrigger>
                        <SelectContent>
                          {moveTargets.map((target) => (
                            <SelectItem key={target.value} value={target.value}>
                              {target.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : null}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="gap-1.5 text-muted-foreground hover:text-rose-600"
                      disabled={busy(student.id)}
                      loading={remove.pendingId === student.id}
                      aria-label={`Remove ${student.name} from this section`}
                      onClick={() => remove.run(student.id, student.id)}
                    >
                      {remove.pendingId === student.id ? null : <UserMinus className="h-3.5 w-3.5" />}
                      {remove.pendingId === student.id ? "Removing..." : "Remove"}
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
