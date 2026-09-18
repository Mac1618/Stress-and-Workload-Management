"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { RecommendationTimeline } from "@/components/recommendations/recommendation-timeline";
import { useTasks } from "@/context/tasks-context";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { useStressResults } from "@/context/stress-results-context";
import { useRecommendationsConfig } from "@/context/recommendations-config-context";
import { getActiveHours } from "@/lib/workload";

export default function RecommendationsPage() {
  const { tasks } = useTasks();
  const { computeWorkloadLevel } = useWorkloadConfig();
  const { latest } = useStressResults();
  const { recommendations } = useRecommendationsConfig();

  const workloadLevel = computeWorkloadLevel(getActiveHours(tasks));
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recommendations"
        subtitle="Personalized guidance from your adviser to help you manage workload and stress."
      />

      <Card>
        <CardContent className="px-5 py-6">
          <RecommendationTimeline items={visible} />
        </CardContent>
      </Card>
    </div>
  );
}
