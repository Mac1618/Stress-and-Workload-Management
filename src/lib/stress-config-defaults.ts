import type { AnswerOption, StressConfig } from "@/types/stress-config";

export const ANSWER_SCALE: AnswerOption[] = [
  { label: "Never", value: 0 },
  { label: "Rarely", value: 0.25 },
  { label: "Sometimes", value: 0.5 },
  { label: "Often", value: 0.75 },
  { label: "Always", value: 1 },
];

export const DEFAULT_STRESS_CONFIG: StressConfig = {
  thresholds: {
    lowMax: 40,
    mediumMax: 60,
  },
  questions: [
    { id: "q1", text: "I feel overwhelmed by my academic workload.", points: 10 },
    { id: "q2", text: "I have trouble sleeping because I'm thinking about school.", points: 10 },
    { id: "q3", text: "I feel physically tired or fatigued during the day.", points: 10 },
    { id: "q4", text: "I find it hard to concentrate on my tasks.", points: 10 },
    { id: "q5", text: "I feel anxious or worried about deadlines.", points: 10 },
    { id: "q6", text: "I feel irritable or easily frustrated.", points: 10 },
    { id: "q7", text: "I procrastinate on tasks I need to finish.", points: 10 },
    { id: "q8", text: "I experience headaches or muscle tension.", points: 10 },
    { id: "q9", text: "I feel like I don't have enough time to rest.", points: 10 },
    { id: "q10", text: "I feel discouraged about keeping up with my studies.", points: 10 },
  ],
};
