"use client";

import { useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction } from "@/lib/use-action";
import type { ActionResult } from "@/lib/action-result";

interface EditableListProps {
  items: string[];
  onChange: (items: string[]) => Promise<ActionResult>;
  placeholder?: string;
}

export function EditableList({ items, onChange, placeholder }: EditableListProps) {
  const [newItem, setNewItem] = useState("");
  const save = useAction(onChange);
  // Which chip is being removed, so only that one shows a spinner.
  const [removing, setRemoving] = useState("");

  async function handleAdd() {
    const trimmed = newItem.trim();
    if (!trimmed || items.includes(trimmed)) return;
    const result = await save.run([...items, trimmed]);
    if (result.ok) setNewItem("");
  }

  async function handleRemove(item: string) {
    if (items.length <= 1) return;
    setRemoving(item);
    await save.run(items.filter((i) => i !== item));
    setRemoving("");
  }

  const busy = save.pending;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm font-medium"
          >
            {item}
            <button
              type="button"
              onClick={() => handleRemove(item)}
              disabled={items.length <= 1 || busy}
              className="text-muted-foreground transition-colors hover:text-destructive disabled:opacity-40"
              aria-label={`Remove ${item}`}
            >
              {removing === item ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <X className="h-3.5 w-3.5" />
              )}
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder={placeholder ?? "Add new item..."}
          disabled={busy}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAdd();
            }
          }}
          className="h-9"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAdd}
          loading={busy && removing === ""}
          className="gap-1.5"
        >
          {busy && removing === "" ? null : <Plus className="h-4 w-4" />}
          {busy && removing === "" ? "Adding..." : "Add"}
        </Button>
      </div>
      {save.error ? <p className="text-sm text-rose-600">{save.error}</p> : null}
    </div>
  );
}
