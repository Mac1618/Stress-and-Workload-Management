"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { DayTasksCard } from "@/components/calendar/day-tasks-card";
import { CardSkeleton } from "@/components/shared/skeletons";
import { useTasks } from "@/context/tasks-context";
import { getTodayIso } from "@/lib/date";

export default function CalendarPage() {
  const { tasks, loading } = useTasks();
  const todayIso = useMemo(() => getTodayIso(), []);
  const [todayYear, todayMonth] = useMemo(
    () => todayIso.split("-").map(Number),
    [todayIso],
  );
  const [year, setYear] = useState(todayYear);
  const [month, setMonth] = useState(todayMonth - 1);
  const [selectedIso, setSelectedIso] = useState(todayIso);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, typeof tasks>();
    for (const task of tasks) {
      const existing = map.get(task.dueDate) ?? [];
      existing.push(task);
      map.set(task.dueDate, existing);
    }
    return map;
  }, [tasks]);

  function goToPrevMonth() {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function goToNextMonth() {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  function goToToday() {
    setYear(todayYear);
    setMonth(todayMonth - 1);
    setSelectedIso(todayIso);
  }

  const header = (
    <PageHeader
      title="Calendar"
      subtitle="See all your tasks and deadlines in one place."
    />
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {header}
        <CardSkeleton bodyClassName="h-80" />
        <CardSkeleton bodyClassName="h-32" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {header}

      <Card>
        <CardContent>
          <CalendarGrid
            year={year}
            month={month}
            todayIso={todayIso}
            selectedIso={selectedIso}
            tasksByDate={tasksByDate}
            onSelectDate={setSelectedIso}
            onPrevMonth={goToPrevMonth}
            onNextMonth={goToNextMonth}
            onGoToday={goToToday}
          />
        </CardContent>
      </Card>

      <DayTasksCard
        dateIso={selectedIso}
        tasks={tasksByDate.get(selectedIso) ?? []}
      />
    </div>
  );
}
