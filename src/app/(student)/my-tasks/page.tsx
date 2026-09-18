import { Suspense } from "react";
import { TasksPageClient } from "@/components/tasks/tasks-page-client";

export default function MyTasksPage() {
  return (
    <Suspense fallback={null}>
      <TasksPageClient />
    </Suspense>
  );
}
