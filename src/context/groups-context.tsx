"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToGroup, type GroupRow, type ProfileRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import { useWorkloadConfig, type WorkloadLevel } from "@/context/workload-config-context";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import type { GradeLevel } from "@/lib/labels";
import { getTodayIso } from "@/lib/date";
import type { Group, StudentRecord } from "@/types/group";

interface GroupsContextValue {
  groups: Group[];
  /** Every student account, in any status. */
  students: StudentRecord[];
  /** Only approved students — the ones who can actually be put in a section. */
  approvedStudents: StudentRecord[];
  /** The signed-in student's section; null for advisers, unassigned students, and while loading. */
  currentUserGroup: Group | null;
  loading: boolean;
  addGroup: (name: string, gradeLevel: GradeLevel) => Promise<ActionResult>;
  updateGroup: (id: string, name: string, gradeLevel: GradeLevel | null) => Promise<ActionResult>;
  deleteGroup: (id: string) => Promise<ActionResult>;
  assignGroup: (studentId: string, groupId: string | null) => Promise<ActionResult>;
  approveStudent: (studentId: string) => Promise<ActionResult>;
  blockStudent: (studentId: string) => Promise<ActionResult>;
  unblockStudent: (studentId: string) => Promise<ActionResult>;
  rejectStudent: (studentId: string) => Promise<ActionResult>;
}

const GroupsContext = createContext<GroupsContextValue | null>(null);

interface TaskTotals {
  openTasks: number;
  overdueTasks: number;
  completedTasks: number;
}

interface TaskTotalsRow {
  user_id: string;
  active_hours: number | string;
  open_tasks: number;
  overdue_tasks: number;
  // Added in migration 0006; missing until it has run.
  completed_tasks?: number | null;
}

// Advisers get per-student totals from student_task_totals() (migrations 0004
// and 0006) rather than every task row: numbers are all the roster and
// checklist need. Only the Class Checklist's task export reads full rows
// (allowed by migration 0007). A student reads their own rows.
async function fetchTaskTotals(
  supabase: SupabaseClient,
  isAdviser: boolean,
): Promise<Map<string, TaskTotals>> {
  const totals = new Map<string, TaskTotals>();

  if (isAdviser) {
    const { data } = await supabase.rpc("student_task_totals");
    for (const row of (data ?? []) as TaskTotalsRow[]) {
      totals.set(row.user_id, {
        openTasks: row.open_tasks,
        overdueTasks: row.overdue_tasks,
        completedTasks: row.completed_tasks ?? 0,
      });
    }
    return totals;
  }

  const todayIso = getTodayIso();
  const { data } = await supabase.from("tasks").select("user_id, status, due_date");
  for (const row of data ?? []) {
    const current = totals.get(row.user_id) ?? { openTasks: 0, overdueTasks: 0, completedTasks: 0 };
    if (row.status === "Completed") {
      current.completedTasks += 1;
    } else {
      current.openTasks += 1;
      if (row.due_date < todayIso) current.overdueTasks += 1;
    }
    totals.set(row.user_id, current);
  }
  return totals;
}

