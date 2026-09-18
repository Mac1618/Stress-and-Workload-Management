export interface EstimatedTimeOption {
  label: string;
  hours: number;
}

export interface WorkloadThresholds {
  lowMaxHours: number;
  mediumMaxHours: number;
}

export interface WorkloadConfig {
  subjects: string[];
  taskTypes: string[];
  estimatedTimeOptions: EstimatedTimeOption[];
  thresholds: WorkloadThresholds;
  capacityMaxHours: number;
}
