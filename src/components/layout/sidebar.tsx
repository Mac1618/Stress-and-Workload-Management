"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GraduationCap, Heart, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/context/notifications-context";
import { useAuth } from "@/context/auth-context";
import type { NavItem } from "@/lib/nav-items";
import { useBrandLabel } from "@/components/layout/use-brand-label";

const footerTips: Record<string, string> = {
  "/dashboard": "Small progress everyday leads to big results.",
  "/my-tasks": "Stay on track, achieve your best!",
};
const defaultFooterTip = "Small steps today, big strength tomorrow.";

export function SidebarBrand() {
  const label = useBrandLabel();
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15">
        <GraduationCap className="h-5 w-5 text-emerald-400" />
      </div>
      <div className="min-w-0 leading-tight">
        {/* min-h-5 holds the line's height while the label is still empty. */}
        <p className="min-h-5 truncate text-sm font-semibold text-white" title={label}>
          {label}
        </p>
        <p className="text-xs text-sidebar-foreground/70">
          Workload &amp; Stress
          <br />
          Tracking System
        </p>
      </div>
    </div>
  );
}

interface SidebarNavContentProps {
  navItems: NavItem[];
  onNavigate?: () => void;
}

export function SidebarNavContent({ navItems, onNavigate }: SidebarNavContentProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { unreadCount } = useNotifications();
  const { logout } = useAuth();
  const footerTip = footerTips[pathname] ?? defaultFooterTip;

  function handleLogout() {
    logout();
    router.push("/signin");
  }

  return (
    <div className="flex h-full flex-col">
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const badge = item.href === "/notifications" ? unreadCount : 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {badge > 0 ? (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-[11px] font-semibold text-white">
                  {badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Logout
        </button>
      </div>

      <div className="mx-3 mb-4 rounded-xl bg-sidebar-accent/60 p-4">
        <p className="text-sm font-medium text-white">{footerTip}</p>
        <div className="mt-3 flex items-center gap-2 text-emerald-400">
          <Heart className="h-4 w-4 fill-emerald-400" />
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ navItems }: { navItems: NavItem[] }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground lg:flex">
      <SidebarBrand />
      <SidebarNavContent navItems={navItems} />
    </aside>
  );
}
