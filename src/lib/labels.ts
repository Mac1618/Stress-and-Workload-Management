// Every user-facing label rule for grades, sections, and the app header.
// Type-only imports on purpose: this file runs under `node --test`, which
// strips types but doesn't resolve the "@/" path alias.
import type { Role } from "@/types/auth";

export const APP_NAME = "Workload & Stress Tracking System";

export const GRADE_LEVELS = [7, 8, 9, 10, 11, 12] as const;
export type GradeLevel = (typeof GRADE_LEVELS)[number];

export interface SectionLabelInput {
  name: string;
  gradeLevel: number | null;
}

export function formatSectionLabel(section: SectionLabelInput): string {
  return section.gradeLevel === null
    ? section.name
    : `Grade ${section.gradeLevel} · ${section.name}`;
}

// "" while a student's section is still loading, so the header never flashes
// "Student" before it knows their real grade.
export function brandLabel(
  role: Role,
  section: SectionLabelInput | null,
  loading: boolean,
): string {
  if (role === "adviser") return "Adviser Portal";
  if (loading) return "";
  return section ? formatSectionLabel(section) : "Student";
}

// Strands only exist in Senior High (Grade 11–12).
export function showsTrackField(gradeLevel: number | null | undefined): boolean {
  return gradeLevel != null && gradeLevel >= 11;
}
