import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";

interface ComingSoonProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
}

export function ComingSoon({ title, subtitle, icon: Icon }: ComingSoonProps) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} subtitle={subtitle} />
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
            <Icon className="h-6 w-6 text-emerald-600" />
          </span>
          <p className="text-lg font-semibold">This page is coming soon</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            We&apos;re still building this part of the tracker. Check back
            soon!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
