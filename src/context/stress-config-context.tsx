"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  rowToStressQuestion,
  type StressQuestionRow,
} from "@/lib/supabase/mappers";
import { DEFAULT_STRESS_CONFIG } from "@/lib/stress-config-defaults";
import { ACTION_OK, actionFailed, type ActionResult } from "@/lib/action-result";
import type { StressConfig, StressQuestion, StressThresholds } from "@/types/stress-config";

export type StressLevel = "Low" | "Medium" | "High";

interface StressConfigContextValue {
  config: StressConfig;
  loading: boolean;
  updateThresholds: (thresholds: StressThresholds) => Promise<ActionResult>;
  addQuestion: (text: string, points: number) => Promise<ActionResult>;
  /** Local-only edit so typing stays instant; pair with saveQuestion on blur. */
  editQuestion: (id: string, updates: Partial<Omit<StressQuestion, "id">>) => void;
  saveQuestion: (id: string) => Promise<ActionResult>;
  removeQuestion: (id: string) => Promise<ActionResult>;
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
    async (thresholds: StressThresholds): Promise<ActionResult> => {
      if (
        thresholds.lowMax <= 0 ||
        thresholds.mediumMax <= thresholds.lowMax ||
        thresholds.mediumMax >= 100
      ) {
        return actionFailed(
          "Low max must be positive, and Medium max must be greater than Low but less than 100.",
        );
      }
      const { error } = await supabase
        .from("stress_config")
        .update({ low_max: thresholds.lowMax, medium_max: thresholds.mediumMax })
        .eq("id", 1);
      if (error) return actionFailed(error.message);
      setConfig((current) => ({ ...current, thresholds }));
      return ACTION_OK;
    },
    [supabase],
  );

  const addQuestion = useCallback(
    async (text: string, points: number): Promise<ActionResult> => {
      const trimmed = text.trim();
      if (!trimmed || points <= 0) {
        return actionFailed("Enter a question and a points value above zero.");
      }
      const { data, error } = await supabase
        .from("stress_questions")
        .insert({ text: trimmed, points, sort_order: config.questions.length })
        .select()
        .single();
      if (error || !data) return actionFailed(error?.message);
      setConfig((current) => ({
        ...current,
        questions: [...current.questions, rowToStressQuestion(data as StressQuestionRow)],
      }));
      return ACTION_OK;
    },
    [supabase, config.questions.length],
  );

  // Typing shouldn't issue one UPDATE per character, so editing is local and
  // the write happens when the field loses focus.
  const editQuestion = useCallback(
    (id: string, updates: Partial<Omit<StressQuestion, "id">>) => {
      setConfig((current) => ({
        ...current,
        questions: current.questions.map((q) => (q.id === id ? { ...q, ...updates } : q)),
      }));
    },
    [],
  );

  const saveQuestion = useCallback(
    async (id: string): Promise<ActionResult> => {
      const question = config.questions.find((q) => q.id === id);
      if (!question) return actionFailed("That question no longer exists.");
      if (!question.text.trim() || question.points <= 0) {
        return actionFailed("A question needs text and a points value above zero.");
      }
      const { error } = await supabase
        .from("stress_questions")
        .update({ text: question.text, points: question.points })
        .eq("id", id);
      if (error) return actionFailed(error.message);
      return ACTION_OK;
    },
    [supabase, config.questions],
  );

  const removeQuestion = useCallback(
    async (id: string): Promise<ActionResult> => {
      if (config.questions.length <= 1) {
        return actionFailed("Keep at least one question in the assessment.");
      }
      const { error } = await supabase.from("stress_questions").delete().eq("id", id);
      if (error) return actionFailed(error.message);
      setConfig((current) => ({
        ...current,
        questions: current.questions.filter((q) => q.id !== id),
      }));
      return ACTION_OK;
    },
    [supabase, config.questions.length],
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
      editQuestion,
      saveQuestion,
      removeQuestion,
      computeStressLevel,
      totalPoints,
    }),
    [
      config,
      loading,
      updateThresholds,
      addQuestion,
      editQuestion,
      saveQuestion,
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
