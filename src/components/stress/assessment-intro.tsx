import { ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ASSESSMENT_INTRO, RATING_SCALE } from "@/lib/stress-assessment";

function rangeText(min: number, max: number) {
  return min === max ? String(min) : `${min}–${max}`;
}

/** Sections I and II of the assessment: what it is, and how to answer. */
export function AssessmentIntro({ onStart }: { onStart: () => void }) {
  return (
    <Card>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">{ASSESSMENT_INTRO.title}</h2>
          {ASSESSMENT_INTRO.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="flex items-start gap-3 rounded-xl bg-amber-50 px-4 py-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p className="text-sm text-amber-900">
            <span className="font-semibold">Important:</span> {ASSESSMENT_INTRO.important}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">How to answer</h3>
          {ASSESSMENT_INTRO.instructions.map((line) => (
            <p key={line} className="text-sm leading-relaxed text-muted-foreground">
              {line}
            </p>
          ))}
          <table className="w-full max-w-md border-collapse text-sm">
            <thead>
              <tr className="border-b text-left text-xs text-muted-foreground">
                <th className="py-1.5 pr-4 font-medium">Rating</th>
                <th className="py-1.5 font-medium">Description</th>
              </tr>
            </thead>
            <tbody>
              {RATING_SCALE.map((row) => (
                <tr key={row.label} className="border-b last:border-0">
                  <td className="py-1.5 pr-4 font-medium tabular-nums">
                    {rangeText(row.min, row.max)}
                  </td>
                  <td className="py-1.5 text-muted-foreground">{row.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-muted-foreground">{ASSESSMENT_INTRO.scaleNote}</p>
        </div>

        <div className="flex justify-end border-t pt-4">
          <Button onClick={onStart} className="gap-1.5">
            Start assessment
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
