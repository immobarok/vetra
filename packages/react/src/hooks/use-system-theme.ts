import { useEffect, useState } from "react";
import type { ResolvedTheme, ToastTheme } from "../types/index.js";
import { getDarkMediaQuery, getSystemColorScheme } from "../utils/dom.js";

export function useResolvedTheme(theme: ToastTheme): ResolvedTheme {
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(() =>
    theme === "system" ? getSystemColorScheme() : theme,
  );

  useEffect(() => {
    const mq = theme === "system" ? getDarkMediaQuery() : null;
    if (!mq) return;
    const sync = () => setSystemTheme(mq.matches ? "dark" : "light");
    sync();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", sync);
      return () => mq.removeEventListener("change", sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, [theme]);

  return theme === "system" ? systemTheme : theme;
}
