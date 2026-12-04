import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DEFAULT_EXIT_DURATION_MS } from "../animations/index.js";
import { defaultToastStore, type ToastStore } from "../core/store.js";
import { useMounted } from "../hooks/use-mounted.js";
import { useResolvedTheme } from "../hooks/use-system-theme.js";
import { useToasts } from "../hooks/use-toasts.js";
import type { ToasterProps, ToastPosition, ToastRecord } from "../types/index.js";
import { isBrowser } from "../utils/dom.js";
import { playToastSound, triggerToastHaptic } from "../utils/feedback.js";
import { cx, pickDefined, tokensToCssVars } from "../utils/merge.js";
import { boolAttr, ToastItem } from "./ToastItem.js";

const ALL_POSITIONS: readonly ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const DEFAULT_HOTKEY: readonly string[] = ["altKey", "KeyT"];

const DEFAULTS = {
  position: "top-right",
  theme: "dark",
  duration: 4000,
  visibleToasts: 4,
  gap: 12,
  offset: 20,
  expand: false,
  glass: "frosted",
  radius: "md",
  size: "default",
  ambientGlow: true,
  animation: "bounce",
  iconAnimation: "default",
  progressPosition: "bottom",
  progressHeight: 3,
  pauseOnHover: true,
  pauseOnFocus: true,
  swipeToDismiss: true,
  showProgress: false,
  closeButton: true,
  closeButtonPosition: "floating",
  showCloseOnHover: true,
  preventDuplicates: false,
  richColors: false,
  hotkey: DEFAULT_HOTKEY,
  sound: true,
  haptic: true,
  dir: "ltr",
  containerAriaLabel: "Notifications",
  exitDuration: DEFAULT_EXIT_DURATION_MS,
  store: defaultToastStore,
} as const;

function matchesHotkey(e: KeyboardEvent, hotkey: readonly string[]): boolean {
  return (
    hotkey.length > 0 &&
    hotkey.every((k) =>
      k === "altKey" || k === "ctrlKey" || k === "metaKey" || k === "shiftKey"
        ? e[k]
        : e.code === k || e.key.toLowerCase() === k.toLowerCase(),
    )
  );
}

function useStableConfig<T extends Record<string, unknown>>(next: T): T {
  const ref = useRef<T>(next);
  const prev = ref.current;
  const keys = Object.keys(next);
  if (keys.length !== Object.keys(prev).length || keys.some((k) => !Object.is(prev[k], next[k]))) {
    ref.current = next;
  }
  return ref.current;
}

export interface InternalToasterProps extends ToasterProps {
  /** Optional isolated store instance (defaults to global defaultToastStore). */
  store?: ToastStore;
}

