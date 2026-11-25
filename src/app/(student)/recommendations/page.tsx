"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { RecommendationTimeline } from "@/components/recommendations/recommendation-timeline";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useTasks } from "@/context/tasks-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { useStressResults } from "@/context/stress-results-context";
import { useRecommendationsConfig } from "@/context/recommendations-config-context";
import { countOpenTasks } from "@/lib/workload-level";

export default function RecommendationsPage() {
  const { tasks, loading: tasksLoading } = useTasks();
  const { computeWorkloadLevel, loading: configLoading } = useWorkloadConfig();
  const { latest, loading: stressLoading } = useStressResults();
  const { recommendations, loading: recsLoading } = useRecommendationsConfig();

  const loading = tasksLoading || configLoading || stressLoading || recsLoading;

  const workloadLevel = computeWorkloadLevel(countOpenTasks(tasks));
  const stressLevel = latest?.level ?? "Low";

  const visible = useMemo(() => {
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
      subtitle="Personalized guidance from your adviser to help you manage workload and stress."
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
        <CardContent className="px-5 py-6">
          <RecommendationTimeline items={visible} />
        </CardContent>
      </Card>
    </div>
  );
}
