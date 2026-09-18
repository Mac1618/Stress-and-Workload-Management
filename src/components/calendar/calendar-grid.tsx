"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getMonthGrid, MONTH_LABELS, toIsoDate, WEEKDAY_LABELS } from "@/lib/calendar";
import type { Task } from "@/types/task";

const priorityChipClass: Record<Task["priority"], string> = {
  High: "bg-rose-100 text-rose-700 border-rose-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Low: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const MAX_VISIBLE_CHIPS = 2;

interface CalendarGridProps {
  year: number;
  month: number;
  todayIso: string;
  selectedIso: string;
  tasksByDate: Map<string, Task[]>;
  onSelectDate: (iso: string) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onGoToday: () => void;
}

export function CalendarGrid({
  year,
  month,
  todayIso,
  selectedIso,
  tasksByDate,
  onSelectDate,
  onPrevMonth,
  onNextMonth,
  onGoToday,
}: CalendarGridProps) {
  const weeks = getMonthGrid(year, month);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-base font-semibold">
          {MONTH_LABELS[month]} {year}
        </p>
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="sm" onClick={onGoToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={onPrevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={onNextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="py-2">
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weeks.flat().map((date) => {
          const iso = toIsoDate(date);
          const inCurrentMonth = date.getMonth() === month;
          const dayTasks = tasksByDate.get(iso) ?? [];
          const visibleTasks = dayTasks.slice(0, MAX_VISIBLE_CHIPS);
          const overflowCount = dayTasks.length - visibleTasks.length;
          const isToday = iso === todayIso;
          const isSelected = iso === selectedIso;

          return (
            <button
              key={iso}
              type="button"
              disabled={!inCurrentMonth}
              onClick={() => onSelectDate(iso)}
              className={cn(
                "flex min-h-24 flex-col items-start gap-1 overflow-hidden rounded-lg border border-transparent p-1.5 text-left text-sm transition-colors sm:min-h-28",
                inCurrentMonth
                  ? "text-foreground hover:bg-accent"
                  : "text-muted-foreground/30",
                isSelected && "border-primary bg-primary/5",
                isToday && !isSelected && "ring-1 ring-primary",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                  isToday && "bg-primary text-primary-foreground",
                )}
              >
                {date.getDate()}
              </span>
              <div className="w-full space-y-1">
                {visibleTasks.map((task) => (
                  <span
                    key={task.id}
                    className={cn(
                      "block w-full truncate rounded border px-1.5 py-0.5 text-[10px] font-medium",
                      priorityChipClass[task.priority],
                    )}
                    title={task.title}
                  >
                    {task.title}
                  </span>
                ))}
                {overflowCount > 0 ? (
                  <span className="block px-1 text-[10px] font-medium text-muted-foreground">
                    +{overflowCount} more
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
