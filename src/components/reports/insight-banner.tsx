import Link from "next/link";
import { ChevronRight, Lightbulb } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function InsightBanner({ message }: { message: string }) {
  return (
    <Card className="border-none bg-blue-50 shadow-none">
      <CardContent className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100">
            <Lightbulb className="h-4 w-4 text-blue-600" />
          </span>
          <div>
            <p className="text-sm font-semibold text-blue-950">Insight</p>
            <p className="text-sm text-blue-800">{message}</p>
          </div>
        </div>
        <Link
          href="/graphs-reports"
          className="flex shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 sm:self-center"
        >
          View Detailed Report
          <ChevronRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}
