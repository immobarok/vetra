export function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

export function getDarkMediaQuery(): MediaQueryList | null {
  return isBrowser() && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;
}

export function getSystemColorScheme(): "dark" | "light" {
  const mq = getDarkMediaQuery();
  return !mq || mq.matches ? "dark" : "light";
}
