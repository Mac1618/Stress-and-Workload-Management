import type { RecommendationNode } from "@/types/recommendation";

export const DEFAULT_RECOMMENDATIONS: RecommendationNode[] = [
  {
    id: "r1",
    title: "Catch up on overdue work first",
    description:
      "Overdue tasks tend to add the most stress. Tackle these before starting anything new.",
    workloadCondition: "High",
    stressCondition: "Any",
    order: 1,
  },
  {
    id: "r2",
    title: "Break tasks into smaller steps",
    description:
      "When your workload is heavy, splitting big tasks into smaller ones makes them feel more manageable.",
    workloadCondition: "High",
    stressCondition: "Any",
    order: 2,
  },
  {
    id: "r3",
    title: "Focus on high priority tasks first",
    description:
      "Sort your task list by priority and due date so the most urgent work gets your attention first.",
    workloadCondition: "Medium",
    stressCondition: "Any",
    order: 3,
  },
  {
    id: "r4",
    title: "Take a mindful break",
    description:
      "A short walk or five minutes of deep breathing can help reset your focus when stress builds up.",
    workloadCondition: "Any",
    stressCondition: "High",
    order: 4,
  },
  {
    id: "r5",
    title: "Reach out for support",
    description:
      "If things feel like too much, talk to your adviser, a counselor, or someone you trust.",
    workloadCondition: "Any",
    stressCondition: "High",
    order: 5,
  },
  {
    id: "r6",
    title: "Use short breaks between tasks",
    description:
      "A 5-10 minute break after every study session helps you stay sharp and avoid burnout.",
    workloadCondition: "Any",
    stressCondition: "Any",
    order: 6,
  },
  {
    id: "r7",
    title: "Protect your sleep schedule",
    description:
      "Consistent sleep improves focus and memory. Try to wind down at the same time each night.",
    workloadCondition: "Any",
    stressCondition: "Any",
    order: 7,
  },
  {
    id: "r8",
    title: "Celebrate small wins",
    description:
      "Completing even one task today is progress. Acknowledge it before moving on to the next one.",
    workloadCondition: "Any",
    stressCondition: "Any",
    order: 8,
  },
];
