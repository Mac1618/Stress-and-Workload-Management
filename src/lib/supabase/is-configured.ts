const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function looksPlaceholder(value: string | undefined): boolean {
  if (!value) return true;
  return value.includes("your-project") || value.includes("your-anon-key");
}

export const isSupabaseConfigured = Boolean(url && anonKey) &&
  !looksPlaceholder(url) &&
  !looksPlaceholder(anonKey);
