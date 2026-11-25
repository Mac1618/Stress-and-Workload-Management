"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Pencil, School, Trash2, UserPlus, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SectionList } from "@/components/admin/section-list";
import { SectionFormDialog } from "@/components/admin/section-form-dialog";
import { DeleteSectionDialog } from "@/components/admin/delete-section-dialog";
import { AddStudentsDialog } from "@/components/admin/add-students-dialog";
import { StudentRosterTable } from "@/components/admin/student-roster-table";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useGroups } from "@/context/groups-context";
import { ACTION_OK, type ActionResult } from "@/lib/action-result";
import { stressLevelOf } from "@/lib/adviser-dashboard";
import { formatSectionLabel, type GradeLevel } from "@/lib/labels";
import type { Group } from "@/types/group";

type FormState = { mode: "create" } | { mode: "edit"; section: Group };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function StudentsPageLink() {
  return (
    <Link href="/admin/students" className="font-medium text-primary hover:underline">
      Students
    </Link>
  );
}

export default function AdminGradeAndSectionPage() {
  const { groups, approvedStudents, loading, addGroup, updateGroup, deleteGroup, assignGroup } =
    useGroups();

  const [selectedIdState, setSelectedIdState] = useState("");
  // After "Create section", jump to the new one once it shows up in the list.
  const [justCreated, setJustCreated] = useState<{ name: string; grade: GradeLevel } | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [deleting, setDeleting] = useState<Group | null>(null);
  const [adding, setAdding] = useState(false);

  const created = justCreated
    ? groups.find((g) => g.name === justCreated.name && g.gradeLevel === justCreated.grade)
    : undefined;
  // Falls back to the first section while nothing (or a deleted one) is selected.
  const selectedId =
    created?.id ??
    (groups.some((g) => g.id === selectedIdState) ? selectedIdState : (groups[0]?.id ?? ""));
  const selected = groups.find((g) => g.id === selectedId) ?? null;

  const memberCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of approvedStudents) {
      if (s.groupId) counts[s.groupId] = (counts[s.groupId] ?? 0) + 1;
    }
    return counts;
  }, [approvedStudents]);

  const inSection = approvedStudents.filter((s) => s.groupId === selectedId);
  const notInSection = approvedStudents.filter((s) => !s.groupId);
  const highStress = inSection.filter((s) => stressLevelOf(s) === "High").length;
  const highWorkload = inSection.filter((s) => s.workloadLevel === "High").length;
  const selectedLabel = selected ? formatSectionLabel(selected) : "";

  function selectSection(id: string) {
    setJustCreated(null);
    setSelectedIdState(id);
  }

  async function saveSection(name: string, grade: GradeLevel | null): Promise<ActionResult> {
    if (form?.mode === "edit") return updateGroup(form.section.id, name, grade);
    const gradeLevel = grade ?? 7;
    const result = await addGroup(name, gradeLevel);
    if (result.ok) setJustCreated({ name: name.trim(), grade: gradeLevel });
    return result;
  }

  async function addStudents(ids: string[]): Promise<ActionResult> {
    for (const id of ids) {
      const result = await assignGroup(id, selectedId);
      if (!result.ok) return result;
    }
    return ACTION_OK;
  }

  const header = (
    <PageHeader
      title="Grade and Section"
      subtitle="Create a section for each class, then add your approved students to it."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
          <CardSkeleton bodyClassName="h-64" />
          <CardSkeleton bodyClassName="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      {notInSection.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <strong>{plural(notInSection.length, "approved student")}</strong>{" "}
            {notInSection.length === 1 ? "isn't" : "aren't"} in a section yet.
            {selected ? null : " Create a section first, then add them."}
          </p>
          {selected ? (
            <Button size="sm" className="shrink-0 gap-1.5" onClick={() => setAdding(true)}>
              <UserPlus className="h-4 w-4" />
              Add to {selectedLabel}
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[280px_1fr]">
        <Card className="gap-3">
          <CardHeader>
            <CardTitle className="text-base">Sections</CardTitle>
            <CardDescription>Pick one to see its students.</CardDescription>
          </CardHeader>
          <CardContent>
            <SectionList
              sections={groups}
              selectedId={selectedId}
              memberCounts={memberCounts}
              onSelect={selectSection}
              onCreate={() => setForm({ mode: "create" })}
            />
          </CardContent>
        </Card>

        {selected ? (
          <Card className="gap-4">
            <CardHeader>
              <CardTitle className="text-lg">{selectedLabel}</CardTitle>
              <CardDescription>
                {plural(inSection.length, "student")}
                {inSection.length > 0
                  ? ` · ${highStress} high stress · ${highWorkload} high workload`
                  : ""}
              </CardDescription>
              <CardAction className="flex flex-wrap justify-end gap-2">
                <Button
                  size="sm"
                  className="gap-1.5"
                  disabled={notInSection.length === 0}
                  title={
                    notInSection.length === 0
                      ? "Every approved student is already in a section"
                      : undefined
                  }
                  onClick={() => setAdding(true)}
                >
                  <UserPlus className="h-4 w-4" />
                  Add students
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => setForm({ mode: "edit", section: selected })}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-rose-600 hover:text-rose-700"
                  onClick={() => setDeleting(selected)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              {inSection.length > 0 ? (
                <StudentRosterTable
                  students={inSection}
                  sections={groups}
                  currentSectionId={selected.id}
                  onMove={(studentId, sectionId) => assignGroup(studentId, sectionId)}
                  onRemove={(studentId) => assignGroup(studentId, null)}
                />
              ) : (
                <div className="flex flex-col items-center gap-3 py-12 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
                    <Users className="h-5 w-5 text-indigo-600" />
                  </span>
                  <p className="font-medium">No students in {selected.name} yet</p>
                  {notInSection.length > 0 ? (
                    <>
                      <p className="max-w-sm text-sm text-muted-foreground">
                        {plural(notInSection.length, "approved student")}{" "}
                        {notInSection.length === 1 ? "is" : "are"} waiting for a section.
                      </p>
                      <Button className="gap-1.5" onClick={() => setAdding(true)}>
                        <UserPlus className="h-4 w-4" />
                        Add students
                      </Button>
                    </>
                  ) : approvedStudents.length === 0 ? (
                    <p className="max-w-sm text-sm text-muted-foreground">
                      No approved students yet. Approve sign-ups on the <StudentsPageLink /> page,
                      then add them here.
                    </p>
                  ) : (
                    <p className="max-w-sm text-sm text-muted-foreground">
                      Every approved student is already in a section. New sign-ups show up here
                      after you approve them on the <StudentsPageLink /> page.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
                <School className="h-5 w-5 text-indigo-600" />
              </span>
              <p className="font-medium">Create your first section</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                A section is one class, like Grade 7 · Sampaguita. Once it exists, you can add
                approved students to it and follow their workload and stress here.
              </p>
              <Button className="gap-1.5" onClick={() => setForm({ mode: "create" })}>
                New section
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {form ? (
        <SectionFormDialog
          section={form.mode === "edit" ? form.section : null}
          onClose={() => setForm(null)}
          onSave={saveSection}
        />
      ) : null}

      {deleting ? (
        <DeleteSectionDialog
          section={deleting}
          memberCount={memberCounts[deleting.id] ?? 0}
          onClose={() => setDeleting(null)}
          onDelete={() => deleteGroup(deleting.id)}
        />
      ) : null}

      {adding && selected ? (
        <AddStudentsDialog
          sectionLabel={selectedLabel}
          students={notInSection}
          onClose={() => setAdding(false)}
          onAdd={addStudents}
        />
      ) : null}
    </div>
  );
}
