export interface StressQuestion {
  id: string;
  text: string;
  points: number;
}

export interface StressThresholds {
  lowMax: number;
  mediumMax: number;
}

export interface StressConfig {
  thresholds: StressThresholds;
  questions: StressQuestion[];
}

export interface AnswerOption {
  label: string;
  value: number;
}
