"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import { levelFor, type StressRanges } from "@/lib/stress-assessment";
import type { StressConfig } from "@/types/stress-config";

export type StressLevel = "Low" | "Medium" | "High";

interface StressConfigContextValue {
  config: StressConfig;
  loading: boolean;
  /** Saves established score ranges; results get a level from then on. */
  updateRanges: (ranges: StressRanges) => Promise<ActionResult>;
  /** Back to scores only, with no level. */
  clearRanges: () => Promise<ActionResult>;
  /** Null while no ranges are set. */
  computeStressLevel: (score: number) => StressLevel | null;
}

const StressConfigContext = createContext<StressConfigContextValue | null>(null);

interface StressConfigRow {
  low_max: number | null;
  medium_max: number | null;
}

function rowToRanges(row: StressConfigRow | null): StressRanges | null {
  if (!row || row.low_max === null || row.medium_max === null) return null;
  return { lowMax: row.low_max, mediumMax: row.medium_max };
}

export function StressConfigProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [config, setConfig] = useState<StressConfig>({ ranges: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("stress_config")
      .select("low_max, medium_max")
      .eq("id", 1)
      .maybeSingle()
      .then(({ data }) => {
        setConfig({ ranges: rowToRanges(data as StressConfigRow | null) });
        setLoading(false);
      });
  }, [supabase]);

  const updateRanges = useCallback(
    async (ranges: StressRanges): Promise<ActionResult> => {
      const { lowMax, mediumMax } = ranges;
      if (
        !Number.isInteger(lowMax) ||
        !Number.isInteger(mediumMax) ||
        lowMax < 0 ||
        mediumMax <= lowMax ||
        mediumMax >= 100
      ) {
        return actionFailed(
          "Use whole numbers: Low's upper score must be 0 or more, and Moderate's must be above it but below 100.",
        );
      }
      const { error } = await supabase
        .from("stress_config")
        .update({ low_max: lowMax, medium_max: mediumMax })
        .eq("id", 1);
      if (error) return actionFailed(error.message);
      setConfig({ ranges });
      return ACTION_OK;
    },
    [supabase],
  );

  const clearRanges = useCallback(async (): Promise<ActionResult> => {
    const { error } = await supabase
      .from("stress_config")
      .update({ low_max: null, medium_max: null })
      .eq("id", 1);
    if (error) return actionFailed(error.message);
    setConfig({ ranges: null });
    return ACTION_OK;
  }, [supabase]);

  const computeStressLevel = useCallback(
    (score: number) => levelFor(score, config.ranges),
    [config.ranges],
  );

  const value = useMemo(
    () => ({ config, loading, updateRanges, clearRanges, computeStressLevel }),
    [config, loading, updateRanges, clearRanges, computeStressLevel],
  );

  return (
    <StressConfigContext.Provider value={value}>
      {children}
    </StressConfigContext.Provider>
  );
}

export function useStressConfig() {
  const ctx = useContext(StressConfigContext);
  if (!ctx) {
    throw new Error("useStressConfig must be used within a StressConfigProvider");
  }
  return ctx;
}
