"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { routeForUser } from "@/lib/auth-routes";
import type { Role } from "@/types/auth";

export function RequireRole({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { currentUser, isAuthenticated, awaitingApproval, role: currentRole, isLoading } =
    useAuth();

  const allowed = isAuthenticated && !awaitingApproval && currentRole === role;

  useEffect(() => {
    if (isLoading || allowed) return;
    router.replace(routeForUser(currentUser));
  }, [isLoading, allowed, currentUser, router]);

  if (!allowed) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-slate-50">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}
