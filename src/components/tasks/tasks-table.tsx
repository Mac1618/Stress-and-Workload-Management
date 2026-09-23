"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreVertical,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityBadge, StatusBadge } from "@/components/shared/badges";
import { SubjectIcon } from "@/components/tasks/subject-icon";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useRowAction } from "@/lib/use-action";
import type { ActionResult } from "@/lib/action-result";
import type { Task, TaskPriority, TaskStatus } from "@/types/task";

const tabs: { label: string; value: TaskStatus | "All" }[] = [
  { label: "All Tasks", value: "All" },
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "Completed", value: "Completed" },
  { label: "Overdue", value: "Overdue" },
];

const priorityFilters: TaskPriority[] = ["Low", "Medium", "High"];
const DELETABLE_STATUSES: TaskStatus[] = ["Pending", "In Progress"];
const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
const DEFAULT_PAGE_SIZE = 10;

interface TasksTableProps {
  tasks: Task[];
  onDelete: (id: string) => Promise<ActionResult>;
  onMarkComplete: (id: string) => Promise<ActionResult>;
  initialSearch?: string;
}

export function TasksTable({
  tasks,
  onDelete,
  onMarkComplete,
  initialSearch = "",
}: TasksTableProps) {
  const remove = useRowAction(onDelete);
  const complete = useRowAction(onMarkComplete);
  const rowBusy = (id: string) => remove.pendingId === id || complete.pendingId === id;
  const actionError = remove.error || complete.error;
  const [activeTab, setActiveTab] = useState<TaskStatus | "All">("All");
  const [search, setSearch] = useState(initialSearch);
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const filtered = useMemo(() => {
    return tasks.filter((task) => {
      if (activeTab !== "All" && task.status !== activeTab) return false;
      if (priorityFilter.length > 0 && !priorityFilter.includes(task.priority))
        return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          task.title.toLowerCase().includes(q) ||
          task.subject.toLowerCase().includes(q) ||
          task.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tasks, activeTab, search, priorityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = Math.min(currentPage * pageSize, filtered.length);

  function togglePriorityFilter(priority: TaskPriority) {
    setPriorityFilter((current) =>
      current.includes(priority)
        ? current.filter((p) => p !== priority)
        : [...current, priority],
    );
    setPage(1);
  }

  function handlePageSizeChange(value: string | null) {
    if (!value) return;
    setPageSize(Number(value));
    setPage(1);
  }

  return (
    <Card className="gap-4 p-4 sm:p-6">
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value as TaskStatus | "All");
          setPage(1);
        }}
      >
        <TabsList className="h-auto w-full justify-start gap-1 rounded-none border-b bg-transparent p-0">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="rounded-none border-b-2 border-transparent px-3 pb-3 text-sm font-medium text-muted-foreground data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" className="gap-1.5" />}
            >
              Filter
              {priorityFilter.length > 0 ? (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
                  {priorityFilter.length}
                </span>
              ) : null}
              <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Priority</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {priorityFilters.map((priority) => (
                <DropdownMenuCheckboxItem
                  key={priority}
                  checked={priorityFilter.includes(priority)}
                  onCheckedChange={() => togglePriorityFilter(priority)}
                >
                  {priority}
                </DropdownMenuCheckboxItem>
              ))}
              {priorityFilter.length > 0 ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      setPriorityFilter([]);
                      setPage(1);
                    }}
                  >
                    Clear filters
                  </DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>

          <Link href="/my-tasks/add" className={cn(buttonVariants(), "gap-1.5")}>
            <Plus className="h-4 w-4" />
            Add Task
          </Link>
        </div>
      </div>

      {actionError ? <p className="text-sm text-rose-600">{actionError}</p> : null}

      <div className="-mx-4 overflow-x-auto sm:-mx-6">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-3 sm:px-6">Task / Activity</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Created Date</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Progress</th>
              <th className="px-4 py-3 sm:px-6" />
            </tr>
          </thead>
          <tbody>
            {paginated.map((task) => (
              <tr key={task.id} className="border-b last:border-0 hover:bg-accent/40">
                <td className="px-4 py-3 sm:px-6">
                  <div className="flex items-center gap-3">
                    <SubjectIcon subject={task.subject} />
                    <div>
                      <p className="font-semibold">{task.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {task.description}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {task.subject}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(task.createdDate)}
                </td>
                <td className="px-4 py-3">
                  <p
                    className={cn(
                      "font-medium",
                      task.status === "Overdue" && "text-rose-600",
                    )}
                  >
                    {formatDate(task.dueDate)}
                  </p>
                  <p className="text-xs text-muted-foreground">{task.dueTime}</p>
                </td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={task.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex w-32 items-center gap-2">
                    <Progress value={task.progress} className="h-2" />
                    <span className="w-9 shrink-0 text-xs text-muted-foreground">
                      {task.progress}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right sm:px-6">
                  {/* The menu closes on click, so the row's spinner lives on
                      the trigger itself while the write is in flight. */}
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="ghost" size="icon" className="h-8 w-8" />
                      }
                      disabled={rowBusy(task.id)}
                    >
                      {rowBusy(task.id) ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <MoreVertical className="h-4 w-4" />
                      )}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        disabled={task.status === "Completed"}
                        onClick={() => complete.run(task.id, task.id)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark as Complete
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        disabled={!DELETABLE_STATUSES.includes(task.status)}
                        onClick={() => remove.run(task.id, task.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete Task
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
            {paginated.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-sm text-muted-foreground sm:px-6"
                >
                  No tasks match your search or filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <p className="text-sm text-muted-foreground">
            Showing {rangeStart} to {rangeEnd} of {filtered.length} tasks
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <Select value={String(pageSize)} onValueChange={handlePageSizeChange}>
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Button
              key={p}
              variant={p === currentPage ? "default" : "outline"}
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage(p)}
            >
              {p}
            </Button>
          ))}
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
