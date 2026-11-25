import {
  BarChart3,
  Bell,
  Calendar,
  ClipboardCheck,
  ClipboardList,
  Home,
  LineChart,
  Settings,
  Sparkles,
  Timer,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const studentNavItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/my-tasks", label: "My Tasks", icon: ClipboardList },
  { href: "/workload-analysis", label: "Workload Analysis", icon: BarChart3 },
  { href: "/stress-assessment", label: "Stress Assessment", icon: Timer },
  { href: "/graphs-reports", label: "Graphs & Reports", icon: LineChart },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/recommendations", label: "Recommendations", icon: Sparkles },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

export const adminNavItems: NavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: Home },
  { href: "/admin/students", label: "Students", icon: UserCheck },
  { href: "/admin/groups", label: "Grade and Section", icon: Users },
  { href: "/admin/checklist", label: "Class Checklist", icon: ClipboardCheck },
  { href: "/admin/workload-analysis", label: "Workload Analysis", icon: BarChart3 },
  { href: "/admin/stress-assessment", label: "Stress Assessment", icon: Timer },
  { href: "/admin/recommendations", label: "Recommendations", icon: Sparkles },
];
