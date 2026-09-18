export interface TrendPoint {
  date: string;
  stress: number;
  workload: number;
}

export interface TrendSummary {
  average: number;
  highest: number;
  highestDate: string;
  lowest: number;
  lowestDate: string;
}

function summarize(
  data: TrendPoint[],
  key: "stress" | "workload",
  decimals: number,
): TrendSummary {
  const values = data.map((point) => point[key]);
  const factor = 10 ** decimals;
  const average =
    Math.round((values.reduce((sum, v) => sum + v, 0) / values.length) * factor) /
    factor;

  let highestIndex = 0;
  let lowestIndex = 0;
  values.forEach((value, index) => {
    if (value > values[highestIndex]) highestIndex = index;
    if (value < values[lowestIndex]) lowestIndex = index;
  });

  return {
    average,
    highest: values[highestIndex],
    highestDate: data[highestIndex].date,
    lowest: values[lowestIndex],
    lowestDate: data[lowestIndex].date,
  };
}

export function getStressSummary(data: TrendPoint[]): TrendSummary {
  return summarize(data, "stress", 1);
}

export function getWorkloadSummary(data: TrendPoint[]): TrendSummary {
  return summarize(data, "workload", 0);
}

export function getStressLabel(average: number): string {
  if (average < 2) return "Low";
  if (average < 4) return "Moderate";
  return "High";
}
