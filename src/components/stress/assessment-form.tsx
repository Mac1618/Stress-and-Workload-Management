"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  ASSESSMENT_SECTIONS,
  RATING_MAX,
  RATING_MIN,
  ratingLabel,
  type Answers,
} from "@/lib/stress-assessment";

const RATINGS = Array.from({ length: RATING_MAX - RATING_MIN + 1 }, (_, i) => RATING_MIN + i);

interface RatingRowProps {
  id: string;
  number: number;
  text: string;
  value: number | undefined;
  onChange: (value: number) => void;
}

function RatingRow({ id, number, text, value, onChange }: RatingRowProps) {
  const labelId = `${id}-label`;
  return (
    <div className="space-y-2.5 border-b pb-5 last:border-0 last:pb-0">
      <p id={labelId} className="text-sm font-medium leading-snug">
        {number}. {text}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="grid grid-cols-6 gap-1.5 sm:grid-cols-11"
      >
        {RATINGS.map((rating) => {
          const selected = value === rating;
          return (
            <button
              key={rating}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${rating}, ${ratingLabel(rating)}`}
              onClick={() => onChange(rating)}
              className={cn(
                "h-10 rounded-lg border text-sm font-semibold tabular-nums transition-colors",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                selected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-accent",
              )}
            >
              {rating}
            </button>
          );
        })}
      </div>
      <div className="flex justify-between gap-2 text-xs text-muted-foreground">
        <span>0 · Not experienced at all</span>
        <span className={cn("font-medium", value === undefined ? "invisible" : "text-foreground")}>
          {value === undefined ? "—" : `${value} · ${ratingLabel(value)}`}
        </span>
        <span className="hidden sm:inline">10 · Very high</span>
      </div>
    </div>
  );
}

interface AssessmentFormProps {
  onComplete: (answers: Answers) => Promise<void>;
  submitting?: boolean;
  error?: string;
}

/** Section III: the 15 statements, one dimension (5 statements) per step. */
export function AssessmentForm({ onComplete, submitting = false, error }: AssessmentFormProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const section = ASSESSMENT_SECTIONS[step];
  const isLast = step === ASSESSMENT_SECTIONS.length - 1;
  const answeredHere = section.items.filter((item) => item.id in answers).length;
  const sectionDone = answeredHere === section.items.length;
  const answeredTotal = Object.keys(answers).length;
  const progress = Math.round((answeredTotal / 15) * 100);

  function goTo(next: number) {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleNext() {
    if (!sectionDone || submitting) return;
    if (isLast) await onComplete(answers);
    else goTo(step + 1);
  }

  return (
    <Card>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Part {step + 1} of {ASSESSMENT_SECTIONS.length}
            </span>
            <span>{answeredTotal} of 15 answered</span>
          </div>
          <Progress value={progress} />
        </div>

        <div className="space-y-1">
          <h2 className="text-lg font-semibold">
            {section.letter}. {section.title}
          </h2>
          <p className="text-sm text-muted-foreground">{section.description}</p>
          <p className="text-xs text-muted-foreground">
            Think about the past two weeks. 0 means not experienced at all, 10 means the
            highest degree.
          </p>
        </div>

        <div className="space-y-5">
          {section.items.map((item, index) => (
            <RatingRow
              key={item.id}
              id={item.id}
              number={index + 1}
              text={item.text}
              value={answers[item.id]}
              onChange={(value) => setAnswers((current) => ({ ...current, [item.id]: value }))}
            />
          ))}
        </div>

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <div className="flex items-center justify-between gap-3 border-t pt-4">
          <Button
            variant="outline"
            onClick={() => goTo(step - 1)}
            disabled={step === 0 || submitting}
            className="gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex items-center gap-3">
            {sectionDone ? null : (
              <span className="hidden text-xs text-muted-foreground sm:inline">
                Rate all {section.items.length} statements to continue
              </span>
            )}
            <Button onClick={handleNext} disabled={!sectionDone} loading={submitting} className="gap-1.5">
              {submitting ? "Saving..." : isLast ? "See my results" : "Next"}
              {submitting ? null : <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
