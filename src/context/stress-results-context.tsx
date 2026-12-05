"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToStressResult, type StressResultRow } from "@/lib/supabase/mappers";
import { useAuth } from "@/context/auth-context";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import { getTodayIso } from "@/lib/date";
import {
  isAssessmentDue,
  nextDueIso,
  type Answers,
  type AssessmentScores,
} from "@/lib/stress-assessment";
import type { StressResult } from "@/types/stress-result";

interface SubmitResultInput {
  scores: AssessmentScores;
  level: StressResult["level"];
  answers: Answers;
  topStressors: string[];
}

interface StressResultsContextValue {
  history: StressResult[];
  latest: StressResult | null;
  loading: boolean;
  submitResult: (input: SubmitResultInput) => Promise<ActionResult>;
  /** True when there's no assessment yet or the last one is 14+ days old. */
  isDue: boolean;
  /** When the next assessment is due (YYYY-MM-DD), or null before the first. */
  nextDue: string | null;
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
    async ({ scores, level, answers, topStressors }: SubmitResultInput): Promise<ActionResult> => {
      if (!currentUser) return actionFailed("You're not signed in.");
      const { data, error } = await supabase
        .from("stress_results")
        .insert({
          user_id: currentUser.id,
          score: scores.overall,
          level,
          emotional_score: scores.emotional,
          physical_score: scores.physical,
          cognitive_score: scores.cognitive,
          answers,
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

  const latest = history[0] ?? null;
  const lastIso = latest?.dateIso ?? null;
  const isDue = isAssessmentDue(lastIso, getTodayIso());
  const nextDue = lastIso ? nextDueIso(lastIso) : null;

  const value = useMemo(
    () => ({ history, latest, loading, submitResult, isDue, nextDue }),
    [history, latest, loading, submitResult, isDue, nextDue],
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
