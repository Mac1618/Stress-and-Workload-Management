"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import type { Role } from "@/types/auth";

const ROLE_HOME: Record<Role, string> = {
  student: "/dashboard",
  adviser: "/admin/groups",
};

export function RequireRole({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, role: currentRole, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace("/signin");
      return;
    }
    if (currentRole !== role) {
      router.replace(ROLE_HOME[currentRole ?? "student"]);
    }
  }, [isLoading, isAuthenticated, currentRole, role, router]);

  if (isLoading || !isAuthenticated || currentRole !== role) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-slate-50">
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}
