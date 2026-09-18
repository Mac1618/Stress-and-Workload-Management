import { Database, GraduationCap } from "lucide-react";

export function SupabaseSetupNotice() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-slate-50 px-4 py-10">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
          <GraduationCap className="h-5 w-5 text-emerald-600" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold">Grade 12</p>
          <p className="text-xs text-muted-foreground">
            Workload &amp; Stress Tracking System
          </p>
        </div>
      </div>

      <div className="w-full max-w-lg rounded-xl border bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100">
            <Database className="h-5 w-5 text-indigo-600" />
          </span>
          <div>
            <h1 className="text-lg font-semibold">Connect Supabase to continue</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              This app is backed by Supabase (auth + database), and it isn&apos;t
              configured yet.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2 rounded-lg bg-muted/50 p-4 text-sm">
          <p className="font-medium">Add these to a <code>.env.local</code> file:</p>
          <pre className="overflow-x-auto rounded-md bg-slate-900 p-3 text-xs text-slate-100">
{`NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key`}
          </pre>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          Full step-by-step instructions (where to find these values, the
          database setup script, and demo account creation) are in{" "}
          <code className="rounded bg-muted px-1 py-0.5">SUPABASE_SETUP.md</code>{" "}
          at the project root.
        </p>

        <p className="mt-4 text-xs text-muted-foreground">
          After saving <code>.env.local</code>, restart the dev server (
          <code>npm run dev</code>) — this screen will disappear once both
          values are set.
        </p>
      </div>
    </div>
  );
}
