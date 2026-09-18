export type RecommendationCondition = "Any" | "Low" | "Medium" | "High";

export interface RecommendationNode {
  id: string;
  title: string;
  description: string;
  workloadCondition: RecommendationCondition;
  stressCondition: RecommendationCondition;
  order: number;
}