// Plain (non-hook) async function: fetches groups + students and computes
// each student's live workload/stress, but never touches React state itself.
// Callers (an effect, or an event handler after a mutation) decide when to
// apply the result via setState.
async function fetchGroupsAndStudents(
  supabase: SupabaseClient,
  computeWorkloadLevel: (openTasks: number) => WorkloadLevel,
  isAdviser: boolean,
): Promise<{ groups: Group[]; students: StudentRecord[] }> {
  const [groupsRes, profilesRes, taskTotals, stressRes] = await Promise.all([
    supabase
      .from("groups")
      .select("*")
      .order("grade_level", { ascending: true, nullsFirst: false })
      .order("name"),
    supabase.from("profiles").select("*").eq("role", "student"),
    fetchTaskTotals(supabase, isAdviser),
    supabase
      .from("stress_results")
      .select("user_id, level, score, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const groups = (groupsRes.data ?? []).map((row) => rowToGroup(row as GroupRow));

  const latestStressByUser = new Map<
    string,
    { level: StudentRecord["stressLevel"]; score: number; createdAt: string }
  >();
  for (const row of stressRes.data ?? []) {
    if (!latestStressByUser.has(row.user_id)) {
      latestStressByUser.set(row.user_id, {
        level: (row.level ?? null) as StudentRecord["stressLevel"],
        score: row.score,
        createdAt: row.created_at,
      });
    }
  }

  const students: StudentRecord[] = ((profilesRes.data ?? []) as ProfileRow[])
    .map((p) => {
      const tasks = taskTotals.get(p.id);
      const latestStress = latestStressByUser.get(p.id);
      return {
        id: p.id,
        name: p.name,
        email: p.email,
        avatarInitials: p.avatar_initials,
        groupId: p.group_id,
        status: p.status,
        registeredOn: p.created_at,
        workloadLevel: computeWorkloadLevel(tasks?.openTasks ?? 0),
        stressLevel: latestStress?.level ?? null,
        stressScore: latestStress?.score ?? null,
        lastCheckInAt: latestStress?.createdAt ?? null,
        tasksPending: tasks?.openTasks ?? 0,
        tasksOverdue: tasks?.overdueTasks ?? 0,
        tasksCompleted: tasks?.completedTasks ?? 0,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return { groups, students };
}

// Deleting an account has to go through the server: removing the auth.users
// row needs the service-role key, which must never reach the browser.
async function deleteStudentAccount(
  supabase: SupabaseClient,
  studentId: string,
): Promise<ActionResult> {
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;
  if (!accessToken) return { ok: false, error: "Your session expired. Sign in again." };

  const response = await fetch("/api/admin/students/reject", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ studentId }),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    return { ok: false, error: body?.error ?? "Could not delete the account." };
  }
  return { ok: true };
}

export function GroupsProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { currentUser } = useAuth();
  const { computeWorkloadLevel } = useWorkloadConfig();
  const isAdviser = currentUser?.role === "adviser";
  // Tagged with the viewer it was fetched for — an adviser sees a roster
  // shaped by their own RLS access, so a different account must refetch
  // rather than inherit what the last one saw.
  const [rawGroups, setRawGroups] = useState<Group[]>([]);
  const [rawStudents, setRawStudents] = useState<StudentRecord[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  const isCurrent = currentUser !== null && loadedFor === currentUser.id;
  const groups = useMemo(() => (isCurrent ? rawGroups : []), [isCurrent, rawGroups]);
  const students = useMemo(() => (isCurrent ? rawStudents : []), [isCurrent, rawStudents]);
  const approvedStudents = useMemo(
    () => students.filter((s) => s.status === "approved"),
    [students],
  );
  const loading = currentUser !== null && !isCurrent;
  const currentUserGroup = useMemo(() => {
    const groupId = students.find((s) => s.id === currentUser?.id)?.groupId;
    return groups.find((g) => g.id === groupId) ?? null;
  }, [students, groups, currentUser]);

  useEffect(() => {
    if (!currentUser) return;
    const userId = currentUser.id;
    fetchGroupsAndStudents(supabase, computeWorkloadLevel, isAdviser).then((result) => {
      setRawGroups(result.groups);
      setRawStudents(result.students);
      setLoadedFor(userId);
    });
  }, [currentUser, supabase, computeWorkloadLevel, isAdviser]);

  const refetch = useCallback(async () => {
    const result = await fetchGroupsAndStudents(supabase, computeWorkloadLevel, isAdviser);
    setRawGroups(result.groups);
    setRawStudents(result.students);
  }, [supabase, computeWorkloadLevel, isAdviser]);

  const addGroup = useCallback(
    async (name: string, gradeLevel: GradeLevel): Promise<ActionResult> => {
      const trimmed = name.trim();
      if (!trimmed) return actionFailed("Give the section a name.");
      const { error } = await supabase
        .from("groups")
        .insert({ name: trimmed, grade_level: gradeLevel });
      if (error) return actionFailed(error.message);
      await refetch();
      return ACTION_OK;
    },
    [supabase, refetch],
  );

  // Refetch rather than patch locally: a grade change moves the section in
  // the grade-then-name ordering.
  const updateGroup = useCallback(
    async (id: string, name: string, gradeLevel: GradeLevel | null): Promise<ActionResult> => {
      const trimmed = name.trim();
      if (!trimmed) return actionFailed("Give the section a name.");
      const { error } = await supabase
        .from("groups")
        .update({ name: trimmed, grade_level: gradeLevel })
        .eq("id", id);
      if (error) return actionFailed(error.message);
      await refetch();
      return ACTION_OK;
    },
    [supabase, refetch],
  );

  const deleteGroup = useCallback(
    async (id: string): Promise<ActionResult> => {
      // Members fall back to unassigned rather than disappearing with the group.
      const { error: detachError } = await supabase
        .from("profiles")
        .update({ group_id: null })
        .eq("group_id", id);
      if (detachError) return actionFailed(detachError.message);

      const { error } = await supabase.from("groups").delete().eq("id", id);
      if (error) return actionFailed(error.message);
      await refetch();
      return ACTION_OK;
    },
    [supabase, refetch],
  );

  const assignGroup = useCallback(
    async (studentId: string, groupId: string | null): Promise<ActionResult> => {
      const { error } = await supabase
        .from("profiles")
        .update({ group_id: groupId })
        .eq("id", studentId);
      if (error) return actionFailed(error.message);
      setRawStudents((current) =>
        current.map((s) => (s.id === studentId ? { ...s, groupId } : s)),
      );
      return ACTION_OK;
    },
    [supabase],
  );

  const setStatus = useCallback(
    async (studentId: string, status: StudentRecord["status"]): Promise<ActionResult> => {
      const { error } = await supabase
        .from("profiles")
        .update({ status })
        .eq("id", studentId);
      if (error) return { ok: false, error: error.message };
      setRawStudents((current) =>
        current.map((s) => (s.id === studentId ? { ...s, status } : s)),
      );
      return { ok: true };
    },
    [supabase],
  );

  const approveStudent = useCallback(
    async (studentId: string) => {
      const result = await setStatus(studentId, "approved");
      if (!result.ok) return result;
      // Best-effort welcome notification; approval itself already succeeded,
      // so a failure here shouldn't read as the approval failing.
      await supabase.from("notifications").insert({
        user_id: studentId,
        type: "system",
        title: "Your account was approved",
        description: "Welcome! You can now start adding tasks and tracking your workload.",
        href: "/dashboard",
        dedupe_key: "system:approved",
      });
      return result;
    },
    [setStatus, supabase],
  );

  const blockStudent = useCallback(
    (studentId: string) => setStatus(studentId, "blocked"),
    [setStatus],
  );

  // Back to pending, not straight to approved — unblocking is "let them be
  // considered again", which the adviser then confirms.
  const unblockStudent = useCallback(
    (studentId: string) => setStatus(studentId, "pending"),
    [setStatus],
  );

  const rejectStudent = useCallback(
    async (studentId: string): Promise<ActionResult> => {
      const result = await deleteStudentAccount(supabase, studentId);
      if (!result.ok) return result;
      setRawStudents((current) => current.filter((s) => s.id !== studentId));
      return result;
    },
    [supabase],
  );

  const value = useMemo(
    () => ({
      groups,
      students,
      approvedStudents,
      currentUserGroup,
      loading,
      addGroup,
      updateGroup,
      deleteGroup,
      assignGroup,
      approveStudent,
      blockStudent,
      unblockStudent,
      rejectStudent,
    }),
    [
      groups,
      students,
      approvedStudents,
      currentUserGroup,
      loading,
      addGroup,
      updateGroup,
      deleteGroup,
      assignGroup,
      approveStudent,
      blockStudent,
      unblockStudent,
      rejectStudent,
    ],
  );

  return <GroupsContext.Provider value={value}>{children}</GroupsContext.Provider>;
}

export function useGroups() {
  const ctx = useContext(GroupsContext);
  if (!ctx) {
    throw new Error("useGroups must be used within a GroupsProvider");
  }
  return ctx;
}
