"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAction } from "@/lib/use-action";
import { formatSectionLabel } from "@/lib/labels";
import type { ActionResult } from "@/lib/action-result";
import type { Group } from "@/types/group";

interface DeleteSectionDialogProps {
  section: Group;
  memberCount: number;
  onClose: () => void;
  onDelete: () => Promise<ActionResult>;
}

export function DeleteSectionDialog({
  section,
  memberCount,
  onClose,
  onDelete,
}: DeleteSectionDialogProps) {
  const remove = useAction(onDelete);
  const label = formatSectionLabel(section);

  async function confirm() {
    const result = await remove.run();
    if (result.ok) onClose();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !remove.pending) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {label}?</DialogTitle>
          <DialogDescription>
            {memberCount === 0
              ? "This section has no students."
              : `Its ${memberCount} student${memberCount === 1 ? "" : "s"} won't be deleted. They'll be listed as not in a section, ready to add somewhere else.`}
          </DialogDescription>
        </DialogHeader>
        {remove.error ? <p className="text-sm text-rose-600">{remove.error}</p> : null}
        <DialogFooter>
          <Button variant="outline" disabled={remove.pending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="bg-rose-600 text-white hover:bg-rose-700"
            loading={remove.pending}
            onClick={confirm}
          >
            Delete section
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
