"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { needsApproval } from "@/lib/auth-routes";
import { rowToAppUser, type ProfileRow } from "@/lib/supabase/mappers";
import type { AccountStatus, AppUser, Role } from "@/types/auth";

interface SignupInput {
  name: string;
  email: string;
  password: string;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  currentUser: AppUser | null;
  role: Role | null;
  status: AccountStatus | null;
  isAuthenticated: boolean;
  /** Student-only: signed in, but an adviser hasn't cleared the account yet. */
  awaitingApproval: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (input: SignupInput) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProfile = useCallback(
    async (userId: string) => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (error || !data) {
        setCurrentUser(null);
        return;
      }
      setCurrentUser(rowToAppUser(data as ProfileRow));
    },
    [supabase],
  );

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      if (data.session?.user) {
        await loadProfile(data.session.user.id);
      }
      if (active) setIsLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        loadProfile(session.user.id).finally(() => {
          if (active) setIsLoading(false);
        });
      } else {
        setCurrentUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [supabase, loadProfile]);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    },
    [supabase],
  );

  const signup = useCallback(
    async ({ name, email, password }: SignupInput): Promise<AuthResult> => {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { name: name.trim() } },
      });
      if (error) return { ok: false, error: error.message };
      if (!data.session) {
        return { ok: true, needsEmailConfirmation: true };
      }
      return { ok: true };
    },
    [supabase],
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
  }, [supabase]);

  const refreshProfile = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      await loadProfile(data.session.user.id);
    }
  }, [supabase, loadProfile]);

  const value = useMemo(
    () => ({
      currentUser,
      role: currentUser?.role ?? null,
      status: currentUser?.status ?? null,
      isAuthenticated: currentUser !== null,
      awaitingApproval: needsApproval(currentUser),
      isLoading,
      login,
      signup,
      logout,
      refreshProfile,
    }),
    [currentUser, isLoading, login, signup, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
