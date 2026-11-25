"use client";

import { useState } from "react";
import { GraduationCap, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SidebarNavContent } from "@/components/layout/sidebar";
import type { NavItem } from "@/lib/nav-items";
import { useBrandLabel } from "@/components/layout/use-brand-label";

export function MobileNav({ navItems }: { navItems: NavItem[] }) {
  const [open, setOpen] = useState(false);
  // One line only on mobile, so show a neutral name while the label loads
  // rather than an empty bar.
  const label = useBrandLabel() || "Workload Tracker";

  return (
    <div className="flex items-center justify-between gap-2 border-b bg-sidebar px-4 py-3 lg:hidden">
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15">
          <GraduationCap className="h-4 w-4 text-emerald-400" />
        </div>
        <p className="truncate text-sm font-semibold text-white" title={label}>
          {label}
        </p>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              className="text-white hover:bg-sidebar-accent hover:text-white"
            />
          }
        >
          <Menu className="h-5 w-5" />
        </SheetTrigger>
        <SheetContent
          side="left"
          className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
        >
          <SheetHeader className="px-5 pt-5">
            <SheetTitle className="truncate text-left text-white" title={label}>
              {label}
            </SheetTitle>
          </SheetHeader>
          <SidebarNavContent navItems={navItems} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
