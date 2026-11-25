"use client";

import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Group } from "@/types/group";

interface SectionListProps {
  /** Already ordered by grade, then name. */
  sections: Group[];
  selectedId: string;
  memberCounts: Record<string, number>;
  onSelect: (id: string) => void;
  onCreate: () => void;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** One container per grade with its sections inside as small cards. */
export function SectionList({
  sections,
  selectedId,
  memberCounts,
  onSelect,
  onCreate,
}: SectionListProps) {
  const byGrade: { grade: number | null; sections: Group[] }[] = [];
  for (const section of sections) {
    const last = byGrade.at(-1);
    if (last && last.grade === section.gradeLevel) last.sections.push(section);
    else byGrade.push({ grade: section.gradeLevel, sections: [section] });
  }

  return (
    <div className="space-y-3">
      <Button className="w-full gap-1.5" onClick={onCreate}>
        <Plus className="h-4 w-4" />
        New section
      </Button>

      {byGrade.map((bucket) => {
        const students = bucket.sections.reduce((sum, s) => sum + (memberCounts[s.id] ?? 0), 0);
        const title = bucket.grade === null ? "No grade" : `Grade ${bucket.grade}`;
        return (
          <section
            key={bucket.grade ?? "none"}
            aria-label={title}
            className="rounded-xl border bg-muted/40 p-2"
          >
            <header className="flex items-center gap-2.5 px-1 pt-0.5 pb-2">
              <span
                aria-hidden
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white"
              >
                {bucket.grade ?? "–"}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted-foreground">
                  {plural(bucket.sections.length, "section")} · {plural(students, "student")}
                </p>
              </div>
            </header>

            <ul className="space-y-1.5">
              {bucket.sections.map((section) => {
                const selected = section.id === selectedId;
                const count = memberCounts[section.id] ?? 0;
                return (
                  <li key={section.id}>
                    <button
                      type="button"
                      aria-current={selected ? "true" : undefined}
                      onClick={() => onSelect(section.id)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2.5 text-left text-sm shadow-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        selected
                          ? "border-primary bg-primary/5 font-semibold text-primary ring-1 ring-primary"
                          : "hover:border-primary/40 hover:bg-accent",
                      )}
                    >
                      <span className="truncate" title={section.name}>
                        {section.name}
                      </span>
                      <span
                        className={cn(
                          "flex shrink-0 items-center gap-1 text-xs",
                          selected ? "text-primary" : "text-muted-foreground",
                        )}
                        aria-label={plural(count, "student")}
                      >
                        <Users className="h-3.5 w-3.5" aria-hidden />
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
