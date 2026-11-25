"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GroupList } from "@/components/admin/group-list";
import { StudentRosterTable } from "@/components/admin/student-roster-table";
import { UnassignedStudentsCard } from "@/components/admin/unassigned-students-card";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useGroups } from "@/context/groups-context";
import { formatSectionLabel } from "@/lib/labels";

export default function AdminGroupsPage() {
  const {
    groups,
    approvedStudents,
    loading,
    addGroup,
    updateGroup,
    deleteGroup,
    assignGroup,
  } = useGroups();

  // Groups load asynchronously now, so rather than syncing this via an
  // effect, we just fall back to the first loaded group whenever nothing
  // has been explicitly selected yet.
  const [selectedGroupIdState, setSelectedGroupIdState] = useState("");
  const selectedGroupId = selectedGroupIdState || groups[0]?.id || "";

  const memberCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const student of approvedStudents) {
      if (student.groupId) counts[student.groupId] = (counts[student.groupId] ?? 0) + 1;
    }
    return counts;
  }, [approvedStudents]);

  const studentsInGroup = approvedStudents.filter((s) => s.groupId === selectedGroupId);
  const unassignedStudents = approvedStudents.filter((s) => !s.groupId);
  const selectedGroup = groups.find((g) => g.id === selectedGroupId);
  const selectedGroupLabel = selectedGroup ? formatSectionLabel(selectedGroup) : null;

  const header = (
    <PageHeader
      title="Groups"
      subtitle="Organize approved students into sections and monitor their workload and stress."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
          <div className="space-y-4">
            <CardSkeleton bodyClassName="h-40" />
            <CardSkeleton bodyClassName="h-32" />
          </div>
          <CardSkeleton bodyClassName="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        <div className="space-y-4">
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
                onUpdate={updateGroup}
                onDelete={async (id) => {
                  const result = await deleteGroup(id);
                  if (result.ok && id === selectedGroupId) setSelectedGroupIdState("");
                  return result;
                }}
              />
            </CardContent>
          </Card>

          <UnassignedStudentsCard
            students={unassignedStudents}
            targetGroupName={selectedGroupLabel}
            onAssign={(studentId) =>
              assignGroup(studentId, selectedGroupId || null)
            }
          />
        </div>

        <Card className="gap-3">
          <CardHeader>
            <CardTitle className="text-base">
              {selectedGroupLabel ?? "Select a group"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {approvedStudents.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No approved students yet. Approve registrations on the{" "}
                <Link href="/admin/students" className="font-medium text-primary hover:underline">
                  Students
                </Link>{" "}
                page first.
              </p>
            ) : (
              <StudentRosterTable
                students={studentsInGroup}
                onRemoveStudent={(studentId) => assignGroup(studentId, null)}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
