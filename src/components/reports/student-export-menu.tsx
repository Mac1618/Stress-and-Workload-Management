"use client";

import { ExportMenu, type ExportOption } from "@/components/shared/export-menu";
import { useStressResults } from "@/context/stress-results-context";
import { useTasks } from "@/context/tasks-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { ACTION_OK, actionFailed } from "@/lib/action-result";
import { exportFileName } from "@/lib/csv";
import { downloadCsv } from "@/lib/download";
import { myCheckInsCsv, myTasksCsv } from "@/lib/exports";
import { getTodayIso } from "@/lib/date";

/** The signed-in student's own check-ins and tasks, as CSV files. */
export function StudentExportMenu() {
  const { tasks, loading: tasksLoading } = useTasks();
  const { history, loading: historyLoading } = useStressResults();
  const { config, loading: configLoading } = useWorkloadConfig();

  const options: ExportOption[] = [
    {
      id: "check-ins",
      label: "Stress & workload",
      description: "Every stress check-in, with your workload that day",
      run: async () => {
        if (history.length === 0) {
          return actionFailed("You haven't taken a stress assessment yet, so there's nothing to export.");
        }
        const today = getTodayIso();
        downloadCsv(
          exportFileName(["my stress and workload"], today),
          myCheckInsCsv(history, tasks, config.capacityMaxTasks),
        );
        return ACTION_OK;
      },
    },
    {
      id: "tasks",
      label: "Tasks",
      description: "Every task, with its status and due date",
      run: async () => {
        if (tasks.length === 0) return actionFailed("You haven't added any tasks yet.");
        const today = getTodayIso();
        downloadCsv(exportFileName(["my tasks"], today), myTasksCsv(tasks, today));
        return ACTION_OK;
      },
    },
  ];

  return (
    <ExportMenu
      heading="Download as a spreadsheet (CSV)"
      options={options}
      disabled={tasksLoading || historyLoading || configLoading}
    />
  );
}
