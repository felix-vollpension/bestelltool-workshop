import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "../types";

interface AuthStore {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      login: (token, user) => {
        set({ token, user });
      },

      logout: () => {
        set({ token: null, user: null });
      },

      isAuthenticated: () => {
        const token = get().token;
        if (!token) return false;
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          if (payload.exp && payload.exp * 1000 < Date.now()) {
            get().logout();
            return false;
          }
          return true;
        } catch {
          return false;
        }
      },
    }),
    {
      name: "auth-storage",
    }
  )
);
