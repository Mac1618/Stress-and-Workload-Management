"use client";

import { useAuth } from "@/context/auth-context";
import { useGroups } from "@/context/groups-context";
import { brandLabel } from "@/lib/labels";

/** The header's top line: the student's grade and section, or "Adviser Portal". */
export function useBrandLabel(): string {
  const { currentUser } = useAuth();
  const { currentUserGroup, loading } = useGroups();
  if (!currentUser) return "";
  return brandLabel(currentUser.role, currentUserGroup, loading);
}
