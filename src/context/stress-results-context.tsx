"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToStressResult, type StressResultRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import type { StressResult } from "@/types/stress-result";

interface SubmitResultInput {
  score: number;
  level: StressResult["level"];
  topStressors: string[];
}

interface StressResultsContextValue {
  history: StressResult[];
  latest: StressResult | null;
  checkinsThisMonth: number;
  loading: boolean;
  submitResult: (input: SubmitResultInput) => Promise<void>;
  hasCompletedOn: (dateIso: string) => boolean;
}

const StressResultsContext = createContext<StressResultsContextValue | null>(null);

export function StressResultsProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { currentUser } = useAuth();
  const [rawHistory, setRawHistory] = useState<StressResult[]>([]);
  const [rawLoading, setRawLoading] = useState(true);

  const history = useMemo(() => (currentUser ? rawHistory : []), [currentUser, rawHistory]);
  const loading = useMemo(() => (currentUser ? rawLoading : false), [currentUser, rawLoading]);

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    supabase
      .from("stress_results")
      .select("*")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setRawHistory((data ?? []).map((row) => rowToStressResult(row as StressResultRow)));
        setRawLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser, supabase]);

  const submitResult = useCallback(
    async ({ score, level, topStressors }: SubmitResultInput) => {
      if (!currentUser) return;
      const { data, error } = await supabase
        .from("stress_results")
        .insert({
          user_id: currentUser.id,
          score,
          level,
          top_stressors: topStressors,
        })
        .select()
        .single();
      if (!error && data) {
        setRawHistory((current) => [rowToStressResult(data as StressResultRow), ...current]);
      }
    },
    [supabase, currentUser],
  );

  const hasCompletedOn = useCallback(
    (dateIso: string) => history.some((r) => r.dateIso === dateIso),
    [history],
  );

  const checkinsThisMonth = useMemo(() => {
    const now = new Date();
    return history.filter((r) => {
      const [y, m] = r.dateIso.split("-").map(Number);
      return y === now.getFullYear() && m === now.getMonth() + 1;
    }).length;
  }, [history]);

  const value = useMemo(
    () => ({
      history,
      latest: history[0] ?? null,
      checkinsThisMonth,
      loading,
      submitResult,
      hasCompletedOn,
    }),
    [history, checkinsThisMonth, loading, submitResult, hasCompletedOn],
  );

  return (
    <StressResultsContext.Provider value={value}>
      {children}
    </StressResultsContext.Provider>
  );
}

export function useStressResults() {
  const ctx = useContext(StressResultsContext);
  if (!ctx) {
    throw new Error("useStressResults must be used within a StressResultsProvider");
  }
  return ctx;
}
