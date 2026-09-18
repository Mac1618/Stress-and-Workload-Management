export interface StressResult {
  id: string;
  score: number;
  level: "Low" | "Medium" | "High";
  date: string;
  time: string;
  dateIso: string;
  topStressors: string[];
}
