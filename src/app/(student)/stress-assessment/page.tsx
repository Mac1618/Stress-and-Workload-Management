"use client";

import { useState } from "react";
import { Lightbulb, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QuestionStepper } from "@/components/stress/question-stepper";
import { StressSummaryCards } from "@/components/stress/stress-summary-cards";
import { useStressConfig } from "@/context/stress-config-context";
import { useStressResults } from "@/context/stress-results-context";
import { getTodayIso } from "@/lib/date";

export default function StressAssessmentPage() {
  const { config, computeStressLevel } = useStressConfig();
  const { latest, checkinsThisMonth, submitResult, hasCompletedOn } = useStressResults();
  const [taking, setTaking] = useState(() => !hasCompletedOn(getTodayIso()));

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

    await submitResult({
      score,
      level,
      topStressors:
        topStressors.length > 0 ? topStressors : ["No major stressors reported. Nice!"],
    });
    setTaking(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stress Level Assessment"
        subtitle="Check in with yourself and track how you're feeling."
      />

      {taking ? (
        <QuestionStepper questions={config.questions} onComplete={handleComplete} />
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
              <Button variant="outline" className="gap-1.5" onClick={() => setTaking(true)}>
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
