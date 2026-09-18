import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function WorkloadGateBanner() {
  return (
    <Card className="border-none bg-rose-50 shadow-none">
      <CardContent className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </span>
          <div>
            <p className="text-sm font-semibold text-rose-950">
              Your workload is High — a stress check-in is required today
            </p>
            <p className="text-sm text-rose-800">
              Take a few minutes to complete your stress assessment so we can
              help you manage this week better.
            </p>
          </div>
        </div>
        <Link
          href="/stress-assessment"
          className={cn(buttonVariants(), "shrink-0 gap-1.5")}
        >
          Take Assessment
          <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}
