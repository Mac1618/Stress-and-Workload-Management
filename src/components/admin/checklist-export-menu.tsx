"use client";

import { useMemo } from "react";
import { ExportMenu, type ExportOption } from "@/components/shared/export-menu";
import { ACTION_OK, actionFailed } from "@/lib/action-result";
import { exportFileName } from "@/lib/csv";
import { getTodayIso } from "@/lib/date";
import { downloadCsv } from "@/lib/download";
import {
  classCheckInsCsv,
  classSummaryCsv,
  classTasksCsv,
  type StudentCheckIn,
  type StudentTask,
} from "@/lib/exports";
import { getSupabaseClient } from "@/lib/supabase/client";
import { fetchAllRows } from "@/lib/supabase/fetch-all";
import { rowToTask, type TaskRow } from "@/lib/supabase/mappers";
import type { Group, StudentRecord } from "@/types/group";

interface CheckInRow {
  user_id: string;
  score: number;
  level: string | null;
  top_stressors: string[] | null;
  created_at: string;
  emotional_score: number | null;
  physical_score: number | null;
  cognitive_score: number | null;
}

interface ChecklistExportMenuProps {
  /** The students the checklist is showing, in the order it shows them. */
  students: StudentRecord[];
  groups: Group[];
  /** What the filters cover, e.g. "Grade 7 · Sampaguita" or "All sections"; used in file names. */
  scopeLabel: string;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Exports the students on the Class Checklist: summary, every check-in, every task. */
export function ChecklistExportMenu({ students, groups, scopeLabel }: ChecklistExportMenuProps) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const ids = new Set(students.map((s) => s.id));
  const fileName = (kind: string) => exportFileName([kind, scopeLabel], getTodayIso());

  const options: ExportOption[] = [
    {
      id: "summary",
      label: "Student summary",
      description: "One row per student: tasks, workload, stress, last check-in",
      run: async () => {
        downloadCsv(fileName("class summary"), classSummaryCsv(students, groups));
        return ACTION_OK;
      },
    },
    {
      id: "check-ins",
      label: "Stress check-ins",
      description: "Every stress assessment these students have taken",
      run: async () => {
        const { rows, error } = await fetchAllRows<CheckInRow>((from, to) =>
          supabase
            .from("stress_results")
            .select(
              "user_id, score, level, top_stressors, created_at, emotional_score, physical_score, cognitive_score",
            )
            .order("created_at")
            .order("id")
            .range(from, to),
        );
        if (error) return actionFailed(error);
        const checkIns: StudentCheckIn[] = rows
          .filter((row) => ids.has(row.user_id))
          .map((row) => ({
            userId: row.user_id,
            score: row.score,
            level: row.level,
            dimensions:
              row.emotional_score != null && row.physical_score != null && row.cognitive_score != null
                ? {
                    emotional: row.emotional_score,
                    physical: row.physical_score,
                    cognitive: row.cognitive_score,
                  }
                : null,
            topStressors: row.top_stressors ?? [],
            createdAt: row.created_at,
          }));
        if (checkIns.length === 0) {
          return actionFailed("None of these students have taken a stress assessment yet.");
        }
        downloadCsv(fileName("stress check-ins"), classCheckInsCsv(checkIns, students, groups));
        return ACTION_OK;
      },
    },
    {
      id: "tasks",
      label: "Tasks",
      description: "Every task these students have added, with status and due date",
      run: async () => {
        const { rows, error } = await fetchAllRows<TaskRow & { user_id: string }>((from, to) =>
          supabase.from("tasks").select("*").order("created_at").order("id").range(from, to),
        );
        if (error) return actionFailed(error);
        const tasks: StudentTask[] = rows
          .filter((row) => ids.has(row.user_id))
          .map((row) => ({ ...rowToTask(row), userId: row.user_id }));
        if (tasks.length === 0) {
          // The totals say there are tasks but none came back: advisers can't
          // read task rows until migration 0007 has run.
          const expected = students.some((s) => s.tasksPending + s.tasksCompleted > 0);
          return actionFailed(
            expected
              ? "Couldn't read the students' tasks. Run migration 0007 in the Supabase SQL Editor, then try again."
              : "None of these students have added any tasks yet.",
          );
        }
        downloadCsv(fileName("tasks"), classTasksCsv(tasks, students, groups, getTodayIso()));
        return ACTION_OK;
      },
    },
  ];

  return (
    <ExportMenu
      heading={`Exports the ${plural(students.length, "student")} shown (CSV)`}
      options={options}
      disabled={students.length === 0}
    />
  );
}
