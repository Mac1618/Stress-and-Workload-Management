"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToWorkloadConfig, type WorkloadConfigRow } from "@/lib/supabase/mappers";
import { DEFAULT_WORKLOAD_CONFIG } from "@/lib/workload-config-defaults";
import type { WorkloadConfig, WorkloadThresholds } from "@/types/workload-config";

export type WorkloadLevel = "Low" | "Medium" | "High";

interface WorkloadConfigContextValue {
  config: WorkloadConfig;
  loading: boolean;
  updateSubjects: (subjects: string[]) => void;
  updateTaskTypes: (taskTypes: string[]) => void;
  updateThresholds: (thresholds: WorkloadThresholds) => void;
  updateCapacityMaxHours: (hours: number) => void;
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
    (subjects: string[]) => {
      if (subjects.length === 0) return;
      setConfig((current) => ({ ...current, subjects }));
      supabase
        .from("workload_config")
        .update({ subjects })
        .eq("id", 1)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const updateTaskTypes = useCallback(
    (taskTypes: string[]) => {
      if (taskTypes.length === 0) return;
      setConfig((current) => ({ ...current, taskTypes }));
      supabase
        .from("workload_config")
        .update({ task_types: taskTypes })
        .eq("id", 1)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const updateThresholds = useCallback(
    (thresholds: WorkloadThresholds) => {
      if (thresholds.lowMaxHours <= 0 || thresholds.mediumMaxHours <= thresholds.lowMaxHours) {
        return;
      }
      setConfig((current) => ({ ...current, thresholds }));
      supabase
        .from("workload_config")
        .update({
          low_max_hours: thresholds.lowMaxHours,
          medium_max_hours: thresholds.mediumMaxHours,
        })
        .eq("id", 1)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const updateCapacityMaxHours = useCallback(
    (hours: number) => {
      if (hours <= 0) return;
      setConfig((current) => ({ ...current, capacityMaxHours: hours }));
      supabase
        .from("workload_config")
        .update({ capacity_max_hours: hours })
        .eq("id", 1)
        .then(undefined, () => {});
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
