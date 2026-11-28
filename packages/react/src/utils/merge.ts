import type { CSSProperties } from "react";
import type {
  ToastClassNames,
  ToastIconAnimation,
  ToastIconAnimationMode,
  VetraThemeTokens,
} from "../types/index.js";

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function isFiniteDuration(duration: number): boolean {
  return Number.isFinite(duration) && duration > 0;
}

export function pickDefined<T extends object>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out as Partial<T>;
}

export function mergeClassNames(
  ...maps: Array<ToastClassNames | undefined>
): ToastClassNames | undefined {
  let merged: ToastClassNames | undefined;
  for (const map of maps) {
    if (!map) continue;
    if (!merged) {
      merged = { ...map };
      continue;
    }
    for (const key of Object.keys(map) as Array<keyof ToastClassNames>) {
      const value = map[key];
      if (value) merged[key] = cx(merged[key], value);
    }
  }
  return merged;
}

export function resolveIconAnimationMode(
  value: ToastIconAnimation | undefined,
): ToastIconAnimationMode {
  return value === false || value === "none" ? "none" : value === "subtle" ? "subtle" : "default";
}

const PX_KEYS = new Set(["width", "radius", "blur"]);

export function tokensToCssVars(tokens?: VetraThemeTokens): CSSProperties {
  if (!tokens) return {};
  const vars: Record<string, string | number> = {};
  for (const [key, val] of Object.entries(tokens)) {
    if (val !== undefined) {
      const cssKey =
        key === "zIndex" ? "z-index-root" : key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
      vars[`--vt-${cssKey}`] = PX_KEYS.has(key) && typeof val === "number" ? `${val}px` : val;
    }
  }
  return vars as CSSProperties;
}
