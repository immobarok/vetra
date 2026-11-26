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

const TOKEN_MAP: ReadonlyArray<readonly [keyof VetraThemeTokens, string, 1?]> = [
  ["fontFamily", "font-family"],
  ["width", "width", 1],
  ["radius", "radius", 1],
  ["blur", "blur", 1],
  ["saturate", "saturate"],
  ["bg", "bg"],
  ["bgSolid", "bg-solid"],
  ["border", "border"],
  ["text", "text"],
  ["textMuted", "text-muted"],
  ["shadow", "shadow"],
  ["success", "success"],
  ["error", "error"],
  ["warning", "warning"],
  ["info", "info"],
  ["loading", "loading"],
  ["default", "default"],
  ["zIndex", "z-index-root"],
];

export function tokensToCssVars(tokens?: VetraThemeTokens): CSSProperties {
  if (!tokens) return {};
  const vars: Record<string, string | number> = {};
  for (const [key, cssKey, px] of TOKEN_MAP) {
    const val = tokens[key];
    if (val !== undefined) {
      vars[`--vt-${cssKey}`] = px && typeof val === "number" ? `${val}px` : val;
    }
  }
  return vars as CSSProperties;
}
