"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  rowToStressQuestion,
  type StressQuestionRow,
} from "@/lib/supabase/mappers";
import { DEFAULT_STRESS_CONFIG } from "@/lib/stress-config-defaults";
import type { StressConfig, StressQuestion, StressThresholds } from "@/types/stress-config";

export type StressLevel = "Low" | "Medium" | "High";

interface StressConfigContextValue {
  config: StressConfig;
  loading: boolean;
  updateThresholds: (thresholds: StressThresholds) => void;
  addQuestion: (text: string, points: number) => void;
  updateQuestion: (id: string, updates: Partial<Omit<StressQuestion, "id">>) => void;
  removeQuestion: (id: string) => void;
  computeStressLevel: (score: number) => StressLevel;
  totalPoints: number;
}

const StressConfigContext = createContext<StressConfigContextValue | null>(null);

export function StressConfigProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [config, setConfig] = useState<StressConfig>(DEFAULT_STRESS_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from("stress_config").select("*").eq("id", 1).maybeSingle(),
      supabase.from("stress_questions").select("*").order("sort_order"),
    ]).then(([{ data: configRow }, { data: questionRows }]) => {
      setConfig({
        thresholds: configRow
          ? { lowMax: configRow.low_max, mediumMax: configRow.medium_max }
          : DEFAULT_STRESS_CONFIG.thresholds,
        questions:
          questionRows && questionRows.length > 0
            ? questionRows.map((row) => rowToStressQuestion(row as StressQuestionRow))
            : DEFAULT_STRESS_CONFIG.questions,
      });
      setLoading(false);
    });
  }, [supabase]);

  const updateThresholds = useCallback(
    (thresholds: StressThresholds) => {
      if (
        thresholds.lowMax <= 0 ||
        thresholds.mediumMax <= thresholds.lowMax ||
        thresholds.mediumMax >= 100
      ) {
        return;
      }
      setConfig((current) => ({ ...current, thresholds }));
      supabase
        .from("stress_config")
        .update({ low_max: thresholds.lowMax, medium_max: thresholds.mediumMax })
        .eq("id", 1)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const addQuestion = useCallback(
    (text: string, points: number) => {
      const trimmed = text.trim();
      if (!trimmed || points <= 0) return;
      supabase
        .from("stress_questions")
        .insert({ text: trimmed, points, sort_order: config.questions.length })
        .select()
        .single()
        .then(({ data }) => {
          if (data) {
            setConfig((current) => ({
              ...current,
              questions: [...current.questions, rowToStressQuestion(data as StressQuestionRow)],
            }));
          }
        });
    },
    [supabase, config.questions.length],
  );

  const updateQuestion = useCallback(
    (id: string, updates: Partial<Omit<StressQuestion, "id">>) => {
      setConfig((current) => ({
        ...current,
        questions: current.questions.map((q) => (q.id === id ? { ...q, ...updates } : q)),
      }));
      const payload: Record<string, string | number> = {};
      if (updates.text !== undefined) payload.text = updates.text;
      if (updates.points !== undefined) payload.points = updates.points;
      supabase
        .from("stress_questions")
        .update(payload)
        .eq("id", id)
        .then(undefined, () => {});
    },
    [supabase],
  );

  const removeQuestion = useCallback(
    (id: string) => {
      setConfig((current) => {
        if (current.questions.length <= 1) return current;
        return {
          ...current,
          questions: current.questions.filter((q) => q.id !== id),
        };
      });
      supabase.from("stress_questions").delete().eq("id", id).then(undefined, () => {});
    },
    [supabase],
  );

  const computeStressLevel = useCallback(
    (score: number): StressLevel => {
      if (score <= config.thresholds.lowMax) return "Low";
      if (score <= config.thresholds.mediumMax) return "Medium";
      return "High";
    },
    [config.thresholds],
  );

  const totalPoints = useMemo(
    () => config.questions.reduce((sum, q) => sum + q.points, 0),
    [config.questions],
  );

  const value = useMemo(
    () => ({
      config,
      loading,
      updateThresholds,
      addQuestion,
      updateQuestion,
      removeQuestion,
      computeStressLevel,
      totalPoints,
    }),
    [
      config,
      loading,
      updateThresholds,
      addQuestion,
      updateQuestion,
      removeQuestion,
      computeStressLevel,
      totalPoints,
    ],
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
