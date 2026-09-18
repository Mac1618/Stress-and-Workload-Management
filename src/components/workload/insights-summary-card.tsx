import { ChevronRight, ListChecks, Smartphone, Sparkles, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const tips = [
  { icon: ListChecks, label: "Try breaking tasks into smaller steps." },
  { icon: Star, label: "Focus on high priority and due soon tasks first." },
  { icon: Smartphone, label: "Don't forget to take breaks and rest." },
];

const LEVEL_MESSAGE: Record<string, string> = {
  Low: "You're in a good spot. Keep up the steady pace.",
  Medium: "You have a fair amount on your plate. Stay ahead of upcoming deadlines.",
  High: "You have a lot on your plate. Consider prioritizing tasks and managing your time effectively.",
};

export function InsightsSummaryCard({
  workloadLevel,
  capacityPercent,
}: {
  workloadLevel: string;
  capacityPercent?: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card className="border-none bg-violet-50 shadow-none">
        <CardContent className="flex items-start gap-3 px-5 py-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100">
            <Sparkles className="h-4 w-4 text-violet-600" />
          </span>
          <div>
            <p className="text-sm font-semibold text-violet-950">
              Your workload is{" "}
              <span className="text-violet-600">{workloadLevel}</span> this
              week
              {typeof capacityPercent === "number" ? ` (${capacityPercent}% of capacity)` : ""}.
            </p>
            <p className="mt-1 text-sm text-violet-800">
              {LEVEL_MESSAGE[workloadLevel] ?? LEVEL_MESSAGE.High}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="divide-y px-0 py-0">
          {tips.map((tip) => (
            <div
              key={tip.label}
              className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-accent/50"
            >
              <tip.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <p className="flex-1 text-sm font-medium">{tip.label}</p>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
