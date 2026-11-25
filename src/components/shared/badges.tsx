import { cn } from "@/lib/utils";
import type { AccountStatus } from "@/types/auth";
import type { TaskPriority, TaskStatus } from "@/types/task";

const priorityStyles: Record<TaskPriority, string> = {
  Low: "bg-emerald-100 text-emerald-700",
  Medium: "bg-amber-100 text-amber-700",
  High: "bg-rose-100 text-rose-700",
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        priorityStyles[priority],
      )}
    >
      {priority}
    </span>
  );
}

const statusStyles: Record<TaskStatus, string> = {
  Pending: "bg-amber-100 text-amber-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Completed: "bg-emerald-100 text-emerald-700",
  Overdue: "bg-rose-100 text-rose-700",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        statusStyles[status],
      )}
    >
      {status}
    </span>
  );
}

const levelStyles: Record<"Low" | "Medium" | "High", string> = {
  Low: "bg-emerald-100 text-emerald-700",
  Medium: "bg-amber-100 text-amber-700",
  High: "bg-rose-100 text-rose-700",
};

export function LevelBadge({ level }: { level: "Low" | "Medium" | "High" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        levelStyles[level],
      )}
    >
      {level}
    </span>
  );
}

/** Stress from a student's latest check-in, or "No check-in" when there isn't one. */
export function StressBadge({ level }: { level: "Low" | "Medium" | "High" | "None" }) {
  if (level === "None") {
    return (
      <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
        No check-in
      </span>
    );
  }
  return <LevelBadge level={level} />;
}

const accountStatusStyles: Record<AccountStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  blocked: "bg-rose-100 text-rose-700",
};

const accountStatusLabels: Record<AccountStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  blocked: "Blocked",
};

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        accountStatusStyles[status],
      )}
    >
      {accountStatusLabels[status]}
    </span>
  );
}
