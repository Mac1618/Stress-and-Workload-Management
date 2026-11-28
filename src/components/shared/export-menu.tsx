"use client";

import { useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ActionResult } from "@/lib/action-result";

export interface ExportOption {
  id: string;
  label: string;
  description: string;
  /** Builds and downloads the file; resolves with why it couldn't, if it couldn't. */
  run: () => Promise<ActionResult>;
}

interface ExportMenuProps {
  options: ExportOption[];
  /** Says what the files cover, at the top of the menu. */
  heading: string;
  disabled?: boolean;
}

/** An "Export" button whose menu downloads one CSV file per option. */
export function ExportMenu({ options, heading, disabled }: ExportMenuProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSelect(option: ExportOption) {
    setBusy(true);
    setError("");
    try {
      const result = await option.run();
      if (!result.ok) setError(result.error ?? "Couldn't export. Please try again.");
    } catch {
      setError("Couldn't export. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" className="gap-1.5 bg-card" loading={busy} disabled={disabled} />
          }
        >
          {busy ? null : <Download className="h-4 w-4" />}
          {busy ? "Preparing file..." : "Export"}
          {busy ? null : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          {/* Base UI throws if a menu label isn't inside a group. */}
          <DropdownMenuGroup>
            <DropdownMenuLabel>{heading}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {options.map((option) => (
              <DropdownMenuItem
                key={option.id}
                className="items-start py-2"
                onClick={() => handleSelect(option)}
              >
                <Download className="mt-0.5 text-muted-foreground" />
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium">{option.label}</span>
                  <span className="text-xs text-muted-foreground">{option.description}</span>
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {error ? (
        <p role="alert" className="max-w-72 text-right text-xs text-rose-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
