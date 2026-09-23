"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useAction, useRowAction } from "@/lib/use-action";
import { useStressConfig } from "@/context/stress-config-context";

export default function AdminStressAssessmentPage() {
  const {
    config,
    loading,
    totalPoints,
    updateThresholds,
    addQuestion,
    editQuestion,
    saveQuestion,
    removeQuestion,
  } = useStressConfig();

  const saveThresholds = useAction(updateThresholds);
  const createQuestion = useAction(addQuestion);
  const persistQuestion = useRowAction(saveQuestion);
  const dropQuestion = useRowAction(removeQuestion);

  // null means "not edited yet, follow the saved config" — the real config
  // lands after the first render, so seeding useState would pin the defaults.
  const [lowMaxInput, setLowMaxInput] = useState<string | null>(null);
  const [mediumMaxInput, setMediumMaxInput] = useState<string | null>(null);
  const [savedThresholds, setSavedThresholds] = useState(false);

  const lowMax = lowMaxInput ?? String(config.thresholds.lowMax);
  const mediumMax = mediumMaxInput ?? String(config.thresholds.mediumMax);
  const setLowMax = setLowMaxInput;
  const setMediumMax = setMediumMaxInput;
  const [newQuestion, setNewQuestion] = useState("");
  const [newPoints, setNewPoints] = useState("10");

  async function handleSaveThresholds() {
    setSavedThresholds(false);
    const result = await saveThresholds.run({
      lowMax: Number(lowMax),
      mediumMax: Number(mediumMax),
    });
    if (result.ok) setSavedThresholds(true);
  }

  async function handleAddQuestion() {
    const result = await createQuestion.run(newQuestion, Number(newPoints));
    if (!result.ok) return;
    setNewQuestion("");
    setNewPoints("10");
  }

  const header = (
    <PageHeader
      title="Stress Assessment Settings"
      subtitle="Edit the questionnaire and the Low/Medium/High score thresholds."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <CardSkeleton bodyClassName="h-32" />
        <CardSkeleton bodyClassName="h-80" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Score Thresholds</CardTitle>
          <CardDescription>Score is computed on a scale of 0 to 100.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="stress-low-max">Low: 1 to</Label>
              <Input
                id="stress-low-max"
                type="number"
                min={1}
                max={99}
                value={lowMax}
                onChange={(e) => setLowMax(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stress-medium-max">Medium: {lowMax || "?"} to</Label>
              <Input
                id="stress-medium-max"
                type="number"
                min={1}
                max={99}
                value={mediumMax}
                onChange={(e) => setMediumMax(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                High is anything above this, up to 100.
              </p>
            </div>
          </div>
          {saveThresholds.error ? (
            <p className="text-sm text-rose-600">{saveThresholds.error}</p>
          ) : null}
          <div className="flex items-center justify-end gap-3">
            {savedThresholds && !saveThresholds.pending ? (
              <span className="text-sm font-medium text-emerald-700">Thresholds saved ✓</span>
            ) : null}
            <Button onClick={handleSaveThresholds} loading={saveThresholds.pending}>
              {saveThresholds.pending ? "Saving..." : "Save Thresholds"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Questionnaire</CardTitle>
          <CardDescription>
            Each question contributes up to its point value to the final score
            (max 100 total).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-2.5">
            <p className="text-sm text-muted-foreground">Total points across all questions</p>
            <p
              className={cn(
                "text-sm font-semibold",
                totalPoints === 100 ? "text-emerald-600" : "text-rose-600",
              )}
            >
              {totalPoints} / 100
            </p>
          </div>

          <div className="space-y-2">
            {config.questions.map((question, index) => (
              <div
                key={question.id}
                className="flex flex-col gap-2 rounded-lg border px-3 py-3 sm:flex-row sm:items-center"
              >
                <span className="text-sm font-medium text-muted-foreground sm:w-6">
                  {index + 1}.
                </span>
                {/* Edits are local while typing and written on blur, so a
                    question isn't saved once per keystroke. */}
                <Input
                  value={question.text}
                  onChange={(e) => editQuestion(question.id, { text: e.target.value })}
                  onBlur={() => persistQuestion.run(question.id, question.id)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  min={1}
                  value={question.points}
                  onChange={(e) =>
                    editQuestion(question.id, { points: Number(e.target.value) || 0 })
                  }
                  onBlur={() => persistQuestion.run(question.id, question.id)}
                  className="w-full sm:w-24"
                />
                <span className="w-14 shrink-0 text-xs text-muted-foreground">
                  {persistQuestion.pendingId === question.id ? "Saving..." : ""}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => dropQuestion.run(question.id, question.id)}
                  loading={dropQuestion.pendingId === question.id}
                  disabled={config.questions.length <= 1}
                >
                  {dropQuestion.pendingId === question.id ? null : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            ))}
          </div>

          {persistQuestion.error ? (
            <p className="text-sm text-rose-600">{persistQuestion.error}</p>
          ) : null}
          {dropQuestion.error ? (
            <p className="text-sm text-rose-600">{dropQuestion.error}</p>
          ) : null}

          <div className="flex flex-col gap-2 border-t pt-3 sm:flex-row sm:items-center">
            <Input
              placeholder="New question text..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              className="flex-1"
            />
            <Input
              type="number"
              min={1}
              value={newPoints}
              onChange={(e) => setNewPoints(e.target.value)}
              className="w-full sm:w-24"
            />
            <Button
              variant="outline"
              className="gap-1.5"
              onClick={handleAddQuestion}
              loading={createQuestion.pending}
            >
              {createQuestion.pending ? null : <Plus className="h-4 w-4" />}
              {createQuestion.pending ? "Adding..." : "Add Question"}
            </Button>
          </div>
          {createQuestion.error ? (
            <p className="text-sm text-rose-600">{createQuestion.error}</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
