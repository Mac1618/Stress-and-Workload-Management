import type { AppUser } from "@/types/auth";

export const PENDING_ROUTE = "/pending";

// Approval is a student-only concept: advisers are provisioned by hand in the
// Supabase dashboard, and there is no one above them to approve the account —
// so gating them on status would be a door with nobody holding the key.
export function needsApproval(user: AppUser | null): boolean {
  return user !== null && user.role === "student" && user.status !== "approved";
}

// Single source of truth for "where does this account belong right now?",
// shared by sign-in, sign-up, the pending screen and RequireRole so they can
// never disagree and bounce the user back and forth.
export function routeForUser(user: AppUser | null): string {
  if (!user) return "/signin";
  if (needsApproval(user)) return PENDING_ROUTE;
  return user.role === "adviser" ? "/admin/dashboard" : "/dashboard";
}
