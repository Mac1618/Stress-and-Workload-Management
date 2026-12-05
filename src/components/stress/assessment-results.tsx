import { Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StressGuidancePanel } from "@/components/stress/stress-guidance-panel";
import { cn } from "@/lib/utils";
import {
  ASSESSMENT_SECTIONS,
  DIMENSION_TITLE,
  RESULTS_DISCLAIMER,
  stressLevelLabel,
} from "@/lib/stress-assessment";
import { pickGuidance } from "@/lib/stress-guidance";
import type { StressResult } from "@/types/stress-result";

const LEVEL_STYLE = {
  Low: "bg-emerald-100 text-emerald-800",
  Medium: "bg-amber-100 text-amber-800",
  High: "bg-rose-100 text-rose-800",
} as const;

function ScoreBar({ label, score }: { label: string; score: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{score}</span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
        role="img"
        aria-label={`${label}: ${score} out of 100`}
      >
        <div className="h-full rounded-full bg-violet-600" style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

/** Explains why a result has a score but no Low / Moderate / High level. */
export function NoLevelNote() {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-100 px-4 py-3">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
      <p className="text-sm text-slate-700">
        No stress level yet. The score ranges for Low, Moderate, and High are still being
        set through expert review and pilot testing, so for now your results show scores
        only.
      </p>
    </div>
  );
}

/** Section IV–VIII of the assessment for one result: scores, level, and guidance. */
export function AssessmentResults({ result }: { result: StressResult }) {
  const { dimensions, level } = result;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your results</CardTitle>
          <CardDescription>
            {result.date} at {result.time}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Overall score</p>
              <p className="text-4xl font-bold tabular-nums">
                {result.score}
                <span className="text-base font-medium text-muted-foreground"> / 100</span>
              </p>
            </div>
            {level ? (
              <span className={cn("rounded-full px-3 py-1.5 text-sm font-semibold", LEVEL_STYLE[level])}>
                {stressLevelLabel(level)} reported academic stress
              </span>
            ) : null}
          </div>

          {level ? null : <NoLevelNote />}

          {dimensions ? (
            <div className="space-y-3">
              <p className="text-sm font-medium">By area (0–100)</p>
              {ASSESSMENT_SECTIONS.map((s) => (
                <ScoreBar
                  key={s.dimension}
                  label={`${DIMENSION_TITLE[s.dimension]} symptoms`}
                  score={dimensions[s.dimension]}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              This check-in used the old questionnaire, so it has no breakdown by area. Take
              the new assessment to see one.
            </p>
          )}

          <p className="text-xs text-muted-foreground">{RESULTS_DISCLAIMER}</p>
        </CardContent>
      </Card>

      {dimensions ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Suggestions for you</CardTitle>
            <CardDescription>Based on this result.</CardDescription>
          </CardHeader>
          <CardContent>
            <StressGuidancePanel
              guidance={pickGuidance({ level, scores: dimensions, seed: result.id })}
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
