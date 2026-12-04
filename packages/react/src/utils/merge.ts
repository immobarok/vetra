import type { CSSProperties } from "react";
import type {
  ToastClassNames,
  ToastIconAnimation,
  ToastIconAnimationMode,
  VetraThemeTokens,
} from "../types/index.js";

const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const ALLOWED_TOKENS = new Set([
  "fontFamily",
  "width",
  "radius",
  "blur",
  "saturate",
  "bg",
  "bgSolid",
  "border",
  "text",
  "textMuted",
  "shadow",
  "success",
  "error",
  "warning",
  "info",
  "loading",
  "default",
  "zIndex",
]);

const PX_KEYS = new Set(["width", "radius", "blur"]);

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function isFiniteDuration(duration: number): boolean {
  return Number.isFinite(duration) && duration > 0;
}

export function pickDefined<T extends object>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && !UNSAFE_KEYS.has(k)) {
      out[k] = v;
    }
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
      merged = {};
    }
    for (const key of Object.keys(map) as Array<keyof ToastClassNames>) {
      if (UNSAFE_KEYS.has(key)) continue;
      const value = map[key];
      if (value) {
        merged[key] = cx(merged[key], value);
      }
    }
  }
  return merged;
}

export function resolveIconAnimationMode(
  value: ToastIconAnimation | undefined,
): ToastIconAnimationMode {
  return value === false || value === "none" ? "none" : value === "subtle" ? "subtle" : "default";
}

export function tokensToCssVars(tokens?: VetraThemeTokens): CSSProperties {
  if (!tokens) return {};
  const vars: Record<string, string | number> = {};
  for (const [key, val] of Object.entries(tokens)) {
    if (val !== undefined && ALLOWED_TOKENS.has(key)) {
      const cssKey =
        key === "zIndex" ? "z-index-root" : key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
      vars[`--vt-${cssKey}`] = PX_KEYS.has(key) && typeof val === "number" ? `${val}px` : val;
    }
  }
  return vars as CSSProperties;
}
