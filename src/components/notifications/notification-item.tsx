import Link from "next/link";
import { AlertCircle, Bell, CalendarClock, Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Notification, NotificationType } from "@/types/notification";

const typeMeta: Record<NotificationType, { icon: typeof Bell; iconClass: string; bgClass: string }> = {
  deadline: { icon: CalendarClock, iconClass: "text-amber-600", bgClass: "bg-amber-100" },
  overdue: { icon: AlertCircle, iconClass: "text-rose-600", bgClass: "bg-rose-100" },
  stress: { icon: Heart, iconClass: "text-violet-600", bgClass: "bg-violet-100" },
  system: { icon: Bell, iconClass: "text-blue-600", bgClass: "bg-blue-100" },
};

interface NotificationItemProps {
  notification: Notification;
  onMarkRead: (id: string) => void;
}

export function NotificationItem({ notification, onMarkRead }: NotificationItemProps) {
  const meta = typeMeta[notification.type];

  return (
    <Link
      href={notification.href}
      onClick={() => onMarkRead(notification.id)}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl px-4 py-3.5 text-left transition-colors hover:bg-accent/50",
        !notification.read && "bg-indigo-50/60",
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
          meta.bgClass,
        )}
      >
        <meta.icon className={cn("h-4 w-4", meta.iconClass)} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm", !notification.read ? "font-semibold" : "font-medium text-muted-foreground")}>
            {notification.title}
          </p>
          {!notification.read ? (
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
          ) : null}
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {notification.description}
        </p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          {notification.timestamp}
        </p>
      </div>
    </Link>
  );
}
