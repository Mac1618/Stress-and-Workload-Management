"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RecommendationTimeline } from "@/components/recommendations/recommendation-timeline";
import { NoLevelNote } from "@/components/stress/assessment-results";
import { StressGuidancePanel } from "@/components/stress/stress-guidance-panel";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useTasks } from "@/context/tasks-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { useStressResults } from "@/context/stress-results-context";
import { useRecommendationsConfig } from "@/context/recommendations-config-context";
import { countOpenTasks } from "@/lib/workload-level";
import { RESULTS_DISCLAIMER } from "@/lib/stress-assessment";
import { pickGuidance } from "@/lib/stress-guidance";

export default function RecommendationsPage() {
  const { tasks, loading: tasksLoading } = useTasks();
  const { computeWorkloadLevel, loading: configLoading } = useWorkloadConfig();
  const { latest, loading: stressLoading } = useStressResults();
  const { recommendations, loading: recsLoading } = useRecommendationsConfig();

  const loading = tasksLoading || configLoading || stressLoading || recsLoading;

  const workloadLevel = computeWorkloadLevel(countOpenTasks(tasks));
  // No level (none yet, or the ranges aren't set) matches only "Any" stress.
  const stressLevel = latest?.level ?? null;

  const fromAdviser = useMemo(() => {
    return recommendations
      .filter(
        (rec) =>
          (rec.workloadCondition === "Any" || rec.workloadCondition === workloadLevel) &&
          (rec.stressCondition === "Any" || rec.stressCondition === stressLevel),
      )
      .sort((a, b) => a.order - b.order);
  }, [recommendations, workloadLevel, stressLevel]);

  const header = (
    <PageHeader
      title="Recommendations"
      subtitle="Suggestions based on your stress assessment, plus tips from your adviser."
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

      <Card>
        <CardHeader>
          <CardTitle className="text-base">From your stress assessment</CardTitle>
          <CardDescription>
            {latest ? `Based on your assessment on ${latest.date}.` : "Take the assessment to get suggestions."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {latest?.dimensions ? (
            <>
              {latest.level ? null : <NoLevelNote />}
              <StressGuidancePanel
                guidance={pickGuidance({
                  level: latest.level,
                  scores: latest.dimensions,
                  seed: latest.id,
                })}
              />
              <p className="text-xs text-muted-foreground">{RESULTS_DISCLAIMER}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              {latest
                ? "Your last check-in used the old questionnaire. "
                : "You haven't taken the Academic Stress Assessment yet. "}
              <Link href="/stress-assessment" className="font-medium text-primary hover:underline">
                Take the assessment
              </Link>{" "}
              to see suggestions picked for you.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">From your adviser</CardTitle>
          <CardDescription>Tips your adviser added for your workload and stress.</CardDescription>
        </CardHeader>
        <CardContent className="px-5 py-2">
          <RecommendationTimeline items={fromAdviser} />
        </CardContent>
      </Card>
    </div>
  );
}
