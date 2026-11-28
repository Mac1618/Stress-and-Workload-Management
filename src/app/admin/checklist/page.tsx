"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ChecklistExportMenu } from "@/components/admin/checklist-export-menu";
import { ChecklistTable } from "@/components/admin/checklist-table";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useGroups } from "@/context/groups-context";
import {
  UNASSIGNED,
  filterStudents,
  groupBySection,
  sortStudents,
  summarize,
  type ChecklistSort,
} from "@/lib/class-checklist";
import { formatSectionLabel } from "@/lib/labels";

const ALL = "all";

const SORT_ITEMS: { value: ChecklistSort; label: string }[] = [
  { value: "name", label: "Name (A–Z)" },
  { value: "stress", label: "Stress, high first" },
  { value: "workload", label: "Workload, high first" },
  { value: "overdue", label: "Most overdue tasks" },
];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function FilterSelect({
  id,
  label,
  value,
  items,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  items: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <Select
        value={value}
        items={items}
        onValueChange={(v) => {
          if (v) onChange(v as string);
        }}
      >
        <SelectTrigger id={id} className="w-full bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default function ClassChecklistPage() {
  const { groups, students, loading } = useGroups();
  const [grade, setGrade] = useState(ALL);
  const [sectionId, setSectionId] = useState(ALL);
  const [query, setQuery] = useState("");
  const [attentionOnly, setAttentionOnly] = useState(false);
  const [sort, setSort] = useState<ChecklistSort>("name");
  // Fixed for this visit, so "Today" / "Yesterday" stay consistent across rows.
  const [now] = useState(() => new Date());

  const grades = useMemo(
    () =>
      [...new Set(groups.map((g) => g.gradeLevel).filter((g): g is number => g !== null))].sort(
        (a, b) => a - b,
      ),
    [groups],
  );
  const gradeNumber = grade === ALL ? null : Number(grade);
  const sectionsInGrade =
    gradeNumber === null ? groups : groups.filter((g) => g.gradeLevel === gradeNumber);

  const gradeItems = [
    { value: ALL, label: "All grades" },
    ...grades.map((g) => ({ value: String(g), label: `Grade ${g}` })),
  ];
  const sectionItems = [
    { value: ALL, label: "All sections" },
    ...sectionsInGrade.map((g) => ({ value: g.id, label: formatSectionLabel(g) })),
    ...(gradeNumber === null ? [{ value: UNASSIGNED, label: "Not in a section" }] : []),
  ];

  const approvedCount = students.filter((s) => s.status === "approved").length;
  const visible = filterStudents(students, groups, {
    grade: gradeNumber,
    sectionId: sectionId === ALL ? null : sectionId,
    query,
    attentionOnly,
  });
  const blocks = groupBySection(sortStudents(visible, sort), groups);
  const filtered = grade !== ALL || sectionId !== ALL || query.trim() !== "" || attentionOnly;
  const scopeLabel =
    sectionItems.find((item) => item.value === sectionId && sectionId !== ALL)?.label ??
    (gradeNumber === null ? "All sections" : `Grade ${gradeNumber}`);

  function clearFilters() {
    setGrade(ALL);
    setSectionId(ALL);
    setQuery("");
    setAttentionOnly(false);
  }

  const header = (
    <PageHeader
      title="Class Checklist"
      subtitle="Every approved student's tasks, workload, and stress, section by section."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <CardSkeleton bodyClassName="h-20" />
        <CardSkeleton bodyClassName="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <Card className="gap-0 py-4">
        <CardContent className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.4fr)_auto]">
          <FilterSelect
            id="checklist-grade"
            label="Grade"
            value={grade}
            items={gradeItems}
            onChange={(value) => {
              setGrade(value);
              setSectionId(ALL);
            }}
          />
          <FilterSelect
            id="checklist-section"
            label="Section"
            value={sectionId}
            items={sectionItems}
            onChange={setSectionId}
          />
          <FilterSelect
            id="checklist-sort"
            label="Sort by"
            value={sort}
            items={SORT_ITEMS}
            onChange={(value) => setSort(value as ChecklistSort)}
          />
          <div className="space-y-1.5">
            <Label htmlFor="checklist-search" className="text-xs text-muted-foreground">
              Search
            </Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="checklist-search"
                placeholder="Name or email"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="bg-card pl-8"
              />
            </div>
          </div>
          <label className="flex h-8 cursor-pointer items-center gap-2 text-sm whitespace-nowrap">
            <Switch checked={attentionOnly} onCheckedChange={(checked) => setAttentionOnly(checked)} />
            Needs attention only
          </label>
        </CardContent>
      </Card>

      {approvedCount > 0 ? (
        <div className="flex flex-wrap items-start justify-between gap-2 text-sm text-muted-foreground">
          <p className="py-2">
            Showing {visible.length} of {plural(approvedCount, "approved student")}
            {blocks.length > 0 ? ` in ${plural(blocks.length, "group")}` : ""}.
          </p>
          <div className="flex items-start gap-2">
            {filtered ? (
              <Button variant="ghost" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
            <ChecklistExportMenu
              students={blocks.flatMap((block) => block.students)}
              groups={groups}
              scopeLabel={scopeLabel}
            />
          </div>
        </div>
      ) : null}

      {approvedCount === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50">
              <ClipboardCheck className="h-5 w-5 text-indigo-600" />
            </span>
            <p className="font-medium">No approved students yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Approve sign-ups on the{" "}
              <Link href="/admin/students" className="font-medium text-primary hover:underline">
                Students
              </Link>{" "}
              page and they&apos;ll appear here.
            </p>
          </CardContent>
        </Card>
      ) : blocks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <p className="font-medium">No students match these filters</p>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        blocks.map((block) => {
          const summary = summarize(block.students);
          return (
            <Card key={block.id} className="gap-3">
              <CardHeader>
                <CardTitle className="text-base">{block.label}</CardTitle>
                <CardDescription className="flex flex-wrap gap-x-3 gap-y-1">
                  <span>{plural(summary.students, "student")}</span>
                  <span className={summary.highStress > 0 ? "font-medium text-rose-600" : undefined}>
                    {summary.highStress} high stress
                  </span>
                  <span className={summary.highWorkload > 0 ? "font-medium text-amber-700" : undefined}>
                    {summary.highWorkload} high workload
                  </span>
                  <span className={summary.overdueTasks > 0 ? "font-medium text-rose-600" : undefined}>
                    {plural(summary.overdueTasks, "overdue task")}
                  </span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ChecklistTable students={block.students} now={now} />
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
