"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GroupList } from "@/components/admin/group-list";
import { StudentRosterTable } from "@/components/admin/student-roster-table";
import { useGroups } from "@/context/groups-context";

export default function AdminGroupsPage() {
  const { groups, students, addGroup, renameGroup, deleteGroup, moveStudent } = useGroups();

  // Groups load asynchronously now, so rather than syncing this via an
  // effect, we just fall back to the first loaded group whenever nothing
  // has been explicitly selected yet.
  const [selectedGroupIdState, setSelectedGroupIdState] = useState("");
  const selectedGroupId = selectedGroupIdState || groups[0]?.id || "";

  const memberCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const student of students) {
      counts[student.groupId] = (counts[student.groupId] ?? 0) + 1;
    }
    return counts;
  }, [students]);

  const studentsInGroup = students.filter((s) => s.groupId === selectedGroupId);
  const selectedGroup = groups.find((g) => g.id === selectedGroupId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Groups"
        subtitle="Organize students into groups and monitor their workload and stress."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="gap-3">
          <CardHeader>
            <CardTitle className="text-base">Groups</CardTitle>
          </CardHeader>
          <CardContent>
            <GroupList
              groups={groups}
              selectedGroupId={selectedGroupId}
              memberCounts={memberCounts}
              onSelect={setSelectedGroupIdState}
              onAdd={addGroup}
              onRename={renameGroup}
              onDelete={(id) => {
                deleteGroup(id);
                if (id === selectedGroupId) setSelectedGroupIdState("");
              }}
            />
          </CardContent>
        </Card>

        <Card className="gap-3">
          <CardHeader>
            <CardTitle className="text-base">
              {selectedGroup?.name ?? "Select a group"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StudentRosterTable
              students={studentsInGroup}
              groups={groups}
              onMoveStudent={moveStudent}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
