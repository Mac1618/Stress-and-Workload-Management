"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ReportToolbarProps {
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
}

export function ReportToolbar({ value, onValueChange, options }: ReportToolbarProps) {
  return (
    <div className="flex items-center gap-2">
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
      <Button variant="outline" className="gap-1.5">
        <Download className="h-4 w-4" />
        Export Report
      </Button>
    </div>
  );
}
