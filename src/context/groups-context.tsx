"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToGroup, type GroupRow, type ProfileRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import { useWorkloadConfig, type WorkloadLevel } from "@/context/workload-config-context";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import type { GradeLevel } from "@/lib/labels";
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

// Plain (non-hook) async function: fetches groups + students and computes
// each student's live workload/stress, but never touches React state itself.
// Callers (an effect, or an event handler after a mutation) decide when to
// apply the result via setState.
async function fetchGroupsAndStudents(
  supabase: SupabaseClient,
  computeWorkloadLevel: (activeHours: number) => WorkloadLevel,
): Promise<{ groups: Group[]; students: StudentRecord[] }> {
  const [groupsRes, profilesRes, tasksRes, stressRes] = await Promise.all([
    supabase
      .from("groups")
      .select("*")
      .order("grade_level", { ascending: true, nullsFirst: false })
      .order("name"),
    supabase.from("profiles").select("*").eq("role", "student"),
    supabase.from("tasks").select("user_id, status, estimated_hours"),
    supabase
      .from("stress_results")
      .select("user_id, level, created_at")
      .order("created_at", { ascending: false }),
  ]);

  const groups = (groupsRes.data ?? []).map((row) => rowToGroup(row as GroupRow));

  const activeHoursByUser = new Map<string, number>();
  const pendingByUser = new Map<string, number>();
  for (const row of tasksRes.data ?? []) {
    if (row.status !== "Completed") {
      activeHoursByUser.set(
        row.user_id,
        (activeHoursByUser.get(row.user_id) ?? 0) + Number(row.estimated_hours),
      );
      pendingByUser.set(row.user_id, (pendingByUser.get(row.user_id) ?? 0) + 1);
    }
  }

  const latestStressByUser = new Map<string, StudentRecord["stressLevel"]>();
  for (const row of stressRes.data ?? []) {
    if (!latestStressByUser.has(row.user_id)) {
      latestStressByUser.set(row.user_id, row.level as StudentRecord["stressLevel"]);
    }
  }

  const students: StudentRecord[] = ((profilesRes.data ?? []) as ProfileRow[])
    .map((p) => ({
      id: p.id,
      name: p.name,
      email: p.email,
      avatarInitials: p.avatar_initials,
      groupId: p.group_id,
      status: p.status,
      registeredOn: p.created_at,
      workloadLevel: computeWorkloadLevel(activeHoursByUser.get(p.id) ?? 0),
      stressLevel: latestStressByUser.get(p.id) ?? "Low",
      tasksPending: pendingByUser.get(p.id) ?? 0,
    }))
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
    fetchGroupsAndStudents(supabase, computeWorkloadLevel).then((result) => {
      setRawGroups(result.groups);
      setRawStudents(result.students);
      setLoadedFor(userId);
    });
  }, [currentUser, supabase, computeWorkloadLevel]);

  const refetch = useCallback(async () => {
    const result = await fetchGroupsAndStudents(supabase, computeWorkloadLevel);
    setRawGroups(result.groups);
    setRawStudents(result.students);
  }, [supabase, computeWorkloadLevel]);

  const addGroup = useCallback(
    async (name: string, gradeLevel: GradeLevel): Promise<ActionResult> => {
      const trimmed = name.trim();
      if (!trimmed) return actionFailed("Give the group a name.");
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
      if (!trimmed) return actionFailed("Give the group a name.");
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
