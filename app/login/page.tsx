"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

type Role = "student" | "employer" | "moderator";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [role, setRole] = useState<Role>("student"); // used only for signup
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function routeByRole(r: Role) {
    if (r === "moderator") return "/admin";
    if (r === "employer") return "/employer";
    return "/student";
  }

  // ✅ Only READ the role from profiles (NO INSERT here)
  async function fetchRoleFromProfiles(userId: string): Promise<Role> {
    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw error;

    // If your trigger failed, profiles row might not exist yet
    if (!data?.role) {
      throw new Error(
        "No profile/role found in 'profiles'. This usually means your DB trigger failed (handle_new_user). Fix the trigger, then try signup again."
      );
    }

    return data.role as Role;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      if (mode === "signup") {
        // ✅ Send role as metadata so your DB trigger can read it
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role, // <-- IMPORTANT
            },
          },
        });

        if (error) throw error;

        const userId = data.user?.id;
        if (!userId) throw new Error("No user returned from signUp");

        // ✅ Wait a moment for trigger to create profiles row
        // (Sometimes the insert happens a split second later)
        await new Promise((r) => setTimeout(r, 400));

        const finalRole = await fetchRoleFromProfiles(userId);
        router.push(routeByRole(finalRole));
        return;
      }

      // LOGIN
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      const userId = data.user?.id;
      if (!userId) throw new Error("No user returned from login");

      const finalRole = await fetchRoleFromProfiles(userId);
      router.push(routeByRole(finalRole));
    } catch (err: any) {
      setMsg(err?.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Careernet</h1>
        <p className="mt-1 text-sm text-zinc-600">
          {mode === "login" ? "Login to continue." : "Create an account (demo)."}
        </p>

        <div className="mt-4 flex gap-2">
          <button
            className={`flex-1 rounded-lg border px-3 py-2 text-sm ${
              mode === "login" ? "bg-black text-white" : "bg-white"
            }`}
            onClick={() => setMode("login")}
            type="button"
          >
            Login
          </button>

          <button
            className={`flex-1 rounded-lg border px-3 py-2 text-sm ${
              mode === "signup" ? "bg-black text-white" : "bg-white"
            }`}
            onClick={() => setMode("signup")}
            type="button"
          >
            Sign up
          </button>
        </div>

        <form className="mt-4 space-y-3" onSubmit={onSubmit}>
          <div>
            <label className="text-sm text-zinc-700">Email</label>
            <input
              className="mt-1 w-full rounded-lg border px-3 py-2"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="text-sm text-zinc-700">Password (min 6 chars)</label>
            <input
              className="mt-1 w-full rounded-lg border px-3 py-2"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </div>

          {mode === "signup" && (
            <div>
              <label className="text-sm text-zinc-700">Role (demo)</label>
              <select
                className="mt-1 w-full rounded-lg border px-3 py-2"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
              >
                <option value="student">Student</option>
                <option value="employer">Employer</option>
                <option value="moderator">Moderator</option>
              </select>

              <p className="mt-1 text-xs text-zinc-500">
                Later we will REMOVE moderator from signup and only you will be moderator.
              </p>
            </div>
          )}

          {msg && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {msg}
            </div>
          )}

          <button
            className="w-full rounded-lg bg-black px-4 py-2 text-white disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
        </form>

        <p className="mt-4 text-xs text-zinc-500">
          Tip: If you still see “Database error saving new user”, fix the DB trigger (handle_new_user).
        </p>
      </div>
    </div>
  );
}