"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useAction, useRowAction } from "@/lib/use-action";
import { useRecommendationsConfig } from "@/context/recommendations-config-context";
import type { RecommendationCondition, RecommendationNode } from "@/types/recommendation";

const CONDITIONS: RecommendationCondition[] = ["Any", "Low", "Medium", "High"];

// The stress assessment calls its middle level "Moderate".
const stressConditionLabel = (c: RecommendationCondition) => (c === "Medium" ? "Moderate" : c);
const STRESS_CONDITION_ITEMS = CONDITIONS.map((c) => ({ value: c, label: stressConditionLabel(c) }));

const emptyForm = {
  title: "",
  description: "",
  workloadCondition: "Any" as RecommendationCondition,
  stressCondition: "Any" as RecommendationCondition,
};

export default function AdminRecommendationsPage() {
  const {
    recommendations,
    loading,
    addRecommendation,
    updateRecommendation,
    deleteRecommendation,
    reorder,
  } = useRecommendationsConfig();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [adding, setAdding] = useState(false);

  const create = useAction(addRecommendation);
  const save = useAction(updateRecommendation);
  const remove = useRowAction(deleteRecommendation);
  const move = useRowAction(reorder);
  const listError = remove.error || move.error;
  const rowBusy = (id: string) => remove.pendingId === id || move.pendingId === id;

  const sorted = [...recommendations].sort((a, b) => a.order - b.order);

  function startEdit(node: RecommendationNode) {
    setEditingId(node.id);
    setForm({
      title: node.title,
      description: node.description,
      workloadCondition: node.workloadCondition,
      stressCondition: node.stressCondition,
    });
    setAdding(false);
  }

  async function commitEdit() {
    if (!editingId) return;
    const result = await save.run(editingId, form);
    if (!result.ok) return;
    setEditingId(null);
    setForm(emptyForm);
  }

  function startAdd() {
    setAdding(true);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function commitAdd() {
    const result = await create.run(form);
    if (!result.ok) return;
    setAdding(false);
    setForm(emptyForm);
  }

  const isFormOpen = adding || editingId !== null;

  const header = (
    <PageHeader
      title="Recommendations"
      subtitle="Manage the guidance students see, matched to their current workload and stress level."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <CardSkeleton bodyClassName="h-80" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      {isFormOpen ? (
        <Card className="gap-4">
          <CardHeader>
            <CardTitle className="text-base">
              {editingId ? "Edit Recommendation" : "Add Recommendation"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rec-title">Title</Label>
              <Input
                id="rec-title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rec-description">Description</Label>
              <Textarea
                id="rec-description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Applies when Workload is</Label>
                <Select
                  value={form.workloadCondition}
                  onValueChange={(v) =>
                    v && setForm((f) => ({ ...f, workloadCondition: v as RecommendationCondition }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CONDITIONS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Applies when Stress is</Label>
                <Select
                  value={form.stressCondition}
                  items={STRESS_CONDITION_ITEMS}
                  onValueChange={(v) =>
                    v && setForm((f) => ({ ...f, stressCondition: v as RecommendationCondition }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STRESS_CONDITION_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {create.error || save.error ? (
              <p className="text-sm text-rose-600">{create.error || save.error}</p>
            ) : null}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={create.pending || save.pending}
                onClick={() => {
                  setAdding(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={editingId ? commitEdit : commitAdd}
                loading={create.pending || save.pending}
              >
                {create.pending || save.pending
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Add Recommendation"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="flex justify-end">
          <Button className="gap-1.5" onClick={startAdd}>
            <Plus className="h-4 w-4" />
            Add Recommendation
          </Button>
        </div>
      )}

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">All Recommendations</CardTitle>
          <CardDescription>
            Shown to students in this order, filtered by their current levels.
          </CardDescription>
        </CardHeader>
        <CardContent className="divide-y px-0 py-0">
          {sorted.map((node, index) => (
            <div key={node.id} className="flex items-start gap-3 px-5 py-4">
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => move.run(node.id, node.id, "up")}
                  disabled={index === 0 || rowBusy(node.id)}
                  className="text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => move.run(node.id, node.id, "down")}
                  disabled={index === sorted.length - 1 || rowBusy(node.id)}
                  className="text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{node.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{node.description}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    Workload: {node.workloadCondition}
                  </span>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    Stress: {stressConditionLabel(node.stressCondition)}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => startEdit(node)}
                  disabled={rowBusy(node.id)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => remove.run(node.id, node.id)}
                  loading={remove.pendingId === node.id}
                  disabled={sorted.length <= 1}
                >
                  {remove.pendingId === node.id ? null : <Trash2 className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          ))}

          {listError ? (
            <p className="px-5 py-3 text-sm text-rose-600">{listError}</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
