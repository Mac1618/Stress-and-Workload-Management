"use client";

import { BellOff, CheckCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "@/components/notifications/notification-item";
import { useNotifications } from "@/context/notifications-context";

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on deadlines, reminders, and messages."
      />

      <Card className="gap-0 p-0">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`
              : "You're all caught up."}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            disabled={unreadCount === 0}
            onClick={markAllRead}
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </Button>
        </div>

        {notifications.length === 0 ? (
          <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <BellOff className="h-6 w-6 text-muted-foreground" />
            </span>
            <p className="text-sm text-muted-foreground">No notifications yet.</p>
          </CardContent>
        ) : (
          <div className="divide-y">
            {notifications.map((notification) => (
              <div key={notification.id} className="px-2 py-1">
                <NotificationItem
                  notification={notification}
                  onMarkRead={markRead}
                />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
