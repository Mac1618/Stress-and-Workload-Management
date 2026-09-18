import {
  Activity,
  BookOpen,
  FileText,
  FlaskConical,
  Folder,
  MessageCircle,
  type LucideIcon,
} from "lucide-react";

export interface SubjectMeta {
  icon: LucideIcon;
  iconClass: string;
  bgClass: string;
  chartColor: string;
}

const KNOWN_SUBJECTS: Record<string, SubjectMeta> = {
  "General Mathematics": {
    icon: FileText,
    iconClass: "text-indigo-600",
    bgClass: "bg-indigo-100",
    chartColor: "#6366f1",
  },
  "Oral Communication": {
    icon: MessageCircle,
    iconClass: "text-emerald-600",
    bgClass: "bg-emerald-100",
    chartColor: "#10b981",
  },
  "Practical Research 2": {
    icon: Folder,
    iconClass: "text-amber-600",
    bgClass: "bg-amber-100",
    chartColor: "#f59e0b",
  },
  "Physical Education": {
    icon: Activity,
    iconClass: "text-blue-600",
    bgClass: "bg-blue-100",
    chartColor: "#3b82f6",
  },
  Science: {
    icon: FlaskConical,
    iconClass: "text-rose-600",
    bgClass: "bg-rose-100",
    chartColor: "#f43f5e",
  },
  Filipino: {
    icon: BookOpen,
    iconClass: "text-teal-600",
    bgClass: "bg-teal-100",
    chartColor: "#14b8a6",
  },
};

const FALLBACK_PALETTE: SubjectMeta[] = [
  { icon: FileText, iconClass: "text-violet-600", bgClass: "bg-violet-100", chartColor: "#8b5cf6" },
  { icon: BookOpen, iconClass: "text-cyan-600", bgClass: "bg-cyan-100", chartColor: "#06b6d4" },
  { icon: Folder, iconClass: "text-orange-600", bgClass: "bg-orange-100", chartColor: "#f97316" },
  { icon: Activity, iconClass: "text-pink-600", bgClass: "bg-pink-100", chartColor: "#ec4899" },
  { icon: FlaskConical, iconClass: "text-lime-600", bgClass: "bg-lime-100", chartColor: "#84cc16" },
  { icon: MessageCircle, iconClass: "text-slate-600", bgClass: "bg-slate-100", chartColor: "#64748b" },
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function getSubjectMeta(subject: string): SubjectMeta {
  const known = KNOWN_SUBJECTS[subject];
  if (known) return known;
  return FALLBACK_PALETTE[hashString(subject) % FALLBACK_PALETTE.length];
}
