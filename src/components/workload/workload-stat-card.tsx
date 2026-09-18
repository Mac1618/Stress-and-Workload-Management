import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface WorkloadStatCardProps {
  label: string;
  value: React.ReactNode;
  sublabel?: React.ReactNode;
  icon: LucideIcon;
  iconWrapClassName?: string;
  iconClassName?: string;
  valueClassName?: string;
}

export function WorkloadStatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  iconWrapClassName,
  iconClassName,
  valueClassName,
}: WorkloadStatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between px-5 py-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className={cn("mt-2 text-3xl font-bold", valueClassName)}>
            {value}
          </p>
          {sublabel ? (
            <p className="mt-1 text-xs text-muted-foreground">{sublabel}</p>
          ) : null}
        </div>
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
            iconWrapClassName,
          )}
        >
          <Icon className={cn("h-5 w-5", iconClassName)} />
        </div>
      </CardContent>
    </Card>
  );
}
