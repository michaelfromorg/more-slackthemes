"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "theme-mode";

/**
 * Runs inline in <head>, before first paint, so the saved (or system) mode is
 * applied without a flash and survives reloads. The <html> class it sets is
 * the single source of truth; the provider only reads and updates it.
 */
export const themeInitScript = `try{var t=localStorage.getItem(${JSON.stringify(
  STORAGE_KEY
)});if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.classList.add(t)}catch(e){}`;

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(theme);
  listeners.forEach((listener) => listener());
}

type ThemeProviderState = {
  // undefined during prerender, before the client knows the mode.
  theme: Theme | undefined;
  setTheme: (theme: Theme) => void;
};

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(
  undefined
);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, readTheme, () => undefined);

  useEffect(() => {
    // Follow the OS setting until the user picks a mode explicitly.
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const followSystem = () => {
      if (!localStorage.getItem(STORAGE_KEY)) {
        applyTheme(mediaQuery.matches ? "dark" : "light");
      }
    };
    mediaQuery.addEventListener("change", followSystem);
    return () => mediaQuery.removeEventListener("change", followSystem);
  }, []);

  const setTheme = (next: Theme) => {
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      console.error("Failed to save theme preference:", e);
    }
  };

  return (
    <ThemeProviderContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};
