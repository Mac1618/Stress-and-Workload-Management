"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TopBar } from "@/components/layout/top-bar";
import { TaskForm } from "@/components/tasks/task-form";
import { useTasks } from "@/context/tasks-context";
import { useAction } from "@/lib/use-action";
import type { Task } from "@/types/task";

export default function AddTaskPage() {
  const router = useRouter();
  const { addTask } = useTasks();
  const create = useAction(addTask);

  async function handleSubmit(task: Task) {
    const result = await create.run(task);
    // Stay on the form when the insert fails, so the typed-in work isn't lost.
    if (result.ok) router.push("/my-tasks");
  }

  function handleCancel() {
    router.push("/my-tasks");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href="/my-tasks"
            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">
              Add New Task / Activity
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Fill in the details of your task to stay organized.
            </p>
          </div>
        </div>
        <TopBar />
      </div>

      <div className="mx-auto max-w-3xl">
        <TaskForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitting={create.pending}
          error={create.error}
        />
      </div>
    </div>
  );
}
