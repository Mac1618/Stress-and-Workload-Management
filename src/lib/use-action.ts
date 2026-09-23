"use client";

import { useCallback, useState } from "react";
import type { ActionResult } from "@/lib/action-result";

// One button, one in-flight write. `pending` drives the button's spinner and
// `error` holds whatever the mutation reported back.
export function useAction<Args extends unknown[]>(
  fn: (...args: Args) => Promise<ActionResult>,
) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(
    async (...args: Args): Promise<ActionResult> => {
      setPending(true);
      setError("");
      const result = await fn(...args);
      setPending(false);
      if (!result.ok) setError(result.error ?? "Something went wrong.");
      return result;
    },
    [fn],
  );

  const clearError = useCallback(() => setError(""), []);

  return { run, pending, error, clearError };
}

// Same idea for lists, where several rows each have their own button and only
// the row being acted on should show a spinner.
export function useRowAction<Args extends unknown[]>(
  fn: (...args: Args) => Promise<ActionResult>,
) {
  const [pendingId, setPendingId] = useState("");
  const [error, setError] = useState("");

  const run = useCallback(
    async (id: string, ...args: Args): Promise<ActionResult> => {
      setPendingId(id);
      setError("");
      const result = await fn(...args);
      setPendingId("");
      if (!result.ok) setError(result.error ?? "Something went wrong.");
      return result;
    },
    [fn],
  );

  const clearError = useCallback(() => setError(""), []);

  return { run, pendingId, error, clearError };
}
