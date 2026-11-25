"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { StressHistoryEntry } from "@/lib/adviser-dashboard";

interface StressHistoryRow {
  user_id: string;
  score: number;
  top_stressors: string[] | null;
  created_at: string;
}

/** Every student's check-ins from the last `weeks` weeks (advisers can read them all). */
export function useStressHistory(weeks: number) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [state, setState] = useState<{ entries: StressHistoryEntry[]; loading: boolean }>({
    entries: [],
    loading: true,
  });

  useEffect(() => {
    let active = true;
    const since = new Date();
    since.setDate(since.getDate() - weeks * 7);

    supabase
      .from("stress_results")
      .select("user_id, score, top_stressors, created_at")
      .gte("created_at", since.toISOString())
      .then(({ data }) => {
        if (!active) return;
        setState({
          entries: ((data ?? []) as StressHistoryRow[]).map((row) => ({
            userId: row.user_id,
            score: row.score,
            createdAt: row.created_at,
            topStressors: row.top_stressors ?? [],
          })),
          loading: false,
        });
      });

    return () => {
      active = false;
    };
  }, [supabase, weeks]);

  return state;
}
