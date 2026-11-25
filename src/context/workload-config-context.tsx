"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToWorkloadConfig, type WorkloadConfigRow } from "@/lib/supabase/mappers";
import { DEFAULT_WORKLOAD_CONFIG } from "@/lib/workload-config-defaults";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import { capacityPercentFor, workloadLevelFor } from "@/lib/workload-level";
import type { WorkloadConfig, WorkloadThresholds } from "@/types/workload-config";

export type WorkloadLevel = "Low" | "Medium" | "High";

interface WorkloadConfigContextValue {
  config: WorkloadConfig;
  loading: boolean;
  updateSubjects: (subjects: string[]) => Promise<ActionResult>;
  updateTaskTypes: (taskTypes: string[]) => Promise<ActionResult>;
  updateThresholds: (thresholds: WorkloadThresholds) => Promise<ActionResult>;
  updateCapacityMaxTasks: (tasks: number) => Promise<ActionResult>;
  /** Level for a count of unfinished tasks. */
  computeWorkloadLevel: (openTasks: number) => WorkloadLevel;
  computeCapacityPercent: (openTasks: number) => number;
}

const WorkloadConfigContext = createContext<WorkloadConfigContextValue | null>(null);

export function WorkloadConfigProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [config, setConfig] = useState<WorkloadConfig>(DEFAULT_WORKLOAD_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from("workload_config")
      .select("*")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        if (data) {
          setConfig(rowToWorkloadConfig(data as WorkloadConfigRow));
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [supabase]);

  const updateSubjects = useCallback(
    async (subjects: string[]): Promise<ActionResult> => {
      if (subjects.length === 0) return actionFailed("Keep at least one subject.");
      const { error } = await supabase
        .from("workload_config")
        .update({ subjects })
        .eq("id", 1);
      if (error) return actionFailed(error.message);
      setConfig((current) => ({ ...current, subjects }));
      return ACTION_OK;
    },
    [supabase],
  );

  const updateTaskTypes = useCallback(
    async (taskTypes: string[]): Promise<ActionResult> => {
      if (taskTypes.length === 0) return actionFailed("Keep at least one task type.");
      const { error } = await supabase
        .from("workload_config")
        .update({ task_types: taskTypes })
        .eq("id", 1);
      if (error) return actionFailed(error.message);
      setConfig((current) => ({ ...current, taskTypes }));
      return ACTION_OK;
    },
    [supabase],
  );

  const updateThresholds = useCallback(
    async (thresholds: WorkloadThresholds): Promise<ActionResult> => {
      const { lowMaxTasks: low, mediumMaxTasks: medium } = thresholds;
      if (!Number.isInteger(low) || !Number.isInteger(medium) || low < 1 || medium <= low) {
        return actionFailed(
          "Use whole numbers: Low must be at least 1, and Medium must be more than Low.",
        );
      }
      const { error } = await supabase
        .from("workload_config")
        .update({ low_max_tasks: low, medium_max_tasks: medium })
        .eq("id", 1);
      if (error) return actionFailed(error.message);
      setConfig((current) => ({ ...current, thresholds }));
      return ACTION_OK;
    },
    [supabase],
  );

  const updateCapacityMaxTasks = useCallback(
    async (tasks: number): Promise<ActionResult> => {
      if (!Number.isInteger(tasks) || tasks <= 0) {
        return actionFailed("Capacity must be a whole number greater than zero.");
      }
      const { error } = await supabase
        .from("workload_config")
        .update({ capacity_max_tasks: tasks })
        .eq("id", 1);
      if (error) return actionFailed(error.message);
      setConfig((current) => ({ ...current, capacityMaxTasks: tasks }));
      return ACTION_OK;
    },
    [supabase],
  );

  const computeWorkloadLevel = useCallback(
    (openTasks: number): WorkloadLevel => workloadLevelFor(openTasks, config.thresholds),
    [config.thresholds],
  );

  const computeCapacityPercent = useCallback(
    (openTasks: number) => capacityPercentFor(openTasks, config.capacityMaxTasks),
    [config.capacityMaxTasks],
  );

  const value = useMemo(
    () => ({
      config,
      loading,
      updateSubjects,
      updateTaskTypes,
      updateThresholds,
      updateCapacityMaxTasks,
      computeWorkloadLevel,
      computeCapacityPercent,
    }),
    [
      config,
      loading,
      updateSubjects,
      updateTaskTypes,
      updateThresholds,
      updateCapacityMaxTasks,
      computeWorkloadLevel,
      computeCapacityPercent,
    ],
  );

  return (
    <WorkloadConfigContext.Provider value={value}>
      {children}
    </WorkloadConfigContext.Provider>
  );
}

export function useWorkloadConfig() {
  const ctx = useContext(WorkloadConfigContext);
  if (!ctx) {
    throw new Error("useWorkloadConfig must be used within a WorkloadConfigProvider");
  }
  return ctx;
}
