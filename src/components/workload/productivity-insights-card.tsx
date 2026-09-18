import { AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProductivityInsightsCardProps {
  completedPercent: number;
  pendingCount: number;
  overdueCount: number;
}

export function ProductivityInsightsCard({
  completedPercent,
  pendingCount,
  overdueCount,
}: ProductivityInsightsCardProps) {
  const insights = [
    {
      icon: CheckCircle2,
      iconClass: "text-emerald-600",
      bgClass: "bg-emerald-100",
      title: `You completed ${completedPercent}% of your tasks.`,
      description: "Great job staying consistent!",
    },
    {
      icon: Clock,
      iconClass: "text-amber-600",
      bgClass: "bg-amber-100",
      title: `You have ${pendingCount} pending tasks.`,
      description: "Plan your time to meet your deadlines.",
    },
    {
      icon: AlertCircle,
      iconClass: "text-rose-600",
      bgClass: "bg-rose-100",
      title: `${overdueCount} tasks are overdue.`,
      description: "Take action to avoid falling behind.",
    },
  ];

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">Productivity Insights</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {insights.map((insight) => (
          <div
            key={insight.title}
            className="flex items-start gap-3 rounded-xl border px-3 py-3"
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${insight.bgClass}`}
            >
              <insight.icon className={`h-4 w-4 ${insight.iconClass}`} />
            </span>
            <div>
              <p className="text-sm font-semibold">{insight.title}</p>
              <p className="text-xs text-muted-foreground">
                {insight.description}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
