"use client";

import { useState } from "react";
import { Loader2, MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useAction, useRowAction } from "@/lib/use-action";
import { formatSectionLabel, GRADE_LEVELS, type GradeLevel } from "@/lib/labels";
import type { ActionResult } from "@/lib/action-result";
import type { Group } from "@/types/group";

const DEFAULT_GRADE: GradeLevel = 7;
const GRADE_ITEMS = GRADE_LEVELS.map((grade) => ({ value: grade, label: `Grade ${grade}` }));

interface GroupListProps {
  groups: Group[];
  selectedGroupId: string;
  memberCounts: Record<string, number>;
  onSelect: (id: string) => void;
  onAdd: (name: string, gradeLevel: GradeLevel) => Promise<ActionResult>;
  onUpdate: (id: string, name: string, gradeLevel: GradeLevel | null) => Promise<ActionResult>;
  onDelete: (id: string) => Promise<ActionResult>;
}

function GradeSelect({
  value,
  onChange,
}: {
  value: GradeLevel | null;
  onChange: (grade: GradeLevel) => void;
}) {
  return (
    <Select
      value={value}
      items={GRADE_ITEMS}
      onValueChange={(v) => {
        if (v != null) onChange(v as GradeLevel);
      }}
    >
      <SelectTrigger className="h-8 w-28 shrink-0" aria-label="Grade">
        <SelectValue placeholder="No grade" />
      </SelectTrigger>
      <SelectContent>
        {GRADE_ITEMS.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function GroupList({
  groups,
  selectedGroupId,
  memberCounts,
  onSelect,
  onAdd,
  onUpdate,
  onDelete,
}: GroupListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editGrade, setEditGrade] = useState<GradeLevel | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newGrade, setNewGrade] = useState<GradeLevel>(DEFAULT_GRADE);

  const create = useAction(onAdd);
  const update = useRowAction(onUpdate);
  const remove = useRowAction(onDelete);
  const error = create.error || update.error || remove.error;
  const rowBusy = (id: string) => update.pendingId === id || remove.pendingId === id;

  function startEdit(group: Group) {
    setEditingId(group.id);
    setEditName(group.name);
    setEditGrade(group.gradeLevel as GradeLevel | null);
  }

  // Saves only on Enter or the Save button — never on blur, so picking a grade
  // from the dropdown can't commit a half-finished edit.
  async function commitEdit() {
    if (!editingId) return;
    const id = editingId;
    const result = await update.run(id, id, editName, editGrade);
    if (result.ok) setEditingId(null);
  }

  async function commitAdd() {
    if (!newName.trim()) {
      setAdding(false);
      return;
    }
    const result = await create.run(newName, newGrade);
    if (!result.ok) return;
    setNewName("");
    setNewGrade(DEFAULT_GRADE);
    setAdding(false);
  }

  return (
    <div className="space-y-1">
      {groups.map((group) => (
        <div
          key={group.id}
          className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors",
            selectedGroupId === group.id ? "bg-primary/10" : "hover:bg-accent",
          )}
        >
          {editingId === group.id ? (
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <GradeSelect value={editGrade} onChange={setEditGrade} />
              <Input
                autoFocus
                aria-label="Group name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitEdit();
                  if (e.key === "Escape") setEditingId(null);
                }}
                className="h-8 min-w-0 flex-1 basis-28"
              />
              <div className="flex gap-1">
                <Button size="sm" onClick={commitEdit} loading={rowBusy(group.id)}>
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(group.id)}
              className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left text-sm font-medium"
            >
              <span className="truncate" title={formatSectionLabel(group)}>
                {formatSectionLabel(group)}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {rowBusy(group.id) ? "Saving..." : (memberCounts[group.id] ?? 0)}
              </span>
            </button>
          )}

          {editingId === group.id ? null : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" />}
                disabled={rowBusy(group.id)}
              >
                {rowBusy(group.id) ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <MoreVertical className="h-3.5 w-3.5" />
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => startEdit(group)}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => remove.run(group.id, group.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      ))}

      {adding ? (
        <div className="flex flex-wrap items-center gap-2 px-3 py-1.5">
          <GradeSelect value={newGrade} onChange={setNewGrade} />
          <Input
            autoFocus
            placeholder="Group name"
            aria-label="Group name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitAdd();
              if (e.key === "Escape") setAdding(false);
            }}
            className="h-8 min-w-0 flex-1 basis-28"
          />
          <Button size="sm" onClick={commitAdd} loading={create.pending}>
            {create.pending ? "Adding..." : "Add"}
          </Button>
        </div>
      ) : (
        <Button
          variant="ghost"
          className="w-full justify-start gap-1.5 text-muted-foreground"
          onClick={() => setAdding(true)}
        >
          <Plus className="h-4 w-4" />
          Add Group
        </Button>
      )}

      {error ? <p className="px-3 pt-1 text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}
