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
import { useWorkloadConfig } from "@/context/workload-config-context";
import { useTasks } from "@/context/tasks-context";
import { getActiveHours } from "@/lib/workload";

export default function AdminWorkloadAnalysisPage() {
  const {
    config,
    loading: configLoading,
    updateSubjects,
    updateTaskTypes,
    updateThresholds,
    computeWorkloadLevel,
    computeCapacityPercent,
  } = useWorkloadConfig();
  const { tasks, loading: tasksLoading } = useTasks();

  const loading = configLoading || tasksLoading;

  // null means "the adviser hasn't typed yet, so follow the saved config".
  // Seeding useState directly would freeze the built-in defaults in place,
  // since the real config only arrives after the first render.
  const [lowMaxInput, setLowMaxInput] = useState<string | null>(null);
  const [mediumMaxInput, setMediumMaxInput] = useState<string | null>(null);
  const [savedThresholds, setSavedThresholds] = useState(false);
  const saveThresholds = useAction(updateThresholds);

  const lowMax = lowMaxInput ?? String(config.thresholds.lowMaxHours);
  const mediumMax = mediumMaxInput ?? String(config.thresholds.mediumMaxHours);
  const setLowMax = setLowMaxInput;
  const setMediumMax = setMediumMaxInput;

  const activeHours = getActiveHours(tasks);
  const previewLevel = computeWorkloadLevel(activeHours);
  const previewCapacity = computeCapacityPercent(activeHours);

  async function handleSaveThresholds() {
    setSavedThresholds(false);
    const result = await saveThresholds.run({
      lowMaxHours: Number(lowMax),
      mediumMaxHours: Number(mediumMax),
    });
    if (result.ok) setSavedThresholds(true);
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
            Based on the total estimated hours of a student&apos;s active (not-completed)
            tasks.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="low-max">Low workload: up to (hours)</Label>
              <Input
                id="low-max"
                type="number"
                min={0}
                step={0.5}
                value={lowMax}
                onChange={(e) => setLowMax(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="medium-max">Medium workload: up to (hours)</Label>
              <Input
                id="medium-max"
                type="number"
                min={0}
                step={0.5}
                value={mediumMax}
                onChange={(e) => setMediumMax(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                High workload is anything above this value.
              </p>
            </div>
          </div>
          {saveThresholds.error ? (
            <p className="text-sm text-rose-600">{saveThresholds.error}</p>
          ) : null}
          <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Preview: the current student is at {activeHours}h active work
              ({previewCapacity}% of capacity) →
            </p>
            <LevelBadge level={previewLevel} />
          </div>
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
