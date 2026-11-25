"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface ChartTable {
  columns: string[];
  rows: (string | number)[][];
}

interface ChartCardProps {
  title: string;
  description?: string;
  /** Every chart has a table twin, so no value is reachable only by hovering. */
  table?: ChartTable;
  className?: string;
  children: React.ReactNode;
}

export function ChartCard({ title, description, table, className, children }: ChartCardProps) {
  const [showTable, setShowTable] = useState(false);

  return (
    <Card className={cn("gap-4", className)}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {table ? (
          <CardAction>
            <Button
              variant="ghost"
              size="sm"
              aria-pressed={showTable}
              onClick={() => setShowTable((v) => !v)}
            >
              {showTable ? "Chart" : "Table"}
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        {showTable && table ? <DataTable table={table} /> : children}
      </CardContent>
    </Card>
  );
}

function DataTable({ table }: { table: ChartTable }) {
  if (table.rows.length === 0) {
    return <p className="py-6 text-center text-sm text-muted-foreground">No data yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b text-left text-xs font-medium text-muted-foreground">
            {table.columns.map((column, i) => (
              <th key={column} className={cn("py-2 pr-4", i > 0 && "text-right")}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r} className="border-b last:border-0">
              {row.map((cell, i) => (
                <td key={i} className={cn("py-2 pr-4", i > 0 && "text-right tabular-nums")}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
