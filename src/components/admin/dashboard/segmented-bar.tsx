import { LEVEL_COLOR, LEVEL_INK, LEVEL_LABEL } from "@/components/admin/dashboard/chart-theme";
import type { CheckInLevel } from "@/lib/adviser-dashboard";

export interface SegmentPart {
  level: CheckInLevel;
  value: number;
}

// Below this share there's no room to print the percentage inside the block;
// the legend and hover still carry it.
const MIN_LABEL_SHARE = 12;

/** One whole split into parts: a 28px bar, a block per part, 2px gaps. */
export function SegmentedBar({
  name,
  parts,
  labels = LEVEL_LABEL,
}: {
  name: string;
  parts: SegmentPart[];
  labels?: Record<CheckInLevel, string>;
}) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const visible = parts.filter((p) => p.value > 0);
  const share = (value: number) => Math.round((value / total) * 100);

  return (
    <div className="space-y-2">
      {total === 0 ? (
        <div className="flex h-7 items-center rounded bg-muted px-2 text-xs text-muted-foreground">
          No students yet
        </div>
      ) : (
        <div
          role="img"
          aria-label={`${name}: ${visible
            .map((p) => `${labels[p.level]} ${p.value} (${share(p.value)}%)`)
            .join(", ")}`}
          className="flex h-7 w-full gap-0.5"
        >
          {visible.map((p) => (
            <div
              key={p.level}
              title={`${labels[p.level]}: ${p.value} (${share(p.value)}%)`}
              className="flex min-w-1 basis-0 items-center rounded px-2 text-xs font-semibold"
              style={{
                flexGrow: p.value,
                backgroundColor: LEVEL_COLOR[p.level],
                color: LEVEL_INK[p.level],
              }}
            >
              {share(p.value) >= MIN_LABEL_SHARE ? `${share(p.value)}%` : null}
            </div>
          ))}
        </div>
      )}
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {parts.map((p) => (
          <li key={p.level} className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: LEVEL_COLOR[p.level] }}
            />
            {labels[p.level]}
            <span className="font-medium text-foreground">{p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
