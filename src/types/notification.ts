export type NotificationType = "deadline" | "overdue" | "stress" | "system";

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  href: string;
}
