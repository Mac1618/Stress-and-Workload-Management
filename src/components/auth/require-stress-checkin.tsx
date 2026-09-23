"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStressGate } from "@/context/stress-gate-context";

const ASSESSMENT_ROUTE = "/stress-assessment";

// Pages a student can still reach while the check-in is outstanding, so the
// gate can't lock them out of signing out or fixing their own account.
const ALWAYS_ALLOWED = [ASSESSMENT_ROUTE, "/profile", "/settings"];

export function RequireStressCheckin({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isRequired } = useStressGate();

  const blocked = isRequired && !ALWAYS_ALLOWED.includes(pathname);

  useEffect(() => {
    if (!blocked) return;
    router.replace(ASSESSMENT_ROUTE);
  }, [blocked, router]);

  if (blocked) {
    return (
      <div className="flex min-h-[60vh] w-full items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Redirecting to your required stress check-in...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
