"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToGroup, type GroupRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import { useWorkloadConfig, type WorkloadLevel } from "@/context/workload-config-context";
import type { Group, StudentRecord } from "@/types/group";

interface GroupsContextValue {
  groups: Group[];
  students: StudentRecord[];
  loading: boolean;
  addGroup: (name: string) => void;
  renameGroup: (id: string, name: string) => void;
  deleteGroup: (id: string) => void;
  moveStudent: (studentId: string, groupId: string) => void;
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
    supabase.from("groups").select("*").order("name"),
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

  const students: StudentRecord[] = (profilesRes.data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    avatarInitials: p.avatar_initials,
    groupId: p.group_id ?? "",
    workloadLevel: computeWorkloadLevel(activeHoursByUser.get(p.id) ?? 0),
    stressLevel: latestStressByUser.get(p.id) ?? "Low",
    tasksPending: pendingByUser.get(p.id) ?? 0,
  }));

  return { groups, students };
}

export function GroupsProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { isAuthenticated } = useAuth();
  const { computeWorkloadLevel } = useWorkloadConfig();
  const [rawGroups, setRawGroups] = useState<Group[]>([]);
  const [rawStudents, setRawStudents] = useState<StudentRecord[]>([]);
  const [rawLoading, setRawLoading] = useState(true);

  const groups = useMemo(
    () => (isAuthenticated ? rawGroups : []),
    [isAuthenticated, rawGroups],
  );
  const students = useMemo(
    () => (isAuthenticated ? rawStudents : []),
    [isAuthenticated, rawStudents],
  );
  const loading = useMemo(
    () => (isAuthenticated ? rawLoading : false),
    [isAuthenticated, rawLoading],
  );

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchGroupsAndStudents(supabase, computeWorkloadLevel).then((result) => {
      setRawGroups(result.groups);
      setRawStudents(result.students);
      setRawLoading(false);
    });
  }, [isAuthenticated, supabase, computeWorkloadLevel]);

  const refetch = useCallback(async () => {
    const result = await fetchGroupsAndStudents(supabase, computeWorkloadLevel);
    setRawGroups(result.groups);
    setRawStudents(result.students);
  }, [supabase, computeWorkloadLevel]);

  const addGroup = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      supabase
        .from("groups")
        .insert({ name: trimmed })
        .then(() => refetch());
    },
    [supabase, refetch],
  );

  const renameGroup = useCallback(
    (id: string, name: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setRawGroups((current) => current.map((g) => (g.id === id ? { ...g, name: trimmed } : g)));
      supabase
        .from("groups")
        .update({ name: trimmed })
        .eq("id", id)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const deleteGroup = useCallback(
    (id: string) => {
      const unassigned = rawGroups.find((g) => g.name === "Unassigned");
      if (unassigned && unassigned.id === id) return;

      (async () => {
        if (unassigned) {
          await supabase.from("profiles").update({ group_id: unassigned.id }).eq("group_id", id);
        }
        await supabase.from("groups").delete().eq("id", id);
        await refetch();
      })();
    },
    [supabase, rawGroups, refetch],
  );

  const moveStudent = useCallback(
    (studentId: string, groupId: string) => {
      setRawStudents((current) =>
        current.map((s) => (s.id === studentId ? { ...s, groupId } : s)),
      );
      supabase
        .from("profiles")
        .update({ group_id: groupId })
        .eq("id", studentId)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const value = useMemo(
    () => ({ groups, students, loading, addGroup, renameGroup, deleteGroup, moveStudent }),
    [groups, students, loading, addGroup, renameGroup, deleteGroup, moveStudent],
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
