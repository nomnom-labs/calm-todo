import { create } from "zustand";

// Same key as the previous version of the app, so a saved choice carries over
const STORAGE_KEY = "calmtodo_dark_mode";

// The saved choice, or the device setting if none was made
function getInitialDarkMode() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === null
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
    : saved === "true";
}

function applyDarkMode(isDark) {
  document.body.classList.toggle("dark-mode", isDark);
}

export const useThemeStore = create((set) => {
  const isDark = getInitialDarkMode();
  applyDarkMode(isDark);

  return {
    isDark,

    setDarkMode: (isDark) => {
      localStorage.setItem(STORAGE_KEY, String(isDark));
      applyDarkMode(isDark);
      set({ isDark });
    },
  };
});
