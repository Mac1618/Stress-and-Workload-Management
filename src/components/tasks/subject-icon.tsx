import { getSubjectMeta } from "@/lib/subject-meta";
import { cn } from "@/lib/utils";

export function SubjectIcon({ subject }: { subject: string }) {
  const meta = getSubjectMeta(subject);
  const Icon = meta.icon;

  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
        meta.bgClass,
      )}
    >
      <Icon className={cn("h-4 w-4", meta.iconClass)} />
    </span>
  );
}
