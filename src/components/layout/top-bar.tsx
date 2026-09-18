"use client";

import { useRouter } from "next/navigation";
import { CalendarDays, ChevronDown, LogOut, Settings, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getTodayLabel, getTodayWeekday } from "@/lib/date";
import { useAuth } from "@/context/auth-context";

export function TopBar() {
  const router = useRouter();
  const { currentUser, role, logout } = useAuth();
  const todayLabel = getTodayLabel();
  const todayWeekday = getTodayWeekday();

  function handleLogout() {
    logout();
    router.push("/signin");
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2 shadow-sm">
        <CalendarDays className="h-4 w-4 text-emerald-600" />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{todayLabel}</p>
          <p className="text-xs text-muted-foreground">{todayWeekday}</p>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2 shadow-sm transition-colors hover:bg-accent"
            />
          }
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-emerald-100 text-emerald-700 text-xs font-semibold">
              {currentUser?.avatarInitials ?? "?"}
            </AvatarFallback>
          </Avatar>
          <div className="text-left leading-tight">
            <p className="text-sm font-semibold">{currentUser?.name ?? "Guest"}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {role ?? ""}
            </p>
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {role === "student" ? (
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <User className="h-4 w-4" />
              Profile
            </DropdownMenuItem>
          ) : null}
          {role === "student" ? (
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="h-4 w-4" />
              Settings
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
