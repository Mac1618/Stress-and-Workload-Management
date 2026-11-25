"use client";

import { useState } from "react";
import { AlertTriangle, Lightbulb, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QuestionStepper } from "@/components/stress/question-stepper";
import { StressSummaryCards } from "@/components/stress/stress-summary-cards";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useAction } from "@/lib/use-action";
import { useStressConfig } from "@/context/stress-config-context";
import { useStressResults } from "@/context/stress-results-context";
import { useStressGate } from "@/context/stress-gate-context";
import { getTodayIso } from "@/lib/date";
import { NO_STRESSORS_PLACEHOLDER } from "@/lib/adviser-dashboard";

export default function StressAssessmentPage() {
  const { config, computeStressLevel, loading: configLoading } = useStressConfig();
  const {
    latest,
    checkinsThisMonth,
    submitResult,
    hasCompletedOn,
    loading: resultsLoading,
  } = useStressResults();
  const { isRequired } = useStressGate();
  const submit = useAction(submitResult);

  const loading = configLoading || resultsLoading;

  // Derived rather than initialised from state: history is still empty on the
  // first render, so seeding useState from hasCompletedOn() would show the
  // questionnaire to someone who already checked in today. null means "no
  // explicit choice yet — follow the data".
  const [takingOverride, setTakingOverride] = useState<boolean | null>(null);
  const taking = takingOverride ?? !hasCompletedOn(getTodayIso());

  async function handleComplete(answers: Record<string, number>) {
    const score = Math.round(
      config.questions.reduce(
        (sum, q) => sum + q.points * (answers[q.id] ?? 0),
        0,
      ),
    );
    const level = computeStressLevel(score);
    const topStressors = [...config.questions]
      .map((q) => ({ text: q.text, contribution: q.points * (answers[q.id] ?? 0) }))
      .filter((q) => q.contribution > 0)
      .sort((a, b) => b.contribution - a.contribution)
      .slice(0, 3)
      .map((q) => q.text);

    const result = await submit.run({
      score,
      level,
      topStressors:
        topStressors.length > 0 ? topStressors : [NO_STRESSORS_PLACEHOLDER],
    });
    // Keep the answers on screen if the save failed, so nothing is retaken.
    if (result.ok) setTakingOverride(false);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Stress Level Assessment"
          subtitle="Check in with yourself and track how you're feeling."
        />
        <CardSkeleton bodyClassName="h-72" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stress Level Assessment"
        subtitle={
          isRequired
            ? "Your workload is High, so today's check-in is required before you can continue."
            : "Check in with yourself and track how you're feeling."
        }
      />

      {isRequired ? (
        <Card className="border-none bg-rose-50 shadow-none">
          <CardContent className="flex items-start gap-3 px-5 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
            </span>
            <div>
              <p className="text-sm font-semibold text-rose-950">
                Required check-in
              </p>
              <p className="text-sm text-rose-800">
                You have a High workload right now. Complete this assessment to
                unlock the rest of the app for today — it only takes a minute.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {taking ? (
        <QuestionStepper
          questions={config.questions}
          onComplete={handleComplete}
          submitting={submit.pending}
          error={submit.error}
        />
      ) : (
        latest && (
          <div className="space-y-6">
            <StressSummaryCards
              score={latest.score}
              level={latest.level}
              topStressors={latest.topStressors}
              checkinsThisMonth={checkinsThisMonth}
            />
            <div className="flex justify-end">
              <Button
                variant="outline"
                className="gap-1.5"
                onClick={() => setTakingOverride(true)}
              >
                <RotateCcw className="h-4 w-4" />
                Retake Assessment
              </Button>
            </div>
          </div>
        )
      )}

      <Card className="border-none bg-violet-50 shadow-none">
        <CardContent className="flex items-start gap-3 px-5 py-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100">
            <Lightbulb className="h-4 w-4 text-violet-600" />
          </span>
          <div>
            <p className="text-sm font-semibold text-violet-950">Remember</p>
            <p className="text-sm text-violet-800">
              It&apos;s okay to feel stressed sometimes. Take breaks, breathe,
              and reach out for support when you need it.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
