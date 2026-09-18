export type TaskPriority = "Low" | "Medium" | "High";

export type TaskStatus = "Pending" | "In Progress" | "Completed" | "Overdue";

export interface Task {
  id: string;
  title: string;
  description: string;
  subject: string;
  taskType: string;
  dueDate: string;
  dueTime: string;
  createdDate: string;
  estimatedHours: number;
  priority: TaskPriority;
  status: TaskStatus;
  progress: number;
}
