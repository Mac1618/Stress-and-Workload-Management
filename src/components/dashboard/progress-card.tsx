import { Card, CardContent } from "@/components/ui/card";

export function ProgressCard() {
  return (
    <Card className="overflow-hidden border-none bg-emerald-50 shadow-none">
      <CardContent className="flex h-full flex-col justify-between gap-4 px-5 py-5">
        <div>
          <p className="text-lg font-bold leading-snug text-emerald-950">
            You&apos;re making <span className="text-emerald-600">great progress!</span>
          </p>
          <p className="mt-2 text-sm text-emerald-800">
            Consistency today, success tomorrow.
          </p>
        </div>

        <svg
          viewBox="0 0 220 140"
          className="h-28 w-full"
          role="img"
          aria-label="Illustration of a student writing at a desk next to a plant"
        >
          <rect x="0" y="112" width="220" height="6" rx="3" fill="#a7f3d0" />
          <rect x="18" y="70" width="70" height="42" rx="6" fill="#ffffff" />
          <rect x="24" y="78" width="58" height="6" rx="3" fill="#d1fae5" />
          <rect x="24" y="90" width="40" height="6" rx="3" fill="#d1fae5" />
          <circle cx="120" cy="52" r="18" fill="#34d399" />
          <rect x="98" y="70" width="44" height="42" rx="12" fill="#059669" />
          <rect x="106" y="86" width="28" height="18" rx="4" fill="#ffffff" />
          <rect x="170" y="86" width="14" height="26" rx="3" fill="#15803d" />
          <circle cx="177" cy="80" r="12" fill="#4ade80" />
          <circle cx="188" cy="70" r="9" fill="#86efac" />
          <circle cx="164" cy="72" r="8" fill="#86efac" />
        </svg>
      </CardContent>
    </Card>
  );
}
