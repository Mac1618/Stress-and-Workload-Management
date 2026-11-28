"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StudentExportMenu } from "@/components/reports/student-export-menu";

interface ReportToolbarProps {
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
}

export function ReportToolbar({ value, onValueChange, options }: ReportToolbarProps) {
  return (
    <div className="flex items-start gap-2">
      <Select value={value} onValueChange={(v) => v && onValueChange(v)}>
        <SelectTrigger className="w-36">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <StudentExportMenu />
    </div>
  );
}
