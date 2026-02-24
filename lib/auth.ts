import { supabase } from "./supabaseClient";

export type Role = "student" | "employer" | "moderator";

export async function getCurrentUserAndRole(): Promise<{
  userId: string | null;
  role: Role | null;
  error?: string;
}> {
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authData.user) {
    return { userId: null, role: null, error: authErr?.message ?? "No user" };
  }

  const userId = authData.user.id;

  const { data: profile, error: profErr } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (profErr) return { userId, role: null, error: profErr.message };
  if (!profile?.role) return { userId, role: null, error: "No role in profiles" };

  return { userId, role: profile.role as Role };
}