"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useAction } from "@/lib/use-action";
import type { ActionResult } from "@/lib/action-result";
import type { StudentRecord } from "@/types/group";

interface AddStudentsDialogProps {
  sectionLabel: string;
  /** Approved students who aren't in any section. */
  students: StudentRecord[];
  onClose: () => void;
  onAdd: (studentIds: string[]) => Promise<ActionResult>;
}

export function AddStudentsDialog({ sectionLabel, students, onClose, onAdd }: AddStudentsDialogProps) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const add = useAction(onAdd);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q),
    );
  }, [students, query]);

  const allVisiblePicked = visible.length > 0 && visible.every((s) => picked.has(s.id));

  function toggle(id: string, checked: boolean) {
    setPicked((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleAllVisible(checked: boolean) {
    setPicked((current) => {
      const next = new Set(current);
      for (const s of visible) {
        if (checked) next.add(s.id);
        else next.delete(s.id);
      }
      return next;
    });
  }

  async function confirm() {
    const result = await add.run([...picked]);
    if (result.ok) onClose();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !add.pending) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add students to {sectionLabel}</DialogTitle>
          <DialogDescription>
            These approved students aren&apos;t in a section yet. Tick the ones in this class.
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search students"
            placeholder="Search by name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-8"
          />
        </div>

        {visible.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No student matches &quot;{query}&quot;.
          </p>
        ) : (
          <div className="rounded-lg border">
            <label className="flex cursor-pointer items-center gap-3 border-b px-3 py-2 text-xs font-medium text-muted-foreground">
              <Checkbox
                checked={allVisiblePicked}
                onCheckedChange={(checked) => toggleAllVisible(checked)}
              />
              Select all{query.trim() ? " matches" : ""} ({visible.length})
            </label>
            <ul className="max-h-72 divide-y overflow-y-auto">
              {visible.map((student) => (
                <li key={student.id}>
                  <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-accent/60">
                    <Checkbox
                      checked={picked.has(student.id)}
                      onCheckedChange={(checked) => toggle(student.id, checked)}
                    />
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="bg-slate-200 text-[11px] font-semibold text-slate-700">
                        {student.avatarInitials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{student.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {student.email}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        {add.error ? <p className="text-sm text-rose-600">{add.error}</p> : null}

        <DialogFooter>
          <Button variant="outline" disabled={add.pending} onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={picked.size === 0} loading={add.pending} onClick={confirm}>
            {picked.size === 0
              ? "Add students"
              : `Add ${picked.size} student${picked.size === 1 ? "" : "s"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
