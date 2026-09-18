import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  sublabel?: React.ReactNode;
  icon: LucideIcon;
  cardClassName?: string;
  iconWrapClassName?: string;
  iconClassName?: string;
  valueClassName?: string;
}

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  cardClassName,
  iconWrapClassName,
  iconClassName,
  valueClassName,
}: StatCardProps) {
  return (
    <Card className={cn("border-none shadow-none", cardClassName)}>
      <CardContent className="flex items-start justify-between px-5 py-4">
        <div>
          <p className="text-sm font-medium text-foreground/70">{label}</p>
          <p className={cn("mt-2 text-3xl font-bold", valueClassName)}>
            {value}
          </p>
          {sublabel ? (
            <p className="mt-1 text-xs text-foreground/60">{sublabel}</p>
          ) : null}
        </div>
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-full",
            iconWrapClassName,
          )}
        >
          <Icon className={cn("h-5 w-5", iconClassName)} />
        </div>
      </CardContent>
    </Card>
  );
}
