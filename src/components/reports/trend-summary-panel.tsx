interface TrendSummaryPanelProps {
  highest: string;
  highestDate: string;
  lowest: string;
  lowestDate: string;
  average: string;
  averageSublabel?: string;
  highestClassName?: string;
  lowestClassName?: string;
  averageClassName?: string;
}

export function TrendSummaryPanel({
  highest,
  highestDate,
  lowest,
  lowestDate,
  average,
  averageSublabel,
  highestClassName = "text-rose-600",
  lowestClassName = "text-emerald-600",
  averageClassName = "text-indigo-600",
}: TrendSummaryPanelProps) {
  return (
    <div className="flex w-full shrink-0 flex-col gap-4 border-t pt-4 sm:w-40 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
      <p className="text-sm font-semibold text-muted-foreground">Summary</p>
      <div>
        <p className="text-xs text-muted-foreground">Highest</p>
        <p className={`text-lg font-bold ${highestClassName}`}>{highest}</p>
        <p className="text-xs text-muted-foreground">({highestDate})</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Lowest</p>
        <p className={`text-lg font-bold ${lowestClassName}`}>{lowest}</p>
        <p className="text-xs text-muted-foreground">({lowestDate})</p>
      </div>
      <div>
        <p className="text-xs text-muted-foreground">Average</p>
        <p className={`text-lg font-bold ${averageClassName}`}>{average}</p>
        {averageSublabel ? (
          <p className="text-xs text-muted-foreground">{averageSublabel}</p>
        ) : null}
      </div>
    </div>
  );
}
