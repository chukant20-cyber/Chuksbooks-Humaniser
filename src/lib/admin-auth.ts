"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ADMIN_CREDENTIALS } from "@/lib/admin-credentials";

// Re-export for client-side components that want to verify locally too
export { ADMIN_CREDENTIALS };

interface AdminAuthStore {
  isAuthenticated: boolean;
  loginTime: string | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
}

export const useAdminAuth = create<AdminAuthStore>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      loginTime: null,
      login: (username, password) => {
        if (
          username === ADMIN_CREDENTIALS.username &&
          password === ADMIN_CREDENTIALS.password
        ) {
          set({ isAuthenticated: true, loginTime: new Date().toISOString() });
          return true;
        }
        return false;
      },
      logout: () =>
        set({ isAuthenticated: false, loginTime: null }),
    }),
    { name: "fba-admin-auth" }
  )
);
