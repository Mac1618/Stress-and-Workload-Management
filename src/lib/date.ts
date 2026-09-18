// Real "today" helpers — replace the old fixed mock date (mock-data.ts's
// `today`) now that data is real and tied to actual timestamps.

export function getTodayIso(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function getTodayLabel(): string {
  return new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function getTodayWeekday(): string {
  return new Date().toLocaleDateString("en-US", { weekday: "long" });
}
