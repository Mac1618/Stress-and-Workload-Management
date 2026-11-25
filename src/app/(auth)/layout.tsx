import { GraduationCap } from "lucide-react";
import { APP_NAME } from "@/lib/labels";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-slate-50 px-4 py-10">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100">
          <GraduationCap className="h-5 w-5 text-emerald-600" />
        </div>
        <p className="text-sm font-semibold">{APP_NAME}</p>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
