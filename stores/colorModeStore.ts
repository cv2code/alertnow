import * as SecureStore from "expo-secure-store";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type Mode = {
  name: string;
  background: string;
  card: string;
  textPrimary: string;
  textSecondary: string;
  neutral: string;
  foreground: string;
};

type ModeStore = {
  mode: Mode;
  setMode: (modeName: string) => void;
};

const modes: Record<string, Mode> = {
  light: {
    name: "light",
    background: "#FFFFFF",
    card: "#FFF9F9",
    textPrimary: "#1E1E1E",
    textSecondary: "#666666",
    neutral: "#E5E7EB",
    foreground: "#141414",
  },
  dark: {
    name: "dark",
    background: "#141414",
    card: "#1E1E1E",
    textPrimary: "#FFFFFF",
    textSecondary: "#BDBDBD",
    neutral: "#2d2d2d",
    foreground: "#FFFFFF",
  },
};

const secureStorage = {
  getItem: async (key: string) => {
    return await SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: string) => {
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string) => {
    await SecureStore.deleteItemAsync(key);
  },
};

// ✅ Zustand store with secure persistence
export const useColorModeStore = create<ModeStore>()(
  persist(
    (set) => ({
      mode: modes.dark, // default theme
      setMode: (modeName) =>
        set({ mode: modes[modeName as keyof typeof modes] || modes.light }),
    }),
    {
      name: "app-color-mode", // secure key
      storage: createJSONStorage(() => secureStorage),
    }
  )
);
