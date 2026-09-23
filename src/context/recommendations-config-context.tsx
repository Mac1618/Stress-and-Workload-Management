"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToRecommendation, type RecommendationRow } from "@/lib/supabase/mappers";
import { DEFAULT_RECOMMENDATIONS } from "@/lib/recommendations-defaults";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import type { RecommendationCondition, RecommendationNode } from "@/types/recommendation";

interface RecommendationInput {
  title: string;
  description: string;
  workloadCondition: RecommendationCondition;
  stressCondition: RecommendationCondition;
}

interface RecommendationsConfigContextValue {
  recommendations: RecommendationNode[];
  loading: boolean;
  addRecommendation: (input: RecommendationInput) => Promise<ActionResult>;
  updateRecommendation: (
    id: string,
    updates: Partial<RecommendationInput>,
  ) => Promise<ActionResult>;
  deleteRecommendation: (id: string) => Promise<ActionResult>;
  reorder: (id: string, direction: "up" | "down") => Promise<ActionResult>;
}

const RecommendationsConfigContext =
  createContext<RecommendationsConfigContextValue | null>(null);

export function RecommendationsConfigProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [recommendations, setRecommendations] = useState<RecommendationNode[]>(
    DEFAULT_RECOMMENDATIONS,
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    supabase
      .from("recommendations")
      .select("*")
      .order("sort_order")
      .then(({ data }) => {
        if (!active) return;
        if (data && data.length > 0) {
          setRecommendations(data.map((row) => rowToRecommendation(row as RecommendationRow)));
        }
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [supabase]);

  const addRecommendation = useCallback(
    async (input: RecommendationInput): Promise<ActionResult> => {
      if (!input.title.trim()) return actionFailed("Give the recommendation a title.");
      const nextOrder =
        recommendations.length > 0
          ? Math.max(...recommendations.map((r) => r.order)) + 1
          : 1;
      const { data, error } = await supabase
        .from("recommendations")
        .insert({
          title: input.title,
          description: input.description,
          workload_condition: input.workloadCondition,
          stress_condition: input.stressCondition,
          sort_order: nextOrder,
        })
        .select()
        .single();
      if (error || !data) return actionFailed(error?.message);
      setRecommendations((current) => [
        ...current,
        rowToRecommendation(data as RecommendationRow),
      ]);
      return ACTION_OK;
    },
    [supabase, recommendations],
  );

  const updateRecommendation = useCallback(
    async (id: string, updates: Partial<RecommendationInput>): Promise<ActionResult> => {
      const payload: Record<string, string> = {};
      if (updates.title !== undefined) payload.title = updates.title;
      if (updates.description !== undefined) payload.description = updates.description;
      if (updates.workloadCondition !== undefined) {
        payload.workload_condition = updates.workloadCondition;
      }
      if (updates.stressCondition !== undefined) {
        payload.stress_condition = updates.stressCondition;
      }
      const { error } = await supabase.from("recommendations").update(payload).eq("id", id);
      if (error) return actionFailed(error.message);
      setRecommendations((current) =>
        current.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      );
      return ACTION_OK;
    },
    [supabase],
  );

  const deleteRecommendation = useCallback(
    async (id: string): Promise<ActionResult> => {
      if (recommendations.length <= 1) {
        return actionFailed("Keep at least one recommendation.");
      }
      const { error } = await supabase.from("recommendations").delete().eq("id", id);
      if (error) return actionFailed(error.message);
      setRecommendations((current) => current.filter((r) => r.id !== id));
      return ACTION_OK;
    },
    [supabase, recommendations.length],
  );

  const reorder = useCallback(
    async (id: string, direction: "up" | "down"): Promise<ActionResult> => {
      const sorted = [...recommendations].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((r) => r.id === id);
      const swapWith = direction === "up" ? index - 1 : index + 1;
      if (index === -1 || swapWith < 0 || swapWith >= sorted.length) return ACTION_OK;

      const a = sorted[index];
      const b = sorted[swapWith];
      // Both rows swap sort_order, so the move is only real if both land.
      const [first, second] = await Promise.all([
        supabase.from("recommendations").update({ sort_order: b.order }).eq("id", a.id),
        supabase.from("recommendations").update({ sort_order: a.order }).eq("id", b.id),
      ]);
      const error = first.error ?? second.error;
      if (error) return actionFailed(error.message);

      setRecommendations((current) =>
        current.map((r) => {
          if (r.id === a.id) return { ...r, order: b.order };
          if (r.id === b.id) return { ...r, order: a.order };
          return r;
        }),
      );
      return ACTION_OK;
    },
    [supabase, recommendations],
  );

  const value = useMemo(
    () => ({
      recommendations,
      loading,
      addRecommendation,
      updateRecommendation,
      deleteRecommendation,
      reorder,
    }),
    [recommendations, loading, addRecommendation, updateRecommendation, deleteRecommendation, reorder],
  );

  return (
    <RecommendationsConfigContext.Provider value={value}>
      {children}
    </RecommendationsConfigContext.Provider>
  );
}

export function useRecommendationsConfig() {
  const ctx = useContext(RecommendationsConfigContext);
  if (!ctx) {
    throw new Error(
      "useRecommendationsConfig must be used within a RecommendationsConfigProvider",
    );
  }
  return ctx;
}
