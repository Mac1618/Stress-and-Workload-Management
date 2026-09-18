"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useStressConfig } from "@/context/stress-config-context";

export default function AdminStressAssessmentPage() {
  const { config, totalPoints, updateThresholds, addQuestion, updateQuestion, removeQuestion } =
    useStressConfig();

  const [lowMax, setLowMax] = useState(String(config.thresholds.lowMax));
  const [mediumMax, setMediumMax] = useState(String(config.thresholds.mediumMax));
  const [thresholdError, setThresholdError] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [newPoints, setNewPoints] = useState("10");

  function handleSaveThresholds() {
    const low = Number(lowMax);
    const medium = Number(mediumMax);
    if (!(low > 0) || !(medium > low) || medium >= 100) {
      setThresholdError("Low max must be positive, and Medium max must be greater than Low but less than 100.");
      return;
    }
    setThresholdError("");
    updateThresholds({ lowMax: low, mediumMax: medium });
  }

  function handleAddQuestion() {
    const points = Number(newPoints);
    if (!newQuestion.trim() || !(points > 0)) return;
    addQuestion(newQuestion, points);
    setNewQuestion("");
    setNewPoints("10");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stress Assessment Settings"
        subtitle="Edit the questionnaire and the Low/Medium/High score thresholds."
      />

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
          {thresholdError ? <p className="text-sm text-rose-600">{thresholdError}</p> : null}
          <div className="flex justify-end">
            <Button onClick={handleSaveThresholds}>Save Thresholds</Button>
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
                <Input
                  value={question.text}
                  onChange={(e) => updateQuestion(question.id, { text: e.target.value })}
                  className="flex-1"
                />
                <Input
                  type="number"
                  min={1}
                  value={question.points}
                  onChange={(e) =>
                    updateQuestion(question.id, { points: Number(e.target.value) || 0 })
                  }
                  className="w-full sm:w-24"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => removeQuestion(question.id)}
                  disabled={config.questions.length <= 1}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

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
            <Button variant="outline" className="gap-1.5" onClick={handleAddQuestion}>
              <Plus className="h-4 w-4" />
              Add Question
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
