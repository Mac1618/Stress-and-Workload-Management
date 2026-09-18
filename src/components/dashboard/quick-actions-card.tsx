"use client";

import Link from "next/link";
import {
  BarChart3,
  Calendar,
  ClipboardList,
  Plus,
  Smile,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const actions = [
  {
    href: "/my-tasks",
    label: "My Tasks",
    icon: ClipboardList,
    bgClass: "bg-emerald-50",
    iconClass: "text-emerald-600",
  },
  {
    href: "/my-tasks/add",
    label: "Add Task",
    icon: Plus,
    bgClass: "bg-blue-50",
    iconClass: "text-blue-600",
  },
  {
    href: "/workload-analysis",
    label: "Workload Analysis",
    icon: BarChart3,
    bgClass: "bg-violet-50",
    iconClass: "text-violet-600",
  },
  {
    href: "/stress-assessment",
    label: "Stress Assessment",
    icon: Smile,
    bgClass: "bg-rose-50",
    iconClass: "text-rose-600",
  },
  {
    href: "/calendar",
    label: "Calendar",
    icon: Calendar,
    bgClass: "bg-amber-50",
    iconClass: "text-amber-600",
  },
];

export function QuickActionsCard() {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="text-base">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {actions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-2 rounded-xl border border-transparent p-2 text-center transition-colors hover:border-border hover:bg-accent/50"
            >
              <span
                className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-xl",
                  action.bgClass,
                )}
              >
                <action.icon className={cn("h-5 w-5", action.iconClass)} />
              </span>
              <span className="text-xs font-medium leading-tight">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