export function Toaster(rawProps: InternalToasterProps): ReactNode {
  const p = useStableConfig({ ...DEFAULTS, ...pickDefined(rawProps) });
  const mounted = useMounted();
  const resolvedTheme = useResolvedTheme(p.theme);
  const { toasts } = useToasts(p.store);
  const [hoveredPos, setHoveredPos] = useState<ToastPosition | null>(null);
  const [focusedPos, setFocusedPos] = useState<ToastPosition | null>(null);
  const [touchExpandedPos, setTouchExpandedPos] = useState<ToastPosition | null>(null);
  const seenRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    return () => {
      seenRef.current.clear();
    };
  }, []);

  const effectiveExitDuration = p.animation === "none" ? 0 : p.exitDuration;

  useEffect(() => {
    p.store.configure({
      defaultDuration: p.duration,
      visibleToasts: p.visibleToasts,
      exitDuration: effectiveExitDuration,
      preventDuplicates: p.preventDuplicates,
      toastOptions: p.toastOptions,
    });
  }, [
    p.duration,
    effectiveExitDuration,
    p.preventDuplicates,
    p.store,
    p.toastOptions,
    p.visibleToasts,
  ]);

  useEffect(() => {
    if (!isBrowser()) return;
    const onVis = () =>
      document.hidden ? p.store.pauseAll("document-hidden") : p.store.resumeAll("document-hidden");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [p.store]);

  useEffect(() => {
    if (!isBrowser() || p.hotkey.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (!matchesHotkey(e, p.hotkey)) return;
      const first = document.querySelector<HTMLElement>("[data-vt-toast]");
      if (first) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [p.hotkey]);

  useEffect(() => {
    const activeIds = new Set<string>();
    for (const item of toasts) {
      activeIds.add(item.id);
      if (item.status !== "exiting" && !seenRef.current.has(item.id)) {
        seenRef.current.add(item.id);
        p.onToastShow?.(item);
        if (item.sound ?? p.sound) playToastSound(item.variant);
        if (item.haptic ?? p.haptic) triggerToastHaptic(item.variant);
      }
    }
    for (const seenId of seenRef.current) {
      if (!activeIds.has(seenId)) seenRef.current.delete(seenId);
    }
  }, [p.haptic, p.onToastShow, p.sound, toasts]);

  const tokenCssVars = useMemo(() => tokensToCssVars(p.themeTokens), [p.themeTokens]);

  const grouped = useMemo(() => {
    const map = new Map<ToastPosition, ToastRecord[]>();
    for (const item of toasts) {
      const pos = item.position ?? p.position;
      const list = map.get(pos);
      if (list) list.push(item);
      else map.set(pos, [item]);
    }
    return map;
  }, [p.position, toasts]);

  if (!mounted || !isBrowser()) return null;
  const target = p.portalContainer ?? document.body;
  if (!target) return null;

  const activePositions = ALL_POSITIONS.filter((pos) => (grouped.get(pos)?.length ?? 0) > 0);
  if (activePositions.length === 0) return null;

  const resolvedOffset = typeof p.offset === "number" ? `${p.offset}px` : p.offset;

  return createPortal(
    activePositions.map((pos) => {
      const ordered = [...(grouped.get(pos) ?? [])].reverse();
      const isExpanded =
        p.expand ||
        hoveredPos === pos ||
        focusedPos === pos ||
        (touchExpandedPos === pos && ordered.length > 1);

      return (
        <section
          key={pos}
          aria-label={p.containerAriaLabel}
          dir={p.dir}
          className={cx("vt-toaster", p.classNames?.toaster, p.className)}
          data-vt-toaster=""
          data-vt-theme={resolvedTheme}
          data-vt-position={pos}
          data-vt-expanded={boolAttr(isExpanded)}
          style={
            {
              ...tokenCssVars,
              ...p.style,
              "--vt-gap": `${p.gap}px`,
              "--vt-offset": resolvedOffset,
            } as CSSProperties
          }
          onMouseEnter={() => setHoveredPos(pos)}
          onMouseLeave={() => {
            setHoveredPos((prev) => (prev === pos ? null : prev));
            setTouchExpandedPos((prev) => (prev === pos ? null : prev));
          }}
          onFocus={() => setFocusedPos(pos)}
          onBlur={(e) => {
            if (!e.relatedTarget || !e.currentTarget.contains(e.relatedTarget)) {
              setFocusedPos((prev) => (prev === pos ? null : prev));
              setTouchExpandedPos((prev) => (prev === pos ? null : prev));
            }
          }}
          onTouchStart={(e) => {
            if (
              !p.expand &&
              ordered.length > 1 &&
              touchExpandedPos !== pos &&
              !(e.target instanceof Element && e.target.closest("button, a"))
            ) {
              setTouchExpandedPos(pos);
            }
          }}
        >
          <ol className={cx("vt-list", p.classNames?.list)} data-vt-list="">
            {ordered.map((item, idx) => (
              <ToastItem
                key={item.id}
                toast={item}
                index={idx}
                total={ordered.length}
                position={pos}
                expanded={isExpanded}
                store={p.store}
                cfg={p}
              />
            ))}
          </ol>
        </section>
      );
    }),
    target,
  );
}
