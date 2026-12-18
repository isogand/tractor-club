"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { authClient } from "@/src/lib/auth-client";

/** What the header and other client widgets need to know about the signed-in person. */
export interface AuthUser {
  id: string;
  firstName: string | null;
  lastName: string | null;
  /** empty = signed in but the profile step is not done yet */
  profileCompletedAt: string | null;
  email: string | null;
  /** unread notifications, for the bell badge */
  unread: number;
}

interface AuthState {
  user: AuthUser | null;
}

const AuthContext = createContext<AuthState>({ user: null });

/**
 * The layout reads the session on the server and passes it down, so the very first paint already
 * shows the right header (no spinner, no "Login" flashing before the name). Once the browser has
 * its own copy of the session (after login, logout, another tab) that copy takes over.
 */
export function AuthProvider({
  initialUser,
  children,
}: {
  initialUser: AuthUser | null;
  children: ReactNode;
}) {
  const live = authClient.useSession();

  const user = useMemo<AuthUser | null>(() => {
    if (live.isPending) return initialUser;
    const u = live.data?.user;
    if (!u) return null;
    return {
      id: u.id,
      firstName: u.firstName ?? null,
      lastName: u.lastName ?? null,
      profileCompletedAt: u.profileCompletedAt ?? null,
      email: u.email?.endsWith("@phone.tractor-club.local") ? null : (u.email ?? null),
      unread: initialUser?.id === u.id ? initialUser.unread : 0,
    };
  }, [live.isPending, live.data, initialUser]);

  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
}

export const useAuthUser = () => useContext(AuthContext).user;
