"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Ban, Clock3 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { routeForUser } from "@/lib/auth-routes";

export default function PendingPage() {
  const router = useRouter();
  const { currentUser, isLoading, awaitingApproval, logout, refreshProfile } = useAuth();

  const shouldLeave = !isLoading && (!currentUser || !awaitingApproval);

  useEffect(() => {
    if (!shouldLeave) return;
    router.replace(routeForUser(currentUser));
  }, [shouldLeave, currentUser, router]);

  if (isLoading || shouldLeave) {
    return (
      <Card>
        <CardContent className="px-5 py-8 text-center text-sm text-muted-foreground">
          Loading...
        </CardContent>
      </Card>
    );
  }

  const blocked = currentUser?.status === "blocked";

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 px-5 py-8 text-center">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            blocked ? "bg-rose-100" : "bg-amber-100"
          }`}
        >
          {blocked ? (
            <Ban className="h-6 w-6 text-rose-600" />
          ) : (
            <Clock3 className="h-6 w-6 text-amber-600" />
          )}
        </span>

        <p className="text-base font-semibold">
          {blocked ? "Account blocked" : "Waiting for adviser approval"}
        </p>

        <p className="text-sm text-muted-foreground">
          {blocked ? (
            <>
              Your adviser has blocked <strong>{currentUser?.email}</strong> from
              using the system. Please contact them directly if you think this
              is a mistake.
            </>
          ) : (
            <>
              Thanks for signing up, {currentUser?.name.split(" ")[0]}! Your
              adviser needs to approve <strong>{currentUser?.email}</strong>{" "}
              before you can start tracking your workload.
            </>
          )}
        </p>

        <div className="flex gap-2 pt-1">
          {!blocked ? (
            <Button variant="outline" onClick={() => refreshProfile()}>
              Check again
            </Button>
          ) : null}
          <Button variant={blocked ? "outline" : "default"} onClick={() => logout()}>
            Sign out
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
