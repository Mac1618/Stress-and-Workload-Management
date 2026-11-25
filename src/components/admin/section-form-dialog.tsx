"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAction } from "@/lib/use-action";
import { formatSectionLabel, GRADE_LEVELS, type GradeLevel } from "@/lib/labels";
import type { ActionResult } from "@/lib/action-result";
import type { Group } from "@/types/group";

const DEFAULT_GRADE: GradeLevel = 7;
const GRADE_ITEMS = GRADE_LEVELS.map((grade) => ({ value: grade, label: `Grade ${grade}` }));

interface SectionFormDialogProps {
  /** null creates a new section; a section edits that one. */
  section: Group | null;
  onClose: () => void;
  onSave: (name: string, gradeLevel: GradeLevel | null) => Promise<ActionResult>;
}

// Mounted only while open, so each opening starts from the section's saved values.
export function SectionFormDialog({ section, onClose, onSave }: SectionFormDialogProps) {
  const [name, setName] = useState(section?.name ?? "");
  const [grade, setGrade] = useState<GradeLevel | null>(
    section ? (section.gradeLevel as GradeLevel | null) : DEFAULT_GRADE,
  );
  const save = useAction(onSave);
  const editing = section !== null;
  const preview = name.trim() ? formatSectionLabel({ name: name.trim(), gradeLevel: grade }) : null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const result = await save.run(name, grade);
    if (result.ok) onClose();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !save.pending) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit section" : "New section"}</DialogTitle>
            <DialogDescription>
              A section is one class of students, like Grade 7 · Sampaguita.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
            <div className="space-y-1.5">
              <Label htmlFor="section-grade">Grade</Label>
              <Select
                value={grade}
                items={GRADE_ITEMS}
                onValueChange={(v) => {
                  if (v != null) setGrade(v as GradeLevel);
                }}
              >
                <SelectTrigger id="section-grade" className="w-full">
                  <SelectValue placeholder="Pick a grade" />
                </SelectTrigger>
                <SelectContent>
                  {GRADE_ITEMS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="section-name">Section name</Label>
              <Input
                id="section-name"
                autoFocus
                placeholder="e.g. Sampaguita"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {preview ? (
              <>
                Students will see <strong className="text-foreground">{preview}</strong>.
              </>
            ) : (
              "Students see the grade and section name together."
            )}
          </p>

          {save.error ? <p className="text-sm text-rose-600">{save.error}</p> : null}

          <DialogFooter>
            <Button type="button" variant="outline" disabled={save.pending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={save.pending}>
              {editing ? "Save changes" : "Create section"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
