export interface EstimatedTimeOption {
  label: string;
  hours: number;
}

/** Inclusive upper bounds, counted in unfinished tasks. Above medium is High. */
export interface WorkloadThresholds {
  lowMaxTasks: number;
  mediumMaxTasks: number;
}

export interface WorkloadConfig {
  subjects: string[];
  taskTypes: string[];
  estimatedTimeOptions: EstimatedTimeOption[];
  thresholds: WorkloadThresholds;
  /** Unfinished tasks that count as 100% of capacity. */
  capacityMaxTasks: number;
}
