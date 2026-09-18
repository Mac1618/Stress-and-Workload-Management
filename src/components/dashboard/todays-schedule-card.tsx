import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { todaySchedule, dashboardSummary } from "@/lib/mock-data";

export function TodaysScheduleCard() {
  return (
    <Card className="gap-4">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Today&apos;s Schedule</CardTitle>
        <Link
          href="/calendar"
          className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:underline"
        >
          View Calendar
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-5">
        <ol className="relative space-y-5 border-l border-dashed border-border pl-5">
          {todaySchedule.map((item) => (
            <li key={item.time} className="relative">
              <span className="absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <p className="text-xs font-medium text-muted-foreground">
                {item.time}
              </p>
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.subtitle}</p>
            </li>
          ))}
        </ol>

        <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4">
          <CalendarCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-sm font-semibold text-emerald-900">
              You have {dashboardSummary.tasksDueToday} tasks due today.
            </p>
            <p className="text-xs text-emerald-700">
              Stay on track! You&apos;ve got this! 💪
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
