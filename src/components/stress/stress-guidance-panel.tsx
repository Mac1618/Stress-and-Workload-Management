import { Check, Quote } from "lucide-react";
import { DIMENSION_TITLE } from "@/lib/stress-assessment";
import type { PickedGuidance } from "@/lib/stress-guidance";

function ActionList({ actions }: { actions: string[] }) {
  return (
    <ul className="space-y-2">
      {actions.map((action) => (
        <li key={action} className="flex items-start gap-2 text-sm">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{action}</span>
        </li>
      ))}
    </ul>
  );
}

function Motivation({ text }: { text: string }) {
  return (
    <blockquote className="flex items-start gap-2 rounded-xl bg-violet-50 px-4 py-3 text-sm text-violet-900">
      <Quote className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
      <span>{text}</span>
    </blockquote>
  );
}

/** The recommendations and motivational messages picked for one result. */
export function StressGuidancePanel({ guidance }: { guidance: PickedGuidance }) {
  const { level, dimensions } = guidance;

  if (!level && dimensions.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You didn&apos;t report any of these experiences, so there are no extra suggestions for
        now. Keep taking care of yourself.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {level ? (
        <section className="space-y-3">
          <h3 className="font-semibold">{level.title}</h3>
          {level.message.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
          <p className="pt-1 text-sm font-medium">Recommended actions</p>
          <ActionList actions={level.actions} />
          <Motivation text={level.motivation} />
        </section>
      ) : null}

      {dimensions.map((d) => (
        <section key={d.dimension} className="space-y-3 border-t pt-5 first:border-0 first:pt-0">
          <h3 className="font-semibold">{d.title}</h3>
          <p className="text-sm text-muted-foreground">
            Your {DIMENSION_TITLE[d.dimension].toLowerCase()} symptoms score was your highest
            {dimensions.length > 1 ? " (tied)" : ""}, so these may help most.
          </p>
          <ActionList actions={d.actions} />
          <Motivation text={d.motivation} />
        </section>
      ))}
    </div>
  );
}
