// Every context mutation returns this instead of swallowing failures, so a
// caller can tell the difference between "saved" and "silently didn't save".
export interface ActionResult {
  ok: boolean;
  error?: string;
}

export const ACTION_OK: ActionResult = { ok: true };

export function actionFailed(message?: string): ActionResult {
  return { ok: false, error: message ?? "Something went wrong. Please try again." };
}
