"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToNotification, type NotificationRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import { useTasks } from "@/context/tasks-context";
import { useStressResults } from "@/context/stress-results-context";
import { deriveNotifications } from "@/lib/notification-rules";
import { getTodayIso } from "@/lib/date";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import type { Notification } from "@/types/notification";
import type { StressResult } from "@/types/stress-result";
import type { Task } from "@/types/task";

interface NotificationsContextValue {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  markRead: (id: string) => Promise<ActionResult>;
  markAllRead: () => Promise<ActionResult>;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

// Plain (non-hook) async function so the effect below can apply the result
// with a single inline setState rather than reaching into state from a
// callback. Writes any missing notifications, then returns the full list.
async function syncNotifications(
  supabase: SupabaseClient,
  userId: string,
  tasks: Task[],
  latestStress: StressResult | null,
): Promise<Notification[]> {
  const derived = deriveNotifications(tasks, latestStress, getTodayIso());

  if (derived.length > 0) {
    // ignoreDuplicates leans on the (user_id, dedupe_key) unique index from
    // migration 0002, so re-running this on every load is a no-op.
    await supabase.from("notifications").upsert(
      derived.map((item) => ({
        user_id: userId,
        type: item.type,
        title: item.title,
        description: item.description,
        href: item.href,
        dedupe_key: item.dedupeKey,
      })),
      { onConflict: "user_id,dedupe_key", ignoreDuplicates: true },
    );
  }

  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => rowToNotification(row as NotificationRow));
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { currentUser } = useAuth();
  const { tasks, loading: tasksLoading } = useTasks();
  const { latest, loading: stressLoading } = useStressResults();
  // See tasks-context: tagging the cache with its owner keeps `loading`
  // derived, so switching accounts can't flash the previous user's alerts.
  const [cache, setCache] = useState<{ userId: string | null; items: Notification[] }>({
    userId: null,
    items: [],
  });

  const isCurrent = currentUser !== null && cache.userId === currentUser.id;
  const notifications = useMemo(() => (isCurrent ? cache.items : []), [isCurrent, cache.items]);
  const loading = currentUser !== null && !isCurrent;

  const setRawNotifications = useCallback((update: (current: Notification[]) => Notification[]) => {
    setCache((current) => ({ ...current, items: update(current.items) }));
  }, []);

  // Wait for tasks and stress results before deriving, otherwise the first
  // pass would see an empty task list and generate nothing.
  const sourcesReady = currentUser !== null && !tasksLoading && !stressLoading;

  useEffect(() => {
    if (!sourcesReady || !currentUser) return;
    let active = true;
    const userId = currentUser.id;
    syncNotifications(supabase, userId, tasks, latest).then((result) => {
      if (!active) return;
      setCache({ userId, items: result });
    });
    return () => {
      active = false;
    };
  }, [sourcesReady, currentUser, supabase, tasks, latest]);

  // Marking read stays optimistic: the row is a Link that navigates on click,
  // so the badge has to update before the page changes. The write still
  // reports back, and a failure rolls the badge back rather than lying.
  const markRead = useCallback(
    async (id: string): Promise<ActionResult> => {
      setRawNotifications((current) =>
        current.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("id", id);
      if (error) {
        setRawNotifications((current) =>
          current.map((n) => (n.id === id ? { ...n, read: false } : n)),
        );
        return actionFailed(error.message);
      }
      return ACTION_OK;
    },
    [supabase, setRawNotifications],
  );

  const markAllRead = useCallback(async (): Promise<ActionResult> => {
    if (!currentUser) return actionFailed("You're not signed in.");
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", currentUser.id);
    if (error) return actionFailed(error.message);
    setRawNotifications((current) => current.map((n) => ({ ...n, read: true })));
    return ACTION_OK;
  }, [supabase, currentUser, setRawNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const value = useMemo(
    () => ({ notifications, unreadCount, loading, markRead, markAllRead }),
    [notifications, unreadCount, loading, markRead, markAllRead],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error("useNotifications must be used within a NotificationsProvider");
  }
  return ctx;
}
