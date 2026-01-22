// ZUSTAND STORE
// src/store/settingStore.ts
import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface SettingState {
  loginModal: boolean;
  isOtpVerified: boolean;
  toggleLoginModal: () => void;
  closeLoginModal: () => void;
  toggleOtpVerified: () => void;
}

export const useSettingStore = create<SettingState>()(
  devtools(
    (set, get) => ({
      loginModal: false,
      isOtpVerified: false,
      toggleOtpVerified: () => set({ isOtpVerified: !get().isOtpVerified }),
      //   closeOtpVerified: () => set({ isOtpVerified: false }),
      toggleLoginModal: () => set({ loginModal: !get().loginModal }),
      closeLoginModal: () => set({ loginModal: false, isOtpVerified: false }),
    }),
    {
      name: "setting-storage",
    }
  )
);
