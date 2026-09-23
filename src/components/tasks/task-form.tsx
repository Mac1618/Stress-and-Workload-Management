"use client";

import { useId, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { getTodayIso } from "@/lib/date";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";

const priorities: TaskPriority[] = ["Low", "Medium", "High"];

const priorityStyles: Record<TaskPriority, string> = {
  Low: "data-[active=true]:bg-emerald-100 data-[active=true]:text-emerald-700 data-[active=true]:border-emerald-300",
  Medium:
    "data-[active=true]:bg-amber-100 data-[active=true]:text-amber-700 data-[active=true]:border-amber-300",
  High: "data-[active=true]:bg-rose-100 data-[active=true]:text-rose-700 data-[active=true]:border-rose-300",
};

const emptyForm = {
  title: "",
  subject: "",
  taskType: "",
  description: "",
  dueDate: "",
  dueTime: "",
  estimatedTime: "",
  startDate: "",
  priority: "Medium" as TaskPriority,
  status: "Pending" as TaskStatus,
  tag: "",
};

interface TaskFormProps {
  onSubmit: (task: Task) => Promise<void>;
  onCancel: () => void;
  submitting?: boolean;
  error?: string;
}

export function TaskForm({ onSubmit, onCancel, submitting = false, error }: TaskFormProps) {
  const formId = useId();
  const [form, setForm] = useState(emptyForm);
  const { config } = useWorkloadConfig();

  const isValid = Boolean(
    form.title &&
      form.subject &&
      form.taskType &&
      form.dueDate &&
      form.estimatedTime,
  );

  async function handleSave() {
    if (!isValid || submitting) return;

    const estimatedOption = config.estimatedTimeOptions.find(
      (option) => option.label === form.estimatedTime,
    );

    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: form.title,
      description: form.description || form.taskType,
      subject: form.subject,
      taskType: form.taskType,
      dueDate: form.dueDate,
      dueTime: form.dueTime || "11:59 PM",
      createdDate: getTodayIso(),
      estimatedHours: estimatedOption?.hours ?? 1,
      priority: form.priority,
      status: form.status,
      progress: form.status === "Completed" ? 100 : 0,
    };

    await onSubmit(newTask);
  }

  return (
    <div className="space-y-4">
      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">1. Task Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor={`${formId}-title`}>
              Task / Activity Title <span className="text-rose-500">*</span>
            </Label>
            <Input
              id={`${formId}-title`}
              placeholder="e.g., General Mathematics Assignment"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label>
              Subject <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={form.subject}
              onValueChange={(value) =>
                setForm((f) => ({ ...f, subject: value ?? "" }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                {config.subjects.map((subject) => (
                  <SelectItem key={subject} value={subject}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>
              Task Type <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={form.taskType}
              onValueChange={(value) =>
                setForm((f) => ({ ...f, taskType: value ?? "" }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                {config.taskTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor={`${formId}-description`}>
              Description (Optional)
            </Label>
            <Textarea
              id={`${formId}-description`}
              placeholder="Add more details about this task..."
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">2. Schedule</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={`${formId}-due-date`}>
              Due Date <span className="text-rose-500">*</span>
            </Label>
            <Input
              id={`${formId}-due-date`}
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${formId}-due-time`}>Due Time (Optional)</Label>
            <Input
              id={`${formId}-due-time`}
              type="time"
              value={form.dueTime}
              onChange={(e) => setForm((f) => ({ ...f, dueTime: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <Label>
              Estimated Time to Complete <span className="text-rose-500">*</span>
            </Label>
            <Select
              value={form.estimatedTime}
              onValueChange={(value) =>
                setForm((f) => ({ ...f, estimatedTime: value ?? "" }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select Estimated Time" />
              </SelectTrigger>
              <SelectContent>
                {config.estimatedTimeOptions.map((option) => (
                  <SelectItem key={option.label} value={option.label}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`${formId}-start-date`}>
              Date to Start (Optional)
            </Label>
            <Input
              id={`${formId}-start-date`}
              type="date"
              value={form.startDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, startDate: e.target.value }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">3. Priority &amp; Status</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Priority Level</Label>
            <div className="flex gap-2">
              {priorities.map((priority) => (
                <button
                  key={priority}
                  type="button"
                  data-active={form.priority === priority}
                  onClick={() => setForm((f) => ({ ...f, priority }))}
                  className={cn(
                    "flex-1 rounded-lg border px-3 py-2 text-sm font-medium text-muted-foreground transition-colors",
                    priorityStyles[priority],
                  )}
                >
                  {priority}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Initial Status</Label>
            <Select
              value={form.status}
              onValueChange={(value) =>
                setForm((f) => ({ ...f, status: (value as TaskStatus) ?? "Pending" }))
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="In Progress">In Progress</SelectItem>
                <SelectItem value="Completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">4. Additional</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1.5">
            <Label htmlFor={`${formId}-tag`}>Add Tag / Category (Optional)</Label>
            <Input
              id={`${formId}-tag`}
              placeholder="e.g., Assignment, Quiz, Project"
              value={form.tag}
              onChange={(e) => setForm((f) => ({ ...f, tag: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      {error ? <p className="text-right text-sm text-rose-600">{error}</p> : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!isValid} loading={submitting}>
          {submitting ? "Saving..." : "Save Task"}
        </Button>
      </div>
    </div>
  );
}
