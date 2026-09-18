"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToNotification, type NotificationRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import type { Notification } from "@/types/notification";

interface NotificationsContextValue {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { currentUser } = useAuth();
  const [rawNotifications, setRawNotifications] = useState<Notification[]>([]);
  const [rawLoading, setRawLoading] = useState(true);

  const notifications = useMemo(
    () => (currentUser ? rawNotifications : []),
    [currentUser, rawNotifications],
  );
  const loading = useMemo(() => (currentUser ? rawLoading : false), [currentUser, rawLoading]);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setRawNotifications((data ?? []).map((row) => rowToNotification(row as NotificationRow)));
        setRawLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser, supabase]);

  const markRead = useCallback(
    (id: string) => {
      setRawNotifications((current) =>
        current.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
      supabase
        .from("notifications")
        .update({ read: true })
        .eq("id", id)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const markAllRead = useCallback(() => {
    if (!currentUser) return;
    setRawNotifications((current) => current.map((n) => ({ ...n, read: true })));
    supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", currentUser.id)
      .then(undefined, () => {});
  }, [supabase, currentUser]);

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
