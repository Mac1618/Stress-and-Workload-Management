"use client";

import { useState } from "react";
import Link from "next/link";
import { Monitor, Moon, Sun } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme, type Theme } from "@/context/theme-context";
import { useAuth } from "@/context/auth-context";

const notificationPreferences = [
  {
    key: "taskReminders",
    label: "Task reminders",
    description: "Get notified before your tasks are due.",
    defaultChecked: true,
  },
  {
    key: "deadlineAlerts",
    label: "Deadline alerts",
    description: "Alerts for overdue or urgent high priority tasks.",
    defaultChecked: true,
  },
  {
    key: "stressCheckins",
    label: "Stress assessment reminders",
    description: "A reminder when your two-week stress assessment is due.",
    defaultChecked: true,
  },
  {
    key: "weeklySummary",
    label: "Weekly summary email",
    description: "A recap of your workload and progress every week.",
    defaultChecked: false,
  },
] as const;

const themeOptions: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { currentUser } = useAuth();
  const [preferences, setPreferences] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      notificationPreferences.map((pref) => [pref.key, pref.defaultChecked]),
    ),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        subtitle="Customize your account and notification preferences."
      />

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Notification Preferences</CardTitle>
          <CardDescription>Choose what you want to be notified about.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y">
          {notificationPreferences.map((pref) => (
            <div key={pref.key} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
              <div>
                <p className="text-sm font-semibold">{pref.label}</p>
                <p className="text-sm text-muted-foreground">{pref.description}</p>
              </div>
              <Switch
                checked={preferences[pref.key]}
                onCheckedChange={(checked) =>
                  setPreferences((current) => ({ ...current, [pref.key]: Boolean(checked) }))
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Appearance</CardTitle>
          <CardDescription>Choose how the tracker looks on this device.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {themeOptions.map((option) => {
              const isActive = theme === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTheme(option.value)}
                  className={cn(
                    "flex flex-col items-center gap-2 rounded-xl border px-4 py-4 text-sm font-medium transition-colors",
                    isActive
                      ? "border-primary bg-primary/5 text-primary"
                      : "text-muted-foreground hover:bg-accent",
                  )}
                >
                  <option.icon className="h-5 w-5" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="gap-4">
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
          <CardDescription>Your basic account information.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold">{currentUser?.name}</p>
              <p className="text-sm text-muted-foreground">{currentUser?.email}</p>
            </div>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/profile" />}
            >
              Edit Profile
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
