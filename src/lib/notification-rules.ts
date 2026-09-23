import { formatDate } from "@/lib/format";
import type { NotificationType } from "@/types/notification";
import type { StressResult } from "@/types/stress-result";
import type { Task } from "@/types/task";

// How far ahead a due date counts as "coming up".
const DEADLINE_WINDOW_DAYS = 3;

export interface DerivedNotification {
  dedupeKey: string;
  type: NotificationType;
  title: string;
  description: string;
  href: string;
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Pure: given what the student has right now, what notifications *should*
// exist? The caller inserts whatever is missing, keyed by dedupeKey so a
// reload can't create the same notification twice.
export function deriveNotifications(
  tasks: Task[],
  latestStress: StressResult | null,
  todayIso: string,
): DerivedNotification[] {
  const derived: DerivedNotification[] = [];
  const windowEnd = addDays(todayIso, DEADLINE_WINDOW_DAYS);

  for (const task of tasks) {
    if (task.status === "Completed") continue;

    if (task.dueDate < todayIso) {
      derived.push({
        dedupeKey: `overdue:${task.id}`,
        type: "overdue",
        title: "Task overdue",
        description: `"${task.title}" was due ${formatDate(task.dueDate)}.`,
        href: "/my-tasks",
      });
    } else if (task.dueDate <= windowEnd) {
      derived.push({
        // Due date is part of the key so rescheduling a task earns a fresh
        // reminder instead of being silently swallowed as a duplicate.
        dedupeKey: `deadline:${task.id}:${task.dueDate}`,
        type: "deadline",
        title: task.dueDate === todayIso ? "Task due today" : "Deadline coming up",
        description: `"${task.title}" is due ${formatDate(task.dueDate)} at ${task.dueTime}.`,
        href: "/my-tasks",
      });
    }
  }

  if (latestStress && latestStress.level === "High") {
    derived.push({
      dedupeKey: `stress:${latestStress.id}`,
      type: "stress",
      title: "High stress detected",
      description:
        "Your last check-in came back high. Take a look at your recommendations for ways to ease the load.",
      href: "/recommendations",
    });
  }

  return derived;
}
