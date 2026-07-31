"use client";

import { create } from "zustand";

/**
 * Client-side admin session state.
 *
 * This deliberately holds no credentials. The real session is an httpOnly
 * cookie the browser can't read; the flag here only decides which screen to
 * render, and every admin API call is authorised server-side regardless.
 */
interface AdminAuthStore {
  isAuthenticated: boolean;
  checking: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
}

export const useAdminAuth = create<AdminAuthStore>()((set) => ({
  isAuthenticated: false,
  checking: true,

  login: async (username, password) => {
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const ok = res.ok;
    set({ isAuthenticated: ok, checking: false });
    return ok;
  },

  logout: async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } finally {
      set({ isAuthenticated: false, checking: false });
    }
  },

  checkSession: async () => {
    try {
      const res = await fetch("/api/admin/auth", { cache: "no-store" });
      const data = await res.json();
      set({ isAuthenticated: Boolean(data?.authenticated), checking: false });
    } catch {
      set({ isAuthenticated: false, checking: false });
    }
  },
}));
