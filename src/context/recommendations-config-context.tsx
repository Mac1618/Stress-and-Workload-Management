"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { rowToRecommendation, type RecommendationRow } from "@/lib/supabase/mappers";
import { DEFAULT_RECOMMENDATIONS } from "@/lib/recommendations-defaults";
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
  addRecommendation: (input: RecommendationInput) => void;
  updateRecommendation: (id: string, updates: Partial<RecommendationInput>) => void;
  deleteRecommendation: (id: string) => void;
  reorder: (id: string, direction: "up" | "down") => void;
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
    (input: RecommendationInput) => {
      if (!input.title.trim()) return;
      const nextOrder =
        recommendations.length > 0
          ? Math.max(...recommendations.map((r) => r.order)) + 1
          : 1;
      supabase
        .from("recommendations")
        .insert({
          title: input.title,
          description: input.description,
          workload_condition: input.workloadCondition,
          stress_condition: input.stressCondition,
          sort_order: nextOrder,
        })
        .select()
        .single()
        .then(({ data }) => {
          if (data) {
            setRecommendations((current) => [
              ...current,
              rowToRecommendation(data as RecommendationRow),
            ]);
          }
        });
    },
    [supabase, recommendations],
  );

  const updateRecommendation = useCallback(
    (id: string, updates: Partial<RecommendationInput>) => {
      setRecommendations((current) =>
        current.map((r) => (r.id === id ? { ...r, ...updates } : r)),
      );
      const payload: Record<string, string> = {};
      if (updates.title !== undefined) payload.title = updates.title;
      if (updates.description !== undefined) payload.description = updates.description;
      if (updates.workloadCondition !== undefined) {
        payload.workload_condition = updates.workloadCondition;
      }
      if (updates.stressCondition !== undefined) {
        payload.stress_condition = updates.stressCondition;
      }
      supabase
        .from("recommendations")
        .update(payload)
        .eq("id", id)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const deleteRecommendation = useCallback(
    (id: string) => {
      setRecommendations((current) => {
        if (current.length <= 1) return current;
        return current.filter((r) => r.id !== id);
      });
      supabase.from("recommendations").delete().eq("id", id).then(undefined, () => {});
    },
    [supabase],
  );

  const reorder = useCallback(
    (id: string, direction: "up" | "down") => {
      setRecommendations((current) => {
        const sorted = [...current].sort((a, b) => a.order - b.order);
        const index = sorted.findIndex((r) => r.id === id);
        const swapWith = direction === "up" ? index - 1 : index + 1;
        if (index === -1 || swapWith < 0 || swapWith >= sorted.length) return current;

        const a = sorted[index];
        const b = sorted[swapWith];
        const aOrder = a.order;
        const bOrder = b.order;
        sorted[index] = { ...a, order: bOrder };
        sorted[swapWith] = { ...b, order: aOrder };

        supabase.from("recommendations").update({ sort_order: bOrder }).eq("id", a.id).then(undefined, () => {});
        supabase.from("recommendations").update({ sort_order: aOrder }).eq("id", b.id).then(undefined, () => {});

        return sorted;
      });
    },
    [supabase],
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
