export type Role = "student" | "adviser";

// Set by the adviser on the Students page; enforced in Postgres by
// prevent_student_profile_overreach() so a student can't self-approve.
export type AccountStatus = "pending" | "approved" | "blocked";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  avatarInitials: string;
}
