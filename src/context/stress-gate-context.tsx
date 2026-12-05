"use client";

import { createContext, useContext, useMemo } from "react";
import { useTasks } from "@/context/tasks-context";
import { useStressResults } from "@/context/stress-results-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { countOpenTasks } from "@/lib/workload-level";

interface StressGateContextValue {
  /** True while a High workload student owes their stress assessment. */
  isRequired: boolean;
  /** False until tasks and history have loaded, so nothing redirects early. */
  isReady: boolean;
}

const StressGateContext = createContext<StressGateContextValue | null>(null);

// The stress assessment asks about the past two weeks, so it's due every 14
// days. A High workload makes a due assessment mandatory; Low and Medium
// leave it optional. Centralised here so the redirect, the dashboard banner
// and the assessment page can't disagree about whether it's owed.
export function StressGateProvider({ children }: { children: React.ReactNode }) {
  const { tasks, loading: tasksLoading } = useTasks();
  const { isDue, loading: stressLoading } = useStressResults();
  const { computeWorkloadLevel, loading: configLoading } = useWorkloadConfig();

  const isReady = !tasksLoading && !stressLoading && !configLoading;
  const workloadLevel = computeWorkloadLevel(countOpenTasks(tasks));
  const isRequired = isReady && workloadLevel === "High" && isDue;

  const value = useMemo(() => ({ isRequired, isReady }), [isRequired, isReady]);

  return <StressGateContext.Provider value={value}>{children}</StressGateContext.Provider>;
}

export function useStressGate() {
  const ctx = useContext(StressGateContext);
  if (!ctx) {
    throw new Error("useStressGate must be used within a StressGateProvider");
  }
  return ctx;
}
