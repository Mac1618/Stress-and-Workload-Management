"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToTask, type TaskRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import type { Task } from "@/types/task";

interface TasksContextValue {
  tasks: Task[];
  loading: boolean;
  addTask: (task: Task) => Promise<ActionResult>;
  deleteTask: (id: string) => Promise<ActionResult>;
  markComplete: (id: string) => Promise<ActionResult>;
}

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { currentUser } = useAuth();
  // Tagging the cache with the user it belongs to lets `loading` and `tasks`
  // both be derived: signing in as someone else reads as loading again
  // instead of briefly showing the previous account's tasks.
  const [cache, setCache] = useState<{ userId: string | null; tasks: Task[] }>({
    userId: null,
    tasks: [],
  });

  const isCurrent = currentUser !== null && cache.userId === currentUser.id;
  const tasks = useMemo(() => (isCurrent ? cache.tasks : []), [isCurrent, cache.tasks]);
  const loading = currentUser !== null && !isCurrent;

  const setRawTasks = useCallback((update: (current: Task[]) => Task[]) => {
    setCache((current) => ({ ...current, tasks: update(current.tasks) }));
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    const userId = currentUser.id;
    supabase
      .from("tasks")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setCache({ userId, tasks: (data ?? []).map((row) => rowToTask(row as TaskRow)) });
      });
    return () => {
      active = false;
    };
  }, [currentUser, supabase]);

  const addTask = useCallback(
    async (task: Task): Promise<ActionResult> => {
      if (!currentUser) return actionFailed("You're not signed in.");
      const { data, error } = await supabase
        .from("tasks")
        .insert({
          user_id: currentUser.id,
          title: task.title,
          description: task.description,
          subject: task.subject,
          task_type: task.taskType,
          due_date: task.dueDate,
          due_time: task.dueTime,
          created_date: task.createdDate,
          estimated_hours: task.estimatedHours,
          priority: task.priority,
          status: task.status,
          progress: task.progress,
        })
        .select()
        .single();
      if (error || !data) return actionFailed(error?.message);
      setRawTasks((current) => [rowToTask(data as TaskRow), ...current]);
      return ACTION_OK;
    },
    [supabase, currentUser, setRawTasks],
  );

  // State is updated only after the write lands, so the list can never show a
  // change that didn't actually reach the database.
  const deleteTask = useCallback(
    async (id: string): Promise<ActionResult> => {
      const { error } = await supabase.from("tasks").delete().eq("id", id);
      if (error) return actionFailed(error.message);
      setRawTasks((current) => current.filter((t) => t.id !== id));
      return ACTION_OK;
    },
    [supabase, setRawTasks],
  );

  const markComplete = useCallback(
    async (id: string): Promise<ActionResult> => {
      const { error } = await supabase
        .from("tasks")
        .update({ status: "Completed", progress: 100 })
        .eq("id", id);
      if (error) return actionFailed(error.message);
      setRawTasks((current) =>
        current.map((t) => (t.id === id ? { ...t, status: "Completed", progress: 100 } : t)),
      );
      return ACTION_OK;
    },
    [supabase, setRawTasks],
  );

  const value = useMemo(
    () => ({ tasks, loading, addTask, deleteTask, markComplete }),
    [tasks, loading, addTask, deleteTask, markComplete],
  );

  return (
    <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) {
    throw new Error("useTasks must be used within a TasksProvider");
  }
  return ctx;
}
