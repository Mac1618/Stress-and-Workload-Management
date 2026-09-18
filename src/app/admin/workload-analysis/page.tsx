"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EditableList } from "@/components/admin/editable-list";
import { LevelBadge } from "@/components/shared/badges";
import { useWorkloadConfig } from "@/context/workload-config-context";
import { useTasks } from "@/context/tasks-context";
import { getActiveHours } from "@/lib/workload";

export default function AdminWorkloadAnalysisPage() {
  const {
    config,
    updateSubjects,
    updateTaskTypes,
    updateThresholds,
    computeWorkloadLevel,
    computeCapacityPercent,
  } = useWorkloadConfig();
  const { tasks } = useTasks();

  const [lowMax, setLowMax] = useState(String(config.thresholds.lowMaxHours));
  const [mediumMax, setMediumMax] = useState(String(config.thresholds.mediumMaxHours));
  const [thresholdError, setThresholdError] = useState("");

  const activeHours = getActiveHours(tasks);
  const previewLevel = computeWorkloadLevel(activeHours);
  const previewCapacity = computeCapacityPercent(activeHours);

  function handleSaveThresholds() {
    const low = Number(lowMax);
    const medium = Number(mediumMax);
    if (!(low > 0) || !(medium > low)) {
      setThresholdError("Medium max must be greater than Low max, and both must be positive.");
      return;
    }
    setThresholdError("");
    updateThresholds({ lowMaxHours: low, mediumMaxHours: medium });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workload Analysis Settings"
        subtitle="Define what counts as Low, Medium, or High workload, and manage the options students see on Add Task."
      />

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
          {thresholdError ? (
            <p className="text-sm text-rose-600">{thresholdError}</p>
          ) : null}
          <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Preview: the current student is at {activeHours}h active work
              ({previewCapacity}% of capacity) →
            </p>
            <LevelBadge level={previewLevel} />
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSaveThresholds}>Save Thresholds</Button>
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
