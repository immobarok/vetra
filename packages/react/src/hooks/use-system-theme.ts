import { useEffect, useState } from "react";
import type { ResolvedTheme, ToastTheme } from "../types/index.js";
import { getSystemColorScheme, isBrowser } from "../utils/dom.js";

export function useResolvedTheme(theme: ToastTheme): ResolvedTheme {
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    theme === "system" ? getSystemColorScheme() : theme,
  );

  useEffect(() => {
    if (theme !== "system" || !isBrowser() || typeof window.matchMedia !== "function") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = (): void => {
      setSystemTheme(mediaQuery.matches ? "dark" : "light");
    };

    sync();

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", sync);
      return () => {
        mediaQuery.removeEventListener("change", sync);
      };
    }

    // Legacy Safari fallback.
    mediaQuery.addListener(sync);
    return () => {
      mediaQuery.removeListener(sync);
    };
  }, [theme]);

  if (theme === "system") {
    return systemTheme;
  }
  return theme;
}
