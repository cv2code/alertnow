import { create } from 'zustand';

interface PushTokenStore {
  deviceToken: string;
  setDeviceToken: (token: string) => void;
}

export const usePushTokenStore = create<PushTokenStore>((set) => ({
  deviceToken: '',
  setDeviceToken: (token) => set({ deviceToken: token }),
}));