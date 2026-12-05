"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BarChart3, CalendarX, HeartPulse, Users } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { CardSkeleton, StatGridSkeleton } from "@/components/shared/skeletons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LevelSplitCard } from "@/components/admin/dashboard/level-split-card";
import { StressTrendCard } from "@/components/admin/dashboard/stress-trend-card";
import { StressBySectionCard } from "@/components/admin/dashboard/stress-by-section-card";
import { TopStressorsCard } from "@/components/admin/dashboard/top-stressors-card";
import { StressWorkloadGridCard } from "@/components/admin/dashboard/stress-workload-grid-card";
import { NeedsAttentionCard } from "@/components/admin/dashboard/needs-attention-card";
import { useStressHistory } from "@/components/admin/dashboard/use-stress-history";
import { useGroups } from "@/context/groups-context";
import { useStressConfig } from "@/context/stress-config-context";
import {
  averageLatestScore,
  countStress,
  countWorkload,
  needsAttention,
  notCheckedInSince,
  scopeStudents,
  stressBySection,
  stressWorkloadGrid,
  topStressors,
  weeklyAverageStress,
} from "@/lib/adviser-dashboard";
import { formatSectionLabel } from "@/lib/labels";
import type { StudentRecord } from "@/types/group";

const WEEKS = 8;
const ALL_GRADES = "all";

function percent(part: number, whole: number): string {
  return whole === 0 ? "0%" : `${Math.round((part / whole) * 100)}%`;
}

export default function AdminDashboardPage() {
  const { groups, students, loading: groupsLoading } = useGroups();
  const { config, computeStressLevel, loading: configLoading } = useStressConfig();
  const history = useStressHistory(WEEKS);
  const [gradeFilter, setGradeFilter] = useState<string>(ALL_GRADES);
  // Fixed for this visit, so every card measures "this week" from the same moment.
  const [now] = useState(() => new Date());

  const grades = useMemo(
    () =>
      [...new Set(groups.map((g) => g.gradeLevel).filter((g): g is number => g !== null))].sort(
        (a, b) => a - b,
      ),
    [groups],
  );
  const grade = gradeFilter === ALL_GRADES ? null : Number(gradeFilter);

  const scoped = useMemo(() => scopeStudents(students, groups, grade), [students, groups, grade]);
  const scopedGroups = useMemo(
    () => (grade === null ? groups : groups.filter((g) => g.gradeLevel === grade)),
    [groups, grade],
  );
  const scopedHistory = useMemo(() => {
    const ids = new Set(scoped.map((s) => s.id));
    return history.entries.filter((e) => ids.has(e.userId));
  }, [history.entries, scoped]);

  const stress = countStress(scoped);
  const rangesSet = config.ranges !== null;
  const averageScore = averageLatestScore(scoped);
  const workload = countWorkload(scoped);
  const pendingApprovals = students.filter((s) => s.status === "pending").length;
  const staleCheckIns = notCheckedInSince(scoped, now, 7);
  const checkedInRecently = new Set(scopedHistory.map((e) => e.userId)).size;

  const sectionLabelOf = (student: StudentRecord) => {
    const group = groups.find((g) => g.id === student.groupId);
    return group ? formatSectionLabel(group) : "Unassigned";
  };

  const header = (
    <PageHeader
      title="Dashboard"
      subtitle="How your students are doing right now, and who might need a check-in."
    />
  );

  if (groupsLoading || configLoading || history.loading) {
    return (
      <div className="space-y-6">
        {header}
        <StatGridSkeleton />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CardSkeleton bodyClassName="h-48" />
          <CardSkeleton bodyClassName="h-48" />
          <CardSkeleton bodyClassName="h-64" />
          <CardSkeleton bodyClassName="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Select
          value={gradeFilter}
          items={[
            { value: ALL_GRADES, label: "All grades" },
            ...grades.map((g) => ({ value: String(g), label: `Grade ${g}` })),
          ]}
          onValueChange={(v) => {
            if (v) setGradeFilter(v);
          }}
        >
          <SelectTrigger className="w-40 bg-card" aria-label="Filter by grade">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_GRADES}>All grades</SelectItem>
            {grades.map((g) => (
              <SelectItem key={g} value={String(g)}>
                Grade {g}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {pendingApprovals > 0 ? (
          <Link
            href="/admin/students"
            className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100"
          >
            {pendingApprovals} student{pendingApprovals === 1 ? "" : "s"} waiting for approval →
          </Link>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Students"
          value={scoped.length}
          sublabel={`Approved, in ${scopedGroups.length} section${scopedGroups.length === 1 ? "" : "s"}`}
          icon={Users}
          cardClassName="bg-indigo-50"
          iconWrapClassName="bg-indigo-100"
          iconClassName="text-indigo-600"
        />
        <StatCard
          {...(rangesSet
            ? {
                label: "High stress",
                value: stress.High,
                sublabel: `${percent(stress.High, scoped.length)} of students, latest check-in`,
              }
            : {
                // No levels until the ranges are set, so show the average score.
                label: "Average stress score",
                value: averageScore === null ? "—" : `${averageScore} / 100`,
                sublabel: "Latest check-ins · levels not set yet",
              })}
          icon={HeartPulse}
          cardClassName="bg-rose-50"
          iconWrapClassName="bg-rose-100"
          iconClassName="text-rose-600"
        />
        <StatCard
          label="High workload"
          value={workload.High}
          sublabel={`${percent(workload.High, scoped.length)} of students`}
          icon={BarChart3}
          cardClassName="bg-amber-50"
          iconWrapClassName="bg-amber-100"
          iconClassName="text-amber-600"
        />
        <StatCard
          label="No check-in this week"
          value={staleCheckIns}
          sublabel={`Of ${scoped.length} students, last 7 days`}
          icon={CalendarX}
          cardClassName="bg-slate-100"
          iconWrapClassName="bg-slate-200"
          iconClassName="text-slate-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LevelSplitCard stress={stress} workload={workload} rangesSet={rangesSet} />
        <StressWorkloadGridCard
          cells={stressWorkloadGrid(scoped)}
          noCheckIn={stress.None}
          noLevel={stress.Unclassified}
          rangesSet={rangesSet}
        />
        <StressTrendCard
          weeks={weeklyAverageStress(scopedHistory, now, WEEKS)}
          ranges={config.ranges}
          levelOf={computeStressLevel}
        />
        <TopStressorsCard items={topStressors(scopedHistory, 5)} checkedIn={checkedInRecently} />
        <StressBySectionCard rows={stressBySection(scoped, scopedGroups)} />
        <NeedsAttentionCard
          students={needsAttention(scoped, 8)}
          sectionLabelOf={sectionLabelOf}
        />
      </div>
    </div>
  );
}
