import type { CSSProperties } from "react";
import type {
  ToastClassNames,
  ToastIconAnimation,
  ToastIconAnimationMode,
  VetraThemeTokens,
} from "../types/index.js";

export function cx(...values: Array<string | false | null | undefined>): string {
  let result = "";
  for (const value of values) {
    if (value) {
      result = result ? `${result} ${value}` : value;
    }
  }
  return result;
}

export function isFiniteDuration(duration: number): boolean {
  return Number.isFinite(duration) && duration > 0;
}

export function mergeClassNames(
  ...maps: Array<ToastClassNames | undefined>
): ToastClassNames | undefined {
  let merged: ToastClassNames | undefined;
  for (const map of maps) {
    if (!map) {
      continue;
    }
    if (!merged) {
      merged = { ...map };
      continue;
    }
    for (const key of Object.keys(map) as Array<keyof ToastClassNames>) {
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
  if (value === false || value === "none") {
    return "none";
  }
  if (value === "subtle") {
    return "subtle";
  }
  return "default";
}

function toPx(value: string | number | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  return typeof value === "number" ? `${value}px` : value;
}

export function tokensToCssVars(tokens?: VetraThemeTokens): CSSProperties {
  if (!tokens) {
    return {};
  }
  const vars: Record<string, string | number> = {};
  const setVar = (name: string, val: string | number | undefined): void => {
    if (val !== undefined) {
      vars[name] = val;
    }
  };

  setVar("--vt-font-family", tokens.fontFamily);
  setVar("--vt-width", toPx(tokens.width));
  setVar("--vt-radius", toPx(tokens.radius));
  setVar("--vt-blur", toPx(tokens.blur));
  setVar("--vt-saturate", tokens.saturate);
  setVar("--vt-bg", tokens.bg);
  setVar("--vt-bg-solid", tokens.bgSolid);
  setVar("--vt-border", tokens.border);
  setVar("--vt-text", tokens.text);
  setVar("--vt-text-muted", tokens.textMuted);
  setVar("--vt-shadow", tokens.shadow);
  setVar("--vt-success", tokens.success);
  setVar("--vt-error", tokens.error);
  setVar("--vt-warning", tokens.warning);
  setVar("--vt-info", tokens.info);
  setVar("--vt-loading", tokens.loading);
  setVar("--vt-default", tokens.default);
  setVar("--vt-z-index-root", tokens.zIndex);

  return vars as CSSProperties;
}
