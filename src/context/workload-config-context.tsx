"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToWorkloadConfig, type WorkloadConfigRow } from "@/lib/supabase/mappers";
import { DEFAULT_WORKLOAD_CONFIG } from "@/lib/workload-config-defaults";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import type { WorkloadConfig, WorkloadThresholds } from "@/types/workload-config";

export type WorkloadLevel = "Low" | "Medium" | "High";

interface WorkloadConfigContextValue {
  config: WorkloadConfig;
  loading: boolean;
  updateSubjects: (subjects: string[]) => Promise<ActionResult>;
  updateTaskTypes: (taskTypes: string[]) => Promise<ActionResult>;
  updateThresholds: (thresholds: WorkloadThresholds) => Promise<ActionResult>;
  updateCapacityMaxHours: (hours: number) => Promise<ActionResult>;
  computeWorkloadLevel: (activeHours: number) => WorkloadLevel;
  computeCapacityPercent: (activeHours: number) => number;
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
      if (thresholds.lowMaxHours <= 0 || thresholds.mediumMaxHours <= thresholds.lowMaxHours) {
        return actionFailed(
          "Medium max must be greater than Low max, and both must be positive.",
        );
      }
      const { error } = await supabase
        .from("workload_config")
        .update({
          low_max_hours: thresholds.lowMaxHours,
          medium_max_hours: thresholds.mediumMaxHours,
        })
        .eq("id", 1);
      if (error) return actionFailed(error.message);
      setConfig((current) => ({ ...current, thresholds }));
      return ACTION_OK;
    },
    [supabase],
  );

  const updateCapacityMaxHours = useCallback(
    async (hours: number): Promise<ActionResult> => {
      if (hours <= 0) return actionFailed("Capacity must be greater than zero.");
      const { error } = await supabase
        .from("workload_config")
        .update({ capacity_max_hours: hours })
        .eq("id", 1);
      if (error) return actionFailed(error.message);
      setConfig((current) => ({ ...current, capacityMaxHours: hours }));
      return ACTION_OK;
    },
    [supabase],
  );

  const computeWorkloadLevel = useCallback(
    (activeHours: number): WorkloadLevel => {
      if (activeHours <= config.thresholds.lowMaxHours) return "Low";
      if (activeHours <= config.thresholds.mediumMaxHours) return "Medium";
      return "High";
    },
    [config.thresholds],
  );

  const computeCapacityPercent = useCallback(
    (activeHours: number) => {
      if (config.capacityMaxHours <= 0) return 0;
      return Math.min(100, Math.round((activeHours / config.capacityMaxHours) * 100));
    },
    [config.capacityMaxHours],
  );

  const value = useMemo(
    () => ({
      config,
      loading,
      updateSubjects,
      updateTaskTypes,
      updateThresholds,
      updateCapacityMaxHours,
      computeWorkloadLevel,
      computeCapacityPercent,
    }),
    [
      config,
      loading,
      updateSubjects,
      updateTaskTypes,
      updateThresholds,
      updateCapacityMaxHours,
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
