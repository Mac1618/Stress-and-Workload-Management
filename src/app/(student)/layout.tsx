"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { RequireRole } from "@/components/auth/require-role";
import { studentNavItems } from "@/lib/nav-items";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireRole role="student">
      <div className="flex min-h-screen w-full bg-slate-50">
        <Sidebar navItems={studentNavItems} />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileNav navItems={studentNavItems} />
          <main className="flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </RequireRole>
  );
}
