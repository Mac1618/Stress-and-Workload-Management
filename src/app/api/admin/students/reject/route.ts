import { createClient } from "@supabase/supabase-js";

// Rejecting a student deletes their auth.users row (profiles cascades), which
// frees the email so they can sign up again later. That delete is only
// possible with the service-role key, so it has to happen server-side — this
// route is the one place in the app that key is ever read.

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(request: Request) {
  if (!supabaseUrl || !serviceRoleKey) {
    return json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY is not set. Add it to .env.local and restart the dev server — see SUPABASE_SETUP.md.",
      },
      500,
    );
  }

  const accessToken = request.headers.get("Authorization")?.replace("Bearer ", "");
  if (!accessToken) return json({ error: "Not signed in." }, 401);

  const body = (await request.json().catch(() => null)) as { studentId?: string } | null;
  const studentId = body?.studentId;
  if (!studentId) return json({ error: "Missing studentId." }, 400);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // The service-role client bypasses RLS entirely, so the caller's identity
  // and role have to be verified explicitly before anything is deleted.
  const { data: caller, error: callerError } = await admin.auth.getUser(accessToken);
  if (callerError || !caller.user) return json({ error: "Not signed in." }, 401);

  const { data: callerProfile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", caller.user.id)
    .single();

  if (callerProfile?.role !== "adviser") {
    return json({ error: "Only an adviser can reject a student." }, 403);
  }

  const { data: target } = await admin
    .from("profiles")
    .select("role")
    .eq("id", studentId)
    .single();

  if (!target) return json({ error: "That student no longer exists." }, 404);
  if (target.role !== "student") {
    return json({ error: "Only student accounts can be rejected." }, 403);
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(studentId);
  if (deleteError) return json({ error: deleteError.message }, 500);

  return json({ ok: true }, 200);
}
