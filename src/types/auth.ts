export type Role = "student" | "adviser";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarInitials: string;
}
