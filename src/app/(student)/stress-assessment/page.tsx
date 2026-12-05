"use client";

import { useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AssessmentIntro } from "@/components/stress/assessment-intro";
import { AssessmentForm } from "@/components/stress/assessment-form";
import { AssessmentResults } from "@/components/stress/assessment-results";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useAction } from "@/lib/use-action";
import { useStressConfig } from "@/context/stress-config-context";
import { useStressResults } from "@/context/stress-results-context";
import { useStressGate } from "@/context/stress-gate-context";
import { NO_STRESSORS_PLACEHOLDER } from "@/lib/adviser-dashboard";
import { formatDate } from "@/lib/format";
import { scoreAssessment, topStatements, type Answers } from "@/lib/stress-assessment";

type Mode = "intro" | "form" | "results";

export default function StressAssessmentPage() {
  const { computeStressLevel, loading: configLoading } = useStressConfig();
  const { latest, isDue, nextDue, submitResult, loading: resultsLoading } = useStressResults();
  const { isRequired } = useStressGate();
  const submit = useAction(submitResult);

  const loading = configLoading || resultsLoading;

  // Derived rather than initialised from state: history is still empty on the
  // first render, so seeding useState from isDue would show the questionnaire
  // to someone who isn't due. null means "no explicit choice yet — follow the data".
  const [modeOverride, setModeOverride] = useState<Mode | null>(null);
  const mode: Mode = modeOverride ?? (isDue || !latest ? "intro" : "results");

  async function handleComplete(answers: Answers) {
    const scores = scoreAssessment(answers);
    const topStressors = topStatements(answers, 3);
    const result = await submit.run({
      scores,
      level: computeStressLevel(scores.overall),
      answers,
      topStressors: topStressors.length > 0 ? topStressors : [NO_STRESSORS_PLACEHOLDER],
    });
    // Keep the answers on screen if the save failed, so nothing is retaken.
    if (result.ok) {
      setModeOverride("results");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const header = (
    <PageHeader
      title="Academic Stress Assessment"
      subtitle={
        isRequired
          ? "Your workload is High and your assessment is due, so please complete it before continuing."
          : "Every two weeks, check in on how your schoolwork has been affecting you."
      }
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <CardSkeleton bodyClassName="h-72" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      {isRequired ? (
        <Card className="border-none bg-rose-50 shadow-none">
          <CardContent className="flex items-start gap-3 px-5 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
            </span>
            <div>
              <p className="text-sm font-semibold text-rose-950">Assessment due</p>
              <p className="text-sm text-rose-800">
                You have a High workload, and it&apos;s been two weeks or more since your last
                assessment. Complete it to unlock the rest of the app.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {mode === "intro" ? <AssessmentIntro onStart={() => setModeOverride("form")} /> : null}

      {mode === "form" ? (
        <AssessmentForm
          onComplete={handleComplete}
          submitting={submit.pending}
          error={submit.error}
        />
      ) : null}

      {mode === "results" && latest ? (
        <>
          <AssessmentResults result={latest} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {nextDue ? `Your next assessment is due ${formatDate(nextDue)}.` : null}
            </p>
            <Button
              variant="outline"
              className="gap-1.5"
              onClick={() => {
                setModeOverride("intro");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              <RotateCcw className="h-4 w-4" />
              Retake assessment
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
