import { User } from "@/helpers/types";
import { secureStorage } from "@/lib/secureStorage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  setCredentials: (user: User, token: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

// Wrap SecureStore so Zustand persist can use it
const secureStorageAdapter = {
  getItem: async (name: string) => {
    const value = await secureStorage.getItem(name);
    return value ? JSON.parse(value) : null;
  },
  setItem: async (name: string, value: any) => {
    await secureStorage.setItem(name, JSON.stringify(value));
  },
  removeItem: async (name: string) => {
    await secureStorage.removeItem(name);
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoggedIn: false,

      // Save user + token
      setCredentials: async (user, token) => {
        set({ user, token, isLoggedIn: true });
      },

      // Clear everything
      logout: async () => {
        await secureStorage.removeItem("auth-storage");
        set({ user: null, token: null, isLoggedIn: false });
      },

      // Restore data manually (optional)
      restoreSession: async () => {
        const stored = await secureStorage.getItem("auth-storage");
        if (stored) {
          const parsed = JSON.parse(stored);
          set(parsed.state);
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => secureStorageAdapter),
    }
  )
);
