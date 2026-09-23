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
import { cn } from "@/lib/utils";
import { useAction, useRowAction } from "@/lib/use-action";
import type { ActionResult } from "@/lib/action-result";
import type { Group } from "@/types/group";

interface GroupListProps {
  groups: Group[];
  selectedGroupId: string;
  memberCounts: Record<string, number>;
  onSelect: (id: string) => void;
  onAdd: (name: string) => Promise<ActionResult>;
  onRename: (id: string, name: string) => Promise<ActionResult>;
  onDelete: (id: string) => Promise<ActionResult>;
}

export function GroupList({
  groups,
  selectedGroupId,
  memberCounts,
  onSelect,
  onAdd,
  onRename,
  onDelete,
}: GroupListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const create = useAction(onAdd);
  const rename = useRowAction(onRename);
  const remove = useRowAction(onDelete);
  const error = create.error || rename.error || remove.error;
  const rowBusy = (id: string) => rename.pendingId === id || remove.pendingId === id;

  function startRename(group: Group) {
    setEditingId(group.id);
    setRenameValue(group.name);
  }

  async function commitRename() {
    if (!editingId) return;
    const id = editingId;
    setEditingId(null);
    await rename.run(id, id, renameValue);
  }

  async function commitAdd() {
    if (!newName.trim()) {
      setAdding(false);
      return;
    }
    const result = await create.run(newName);
    if (!result.ok) return;
    setNewName("");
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
            <Input
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitRename();
                if (e.key === "Escape") setEditingId(null);
              }}
              className="h-8"
            />
          ) : (
            <button
              type="button"
              onClick={() => onSelect(group.id)}
              className="flex flex-1 items-center justify-between text-left text-sm font-medium"
            >
              <span>{group.name}</span>
              <span className="text-xs text-muted-foreground">
                {rowBusy(group.id) ? "Saving..." : (memberCounts[group.id] ?? 0)}
              </span>
            </button>
          )}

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
              <DropdownMenuItem onClick={() => startRename(group)}>
                <Pencil className="h-4 w-4" />
                Rename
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
        </div>
      ))}

      {adding ? (
        <div className="flex items-center gap-2 px-3 py-1.5">
          <Input
            autoFocus
            placeholder="Group name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitAdd();
              if (e.key === "Escape") setAdding(false);
            }}
            className="h-8"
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
