"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { ANSWER_SCALE } from "@/lib/stress-config-defaults";
import type { StressQuestion } from "@/types/stress-config";

interface QuestionStepperProps {
  questions: StressQuestion[];
  onComplete: (answers: Record<string, number>) => Promise<void>;
  submitting?: boolean;
  error?: string;
}

export function QuestionStepper({
  questions,
  onComplete,
  submitting = false,
  error,
}: QuestionStepperProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const question = questions[step];
  const isLastStep = step === questions.length - 1;
  const hasAnswer = question ? question.id in answers : false;
  const progress = Math.round(((step + 1) / questions.length) * 100);

  function selectAnswer(value: number) {
    setAnswers((current) => ({ ...current, [question.id]: value }));
  }

  async function handleNext() {
    if (!hasAnswer || submitting) return;
    if (isLastStep) {
      await onComplete(answers);
    } else {
      setStep((s) => s + 1);
    }
  }

  function handleBack() {
    setStep((s) => Math.max(0, s - 1));
  }

  if (!question) return null;

  return (
    <Card className="gap-4">
      <CardContent className="space-y-6 pt-1">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Question {step + 1} of {questions.length}
            </span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} />
        </div>

        <p className="text-lg font-semibold leading-snug">{question.text}</p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
          {ANSWER_SCALE.map((option) => {
            const isSelected = answers[question.id] === option.value;
            return (
              <button
                key={option.label}
                type="button"
                onClick={() => selectAnswer(option.value)}
                className={cn(
                  "rounded-xl border px-3 py-3 text-sm font-medium transition-colors",
                  isSelected
                    ? "border-primary bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {error ? <p className="text-sm text-rose-600">{error}</p> : null}

        <div className="flex items-center justify-between border-t pt-4">
          <Button
            variant="outline"
            onClick={handleBack}
            disabled={step === 0 || submitting}
            className="gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <Button
            onClick={handleNext}
            disabled={!hasAnswer}
            loading={submitting}
            className="gap-1.5"
          >
            {submitting ? "Submitting..." : isLastStep ? "Finish" : "Next"}
            {submitting ? null : <ArrowRight className="h-4 w-4" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
