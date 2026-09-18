"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToTask, type TaskRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import type { Task } from "@/types/task";

interface TasksContextValue {
  tasks: Task[];
  loading: boolean;
  addTask: (task: Task) => Promise<void>;
  deleteTask: (id: string) => void;
  markComplete: (id: string) => void;
}

const TasksContext = createContext<TasksContextValue | null>(null);

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { currentUser } = useAuth();
  const [rawTasks, setRawTasks] = useState<Task[]>([]);
  const [rawLoading, setRawLoading] = useState(true);

  // Derived, not synced via effect: nothing to show (and nothing "loading")
  // once there's no signed-in user, without needing a setState in the
  // no-user branch of the fetch effect below.
  const tasks = useMemo(() => (currentUser ? rawTasks : []), [currentUser, rawTasks]);
  const loading = useMemo(() => (currentUser ? rawLoading : false), [currentUser, rawLoading]);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    supabase
      .from("tasks")
      .select("*")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setRawTasks((data ?? []).map((row) => rowToTask(row as TaskRow)));
        setRawLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser, supabase]);

  const addTask = useCallback(
    async (task: Task) => {
      if (!currentUser) return;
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
      if (!error && data) {
        setRawTasks((current) => [rowToTask(data as TaskRow), ...current]);
      }
    },
    [supabase, currentUser],
  );

  const deleteTask = useCallback(
    (id: string) => {
      setRawTasks((current) => current.filter((t) => t.id !== id));
      supabase.from("tasks").delete().eq("id", id).then(undefined, () => {});
    },
    [supabase],
  );

  const markComplete = useCallback(
    (id: string) => {
      setRawTasks((current) =>
        current.map((t) => (t.id === id ? { ...t, status: "Completed", progress: 100 } : t)),
      );
      supabase
        .from("tasks")
        .update({ status: "Completed", progress: 100 })
        .eq("id", id)
        .then(undefined, () => {});
    },
    [supabase],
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
