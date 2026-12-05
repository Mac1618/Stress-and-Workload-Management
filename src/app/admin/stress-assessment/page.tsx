"use client";

import { useState } from "react";
import { Info, Lock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useStressConfig } from "@/context/stress-config-context";
import { useAction } from "@/lib/use-action";
import { ASSESSMENT_SECTIONS, RATING_SCALE } from "@/lib/stress-assessment";

function rangeText(min: number, max: number) {
  return min === max ? String(min) : `${min}–${max}`;
}

export default function AdminStressAssessmentPage() {
  const { config, loading, updateRanges, clearRanges } = useStressConfig();
  const save = useAction(updateRanges);
  const clear = useAction(clearRanges);

  // null = untouched, so the inputs follow the saved values until edited.
  const [lowInput, setLowInput] = useState<string | null>(null);
  const [mediumInput, setMediumInput] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState("");

  const low = lowInput ?? (config.ranges ? String(config.ranges.lowMax) : "");
  const medium = mediumInput ?? (config.ranges ? String(config.ranges.mediumMax) : "");
  const lowNumber = Number(low);
  const mediumNumber = Number(medium);
  const typed = low !== "" && medium !== "";
  const preview =
    typed && Number.isInteger(lowNumber) && Number.isInteger(mediumNumber) && mediumNumber > lowNumber
      ? [
          `Low: 0–${lowNumber}`,
          `Moderate: ${lowNumber + 1}–${mediumNumber}`,
          `High: ${mediumNumber + 1}–100`,
        ]
      : null;

  async function handleSave() {
    setSavedNote("");
    const result = await save.run({ lowMax: lowNumber, mediumMax: mediumNumber });
    if (result.ok) {
      setLowInput(null);
      setMediumInput(null);
      setSavedNote("Ranges saved. New results get a level from now on.");
    }
  }

  async function handleClear() {
    setSavedNote("");
    const result = await clear.run();
    if (result.ok) {
      setLowInput(null);
      setMediumInput(null);
      setSavedNote("Ranges cleared. New results show scores only.");
    }
  }

  const header = (
    <PageHeader
      title="Stress Assessment Settings"
      subtitle="The Academic Stress Assessment students take every two weeks, and its score ranges."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <CardSkeleton bodyClassName="h-40" />
        <CardSkeleton bodyClassName="h-80" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Stress level ranges</CardTitle>
          <CardDescription>
            Overall scores run from 0 to 100. These ranges turn a score into Low, Moderate, or
            High.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              The assessment&apos;s guidelines say these ranges must be established and justified
              through an interpretation framework, expert review, and pilot testing. Enter them
              only once they have been. Until then, students and this dashboard see scores
              without a level.
            </p>
          </div>

          <p className="text-sm">
            <span className="font-medium">Status: </span>
            {config.ranges ? (
              <span>
                Low 0–{config.ranges.lowMax}, Moderate {config.ranges.lowMax + 1}–
                {config.ranges.mediumMax}, High {config.ranges.mediumMax + 1}–100.
              </span>
            ) : (
              <span className="text-muted-foreground">Not set. Results show scores only.</span>
            )}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="stress-low-max">Low goes up to</Label>
              <Input
                id="stress-low-max"
                type="number"
                min={0}
                max={98}
                step={1}
                value={low}
                onChange={(e) => setLowInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stress-medium-max">Moderate goes up to</Label>
              <Input
                id="stress-medium-max"
                type="number"
                min={1}
                max={99}
                step={1}
                value={medium}
                onChange={(e) => setMediumInput(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">High is anything above this, up to 100.</p>
            </div>
          </div>

          {preview ? (
            <p className="text-sm text-muted-foreground">{preview.join(" · ")}</p>
          ) : null}
          {save.error || clear.error ? (
            <p className="text-sm text-rose-600">{save.error || clear.error}</p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3">
            {savedNote ? <span className="text-sm font-medium text-emerald-700">{savedNote}</span> : null}
            {config.ranges ? (
              <Button variant="outline" onClick={handleClear} loading={clear.pending}>
                {clear.pending ? "Clearing..." : "Clear ranges"}
              </Button>
            ) : null}
            <Button onClick={handleSave} loading={save.pending} disabled={!typed}>
              {save.pending ? "Saving..." : "Save ranges"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Lock className="h-4 w-4 text-muted-foreground" />
            Questionnaire
          </CardTitle>
          <CardDescription>
            15 statements written by the school&apos;s psychologist, rated 0–10 for the past two
            weeks. They can&apos;t be edited here, because the scoring depends on exactly five
            statements per area.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {ASSESSMENT_SECTIONS.map((section) => (
            <div key={section.dimension} className="space-y-2">
              <h3 className="text-sm font-semibold">
                {section.letter}. {section.title}
              </h3>
              <ol className="list-decimal space-y-1.5 pl-5 text-sm text-muted-foreground">
                {section.items.map((item) => (
                  <li key={item.id}>{item.text}</li>
                ))}
              </ol>
            </div>
          ))}

          <div className="space-y-2 border-t pt-4">
            <h3 className="text-sm font-semibold">Scoring</h3>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>Each area: total of its 5 ratings ÷ 50 × 100.</li>
              <li>Overall: total of all 15 ratings ÷ 150 × 100.</li>
              <li>
                Rating scale:{" "}
                {RATING_SCALE.map((r) => `${rangeText(r.min, r.max)} ${r.label.toLowerCase()}`).join(
                  ", ",
                )}
                .
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
