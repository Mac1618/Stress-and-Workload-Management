"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, role } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/signin");
    } else if (role === "adviser") {
      router.replace("/admin/dashboard");
    } else {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, role, router]);

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50">
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  );
}
