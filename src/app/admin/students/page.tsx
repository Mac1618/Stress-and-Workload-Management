"use client";

import { useMemo, useState } from "react";
import { Check, Ban, RotateCcw, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AccountStatusBadge } from "@/components/shared/badges";
import { Skeleton } from "@/components/shared/skeletons";
import { useGroups } from "@/context/groups-context";
import { formatDate } from "@/lib/format";
import type { AccountStatus } from "@/types/auth";
import type { StudentRecord } from "@/types/group";

const TABS: { value: AccountStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "blocked", label: "Blocked" },
];

export default function AdminStudentsPage() {
  const { students, loading, approveStudent, blockStudent, unblockStudent, rejectStudent } =
    useGroups();

  const [tab, setTab] = useState<AccountStatus>("pending");
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [pendingReject, setPendingReject] = useState<StudentRecord | null>(null);

  const counts = useMemo(() => {
    const base: Record<AccountStatus, number> = { pending: 0, approved: 0, blocked: 0 };
    for (const student of students) base[student.status] += 1;
    return base;
  }, [students]);

  const visible = students.filter((student) => student.status === tab);

  async function run(studentId: string, action: () => Promise<{ ok: boolean; error?: string }>) {
    setBusyId(studentId);
    setError("");
    const result = await action();
    setBusyId("");
    if (!result.ok) setError(result.error ?? "Something went wrong.");
  }

  // The dialog stays open (showing "Deleting...") until the account is really
  // gone, so a slow or failed delete isn't mistaken for a finished one.
  async function confirmReject() {
    const student = pendingReject;
    if (!student) return;
    setDeleting(true);
    setError("");
    const result = await rejectStudent(student.id);
    setDeleting(false);
    if (!result.ok) {
      setError(result.error ?? "Something went wrong.");
      return;
    }
    setPendingReject(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        subtitle="Review who has registered, then approve, reject, or block their account."
      />

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <Button
            key={item.value}
            variant={tab === item.value ? "default" : "outline"}
            size="sm"
            onClick={() => setTab(item.value)}
          >
            {item.label}
            <span className="ml-1.5 rounded-full bg-black/10 px-1.5 text-xs">
              {counts[item.value]}
            </span>
          </Button>
        ))}
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}

      <Card>
        <CardContent className="px-0 py-0">
          {loading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                  <Skeleton className="h-5 flex-[2]" />
                  <Skeleton className="h-5 flex-1" />
                  <Skeleton className="h-8 w-40" />
                </div>
              ))}
            </div>
          ) : visible.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              {tab === "pending"
                ? "No one is waiting for approval right now."
                : `No ${tab} students.`}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-sm">
                <thead>
                  <tr className="border-b text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Registered</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((student) => (
                    <tr key={student.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-indigo-100 text-xs font-semibold text-indigo-700">
                              {student.avatarInitials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate font-medium">{student.name}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatDate(student.registeredOn.slice(0, 10))}
                      </td>
                      <td className="px-4 py-3">
                        <AccountStatusBadge status={student.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          {student.status === "pending" ? (
                            <Button
                              size="sm"
                              className="gap-1.5"
                              loading={busyId === student.id}
                              onClick={() => run(student.id, () => approveStudent(student.id))}
                            >
                              {busyId === student.id ? null : <Check className="h-3.5 w-3.5" />}
                              {busyId === student.id ? "Working..." : "Approve"}
                            </Button>
                          ) : null}

                          {student.status === "blocked" ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5"
                              disabled={busyId === student.id}
                              onClick={() => run(student.id, () => unblockStudent(student.id))}
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Unblock
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5"
                              disabled={busyId === student.id}
                              onClick={() => run(student.id, () => blockStudent(student.id))}
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Block
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 text-rose-600 hover:text-rose-700"
                            disabled={busyId === student.id}
                            onClick={() => setPendingReject(student)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        <strong>Reject</strong> permanently deletes the account, which frees the
        email address to sign up again. <strong>Block</strong> keeps the record
        so the email stays taken — and can be undone later.
      </p>

      <Dialog
        open={pendingReject !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingReject(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
            <DialogTitle>Reject {pendingReject?.name}?</DialogTitle>
            <DialogDescription>
              This permanently deletes the account for{" "}
              <strong>{pendingReject?.email}</strong>, along with any tasks and
              stress check-ins they have recorded. This cannot be undone. They
              will be able to sign up again with the same email — use{" "}
              <strong>Block</strong> instead if you don&apos;t want that.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={deleting}
              onClick={() => setPendingReject(null)}
            >
              Cancel
            </Button>
            <Button
              className="bg-rose-600 hover:bg-rose-700"
              onClick={confirmReject}
              loading={deleting}
            >
              {deleting ? "Deleting..." : "Delete account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
