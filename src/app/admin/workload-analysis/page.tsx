"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EditableList } from "@/components/admin/editable-list";
import { LevelBadge } from "@/components/shared/badges";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useAction } from "@/lib/use-action";
import { ACTION_OK, type ActionResult } from "@/lib/action-result";
import { levelRanges } from "@/lib/workload-level";
import { useWorkloadConfig } from "@/context/workload-config-context";

export default function AdminWorkloadAnalysisPage() {
  const {
    config,
    loading,
    updateSubjects,
    updateTaskTypes,
    updateThresholds,
    updateCapacityMaxTasks,
  } = useWorkloadConfig();

  // null means "the adviser hasn't typed yet, so follow the saved config".
  // Seeding useState directly would freeze the built-in defaults in place,
  // since the real config only arrives after the first render.
  const [lowMaxInput, setLowMaxInput] = useState<string | null>(null);
  const [mediumMaxInput, setMediumMaxInput] = useState<string | null>(null);
  const [capacityInput, setCapacityInput] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const lowMax = lowMaxInput ?? String(config.thresholds.lowMaxTasks);
  const mediumMax = mediumMaxInput ?? String(config.thresholds.mediumMaxTasks);
  const capacity = capacityInput ?? String(config.capacityMaxTasks);

  const low = Number(lowMax);
  const medium = Number(mediumMax);
  const typedValid = Number.isInteger(low) && Number.isInteger(medium) && low >= 1 && medium > low;
  const ranges = typedValid ? levelRanges({ lowMaxTasks: low, mediumMaxTasks: medium }) : null;

  const saveSettings = useAction(async (): Promise<ActionResult> => {
    const thresholds = await updateThresholds({ lowMaxTasks: low, mediumMaxTasks: medium });
    if (!thresholds.ok) return thresholds;
    const capacityResult = await updateCapacityMaxTasks(Number(capacity));
    return capacityResult.ok ? ACTION_OK : capacityResult;
  });

  async function handleSave() {
    setSaved(false);
    const result = await saveSettings.run();
    if (result.ok) setSaved(true);
  }

  const header = (
    <PageHeader
      title="Workload Analysis Settings"
      subtitle="Define what counts as Low, Medium, or High workload, and manage the options students see on Add Task."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <CardSkeleton bodyClassName="h-40" />
        <CardSkeleton bodyClassName="h-32" />
        <CardSkeleton bodyClassName="h-32" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Workload Thresholds</CardTitle>
          <CardDescription>
            Workload is the number of unfinished tasks a student has: every task not marked
            Completed, including overdue ones.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="low-max">Low workload: up to (tasks)</Label>
              <Input
                id="low-max"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={lowMax}
                onChange={(e) => setLowMaxInput(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="medium-max">Medium workload: up to (tasks)</Label>
              <Input
                id="medium-max"
                type="number"
                inputMode="numeric"
                min={2}
                step={1}
                value={mediumMax}
                onChange={(e) => setMediumMaxInput(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                High workload is anything above this number.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="capacity-max">Full capacity at (tasks)</Label>
              <Input
                id="capacity-max"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={capacity}
                onChange={(e) => setCapacityInput(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Students see their unfinished tasks as a % of this number.
              </p>
            </div>
          </div>

          <div className="rounded-lg border bg-muted/40 px-4 py-3">
            {ranges ? (
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                {(["Low", "Medium", "High"] as const).map((level) => (
                  <li key={level} className="flex items-center gap-2">
                    <LevelBadge level={level} />
                    {ranges[level]}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Use whole numbers: Low must be at least 1, and Medium must be more than Low.
              </p>
            )}
          </div>

          {saveSettings.error ? (
            <p className="text-sm text-rose-600">{saveSettings.error}</p>
          ) : null}
          <div className="flex items-center justify-end gap-3">
            {saved && !saveSettings.pending ? (
              <span className="text-sm font-medium text-emerald-700">Thresholds saved ✓</span>
            ) : null}
            <Button onClick={handleSave} loading={saveSettings.pending}>
              {saveSettings.pending ? "Saving..." : "Save Thresholds"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Subjects</CardTitle>
          <CardDescription>
            Shown in the student&apos;s Add Task &quot;Subject&quot; dropdown.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EditableList
            items={config.subjects}
            onChange={updateSubjects}
            placeholder="e.g., Statistics"
          />
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Task Types</CardTitle>
          <CardDescription>
            Shown in the student&apos;s Add Task &quot;Task Type&quot; dropdown.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EditableList
            items={config.taskTypes}
            onChange={updateTaskTypes}
            placeholder="e.g., Group Work"
          />
        </CardContent>
      </Card>
    </div>
  );
}
