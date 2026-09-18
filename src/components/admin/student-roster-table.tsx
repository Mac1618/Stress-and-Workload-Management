"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LevelBadge } from "@/components/shared/badges";
import type { Group, StudentRecord } from "@/types/group";

interface StudentRosterTableProps {
  students: StudentRecord[];
  groups: Group[];
  onMoveStudent: (studentId: string, groupId: string) => void;
}

export function StudentRosterTable({
  students,
  groups,
  onMoveStudent,
}: StudentRosterTableProps) {
  if (students.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No students in this group yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <th className="py-2 pr-4">Student</th>
            <th className="py-2 pr-4">Workload</th>
            <th className="py-2 pr-4">Stress</th>
            <th className="py-2 pr-4">Pending Tasks</th>
            <th className="py-2 pr-4">Group</th>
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
                  <span className="font-medium">{student.name}</span>
                </div>
              </td>
              <td className="py-3 pr-4">
                <LevelBadge level={student.workloadLevel} />
              </td>
              <td className="py-3 pr-4">
                <LevelBadge level={student.stressLevel} />
              </td>
              <td className="py-3 pr-4 text-muted-foreground">
                {student.tasksPending}
              </td>
              <td className="py-3 pr-4">
                <Select
                  value={student.groupId}
                  onValueChange={(value) => value && onMoveStudent(student.id, value)}
                >
                  <SelectTrigger className="h-8 w-40">
                    <SelectValue>
                      {(value: string) =>
                        groups.find((g) => g.id === value)?.name ?? value
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
