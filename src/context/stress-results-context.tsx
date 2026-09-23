"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToStressResult, type StressResultRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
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
  submitResult: (input: SubmitResultInput) => Promise<ActionResult>;
  hasCompletedOn: (dateIso: string) => boolean;
}

const StressResultsContext = createContext<StressResultsContextValue | null>(null);

export function StressResultsProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const { currentUser } = useAuth();
  // See tasks-context: the cache is tagged with its owner so switching
  // accounts reads as loading rather than showing the last user's history.
  const [cache, setCache] = useState<{ userId: string | null; history: StressResult[] }>({
    userId: null,
    history: [],
  });

  const isCurrent = currentUser !== null && cache.userId === currentUser.id;
  const history = useMemo(() => (isCurrent ? cache.history : []), [isCurrent, cache.history]);
  const loading = currentUser !== null && !isCurrent;

  useEffect(() => {
    if (!currentUser) return;
    let active = true;
    const userId = currentUser.id;
    supabase
      .from("stress_results")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setCache({
          userId,
          history: (data ?? []).map((row) => rowToStressResult(row as StressResultRow)),
        });
      });
    return () => {
      active = false;
    };
  }, [currentUser, supabase]);

  const submitResult = useCallback(
    async ({ score, level, topStressors }: SubmitResultInput): Promise<ActionResult> => {
      if (!currentUser) return actionFailed("You're not signed in.");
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
      if (error || !data) return actionFailed(error?.message);
      setCache((current) => ({
        ...current,
        history: [rowToStressResult(data as StressResultRow), ...current.history],
      }));
      return ACTION_OK;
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
