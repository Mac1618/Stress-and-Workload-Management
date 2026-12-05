import { Sparkles } from "lucide-react";
import type { RecommendationNode } from "@/types/recommendation";

function conditionLabel(node: RecommendationNode): string | null {
  const parts: string[] = [];
  if (node.workloadCondition !== "Any") parts.push(`${node.workloadCondition} Workload`);
  // The stress assessment calls the middle level "Moderate".
  if (node.stressCondition !== "Any") {
    parts.push(`${node.stressCondition === "Medium" ? "Moderate" : node.stressCondition} Stress`);
  }
  return parts.length > 0 ? `For: ${parts.join(" · ")}` : null;
}

export function RecommendationTimeline({ items }: { items: RecommendationNode[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No recommendations apply to you right now. Check back later.
      </p>
    );
  }

  return (
    <ol className="relative space-y-7 border-l border-dashed border-border pl-6">
      {items.map((node) => {
        const label = conditionLabel(node);
        return (
          <li key={node.id} className="relative">
            <span className="absolute -left-[31px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            </span>
            <div>
              <p className="text-sm font-semibold">{node.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{node.description}</p>
              {label ? (
                <span className="mt-2 inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {label}
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
