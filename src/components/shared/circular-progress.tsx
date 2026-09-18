interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  trackClassName?: string;
  progressClassName?: string;
  label?: string;
}

export function CircularProgress({
  value,
  size = 56,
  strokeWidth = 6,
  trackClassName = "stroke-blue-100",
  progressClassName = "stroke-blue-600",
  label,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(value, 100) / 100) * circumference;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          className={trackClassName}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={progressClassName}
        />
      </svg>
      {label ? (
        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
          {label}
        </div>
      ) : null}
    </div>
  );
}
