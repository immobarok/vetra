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
import { cx, tokensToCssVars } from "../utils/merge.js";
import { ToastItem } from "./ToastItem.js";

const ALL_POSITIONS: readonly ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const DEFAULT_HOTKEY: readonly string[] = ["altKey", "KeyT"];

function matchesHotkey(event: KeyboardEvent, hotkey: readonly string[]): boolean {
  if (hotkey.length === 0) {
    return false;
  }
  return hotkey.every((key) => {
    if (key === "altKey") return event.altKey;
    if (key === "ctrlKey") return event.ctrlKey;
    if (key === "metaKey") return event.metaKey;
    if (key === "shiftKey") return event.shiftKey;
    return event.code === key || event.key.toLowerCase() === key.toLowerCase();
  });
}

export interface InternalToasterProps extends ToasterProps {
  /** Optional isolated store instance (defaults to global defaultToastStore). */
  store?: ToastStore;
}

export function Toaster({
  position = "top-right",
  theme = "dark",
  duration = 4000,
  visibleToasts = 4,
  gap = 12,
  offset = 20,
  expand = true,
  glass = "frosted",
  radius = "lg",
  size = "default",
  ambientGlow = true,
  themeTokens,
  animation = "spring",
  iconAnimation = "default",
  progressPosition = "bottom",
  progressHeight = 3,
  pauseOnHover = true,
  pauseOnFocus = true,
  swipeToDismiss = true,
  swipeDirections,
  showProgress = true,
  closeButton = true,
  closeButtonPosition = "top-right",
  showCloseOnHover = false,
  preventDuplicates = false,
  richColors = false,
  icons,
  classNames,
  hotkey = DEFAULT_HOTKEY,
  sound = false,
  haptic = false,
  onToastShow,
  toastOptions,
  dir = "ltr",
  className,
  toastClassName,
  style,
  containerAriaLabel = "Notifications",
  portalContainer,
  exitDuration = DEFAULT_EXIT_DURATION_MS,
  store = defaultToastStore,
}: InternalToasterProps): ReactNode {
  const mounted = useMounted();
  const resolvedTheme = useResolvedTheme(theme);
  const { toasts } = useToasts(store);
  const [hoveredPosition, setHoveredPosition] = useState<ToastPosition | null>(null);
  const [focusedPosition, setFocusedPosition] = useState<ToastPosition | null>(null);
  const seenToastIdsRef = useRef<Set<string>>(new Set());

  const effectiveExitDuration = animation === "none" ? 0 : exitDuration;

  useEffect(() => {
    store.configure({
      defaultDuration: duration,
      visibleToasts,
      exitDuration: effectiveExitDuration,
      preventDuplicates,
      toastOptions,
    });
  }, [duration, effectiveExitDuration, preventDuplicates, store, toastOptions, visibleToasts]);

  // Pause timers when browser tab is backgrounded and resume on return.
  useEffect(() => {
    if (!isBrowser()) {
      return;
    }
    const handleVisibilityChange = (): void => {
      if (document.hidden) {
        store.pauseAll("document-hidden");
      } else {
        store.resumeAll("document-hidden");
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [store]);

  // Global keyboard hotkey to focus the newest toast in the viewport.
  useEffect(() => {
    if (!isBrowser() || hotkey.length === 0) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (!matchesHotkey(event, hotkey)) {
        return;
      }
      const firstToast = document.querySelector<HTMLElement>("[data-vt-toast]");
      if (firstToast) {
        event.preventDefault();
        firstToast.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [hotkey]);

  // Trigger onToastShow, subtle Web Audio chime, and haptic pulse for newly displayed toasts.
  useEffect(() => {
    const activeIds = new Set<string>();
    for (const item of toasts) {
      activeIds.add(item.id);
      if (item.status !== "exiting" && !seenToastIdsRef.current.has(item.id)) {
        seenToastIdsRef.current.add(item.id);
        onToastShow?.(item);
        if (item.sound ?? sound) {
          playToastSound(item.variant);
        }
        if (item.haptic ?? haptic) {
          triggerToastHaptic(item.variant);
        }
      }
    }
    for (const seenId of seenToastIdsRef.current) {
      if (!activeIds.has(seenId)) {
        seenToastIdsRef.current.delete(seenId);
      }
    }
  }, [haptic, onToastShow, sound, toasts]);

  const tokenCssVars = useMemo(() => tokensToCssVars(themeTokens), [themeTokens]);

  const groupedByPosition = useMemo(() => {
    const groups = new Map<ToastPosition, ToastRecord[]>();
    for (const item of toasts) {
      const targetPos = item.position ?? position;
      const list = groups.get(targetPos);
      if (list) {
        list.push(item);
      } else {
        groups.set(targetPos, [item]);
      }
    }
    return groups;
  }, [position, toasts]);

  if (!mounted || !isBrowser()) {
    return null;
  }

  const targetContainer = portalContainer ?? document.body;
  if (!targetContainer) {
    return null;
  }

  const resolvedOffset = typeof offset === "number" ? `${offset}px` : offset;
  const activePositions = ALL_POSITIONS.filter((pos) => {
    const group = groupedByPosition.get(pos);
    return group && group.length > 0;
  });

  if (activePositions.length === 0) {
    return null;
  }

  const content = (
    <>
      {activePositions.map((pos) => {
        const items = groupedByPosition.get(pos) ?? [];
        const ordered = [...items].reverse();
        const isExpanded = expand || hoveredPosition === pos || focusedPosition === pos;

        const sectionStyle = {
          ...tokenCssVars,
          ...style,
          "--vt-gap": `${gap}px`,
          "--vt-offset": resolvedOffset,
        } as CSSProperties;

        return (
          <section
            key={pos}
            aria-label={containerAriaLabel}
            dir={dir}
            className={cx("vt-toaster", classNames?.toaster, className)}
            data-vt-toaster=""
            data-vt-theme={resolvedTheme}
            data-vt-position={pos}
            data-vt-expanded={isExpanded ? "true" : "false"}
            style={sectionStyle}
            onMouseEnter={() => setHoveredPosition(pos)}
            onMouseLeave={() => setHoveredPosition((prev) => (prev === pos ? null : prev))}
            onFocus={() => setFocusedPosition(pos)}
            onBlur={(event) => {
              if (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget)) {
                setFocusedPosition((prev) => (prev === pos ? null : prev));
              }
            }}
          >
            <ol className={cx("vt-list", classNames?.list)} data-vt-list="">
              {ordered.map((item, idx) => (
                <ToastItem
                  key={item.id}
                  toast={item}
                  index={idx}
                  total={ordered.length}
                  position={pos}
                  expanded={isExpanded}
                  store={store}
                  glassDefault={glass}
                  radiusDefault={radius}
                  sizeDefault={size}
                  ambientGlowDefault={ambientGlow}
                  animationDefault={animation}
                  iconAnimationDefault={iconAnimation}
                  showCloseButton={closeButton}
                  closeButtonPositionDefault={closeButtonPosition}
                  showCloseOnHoverDefault={showCloseOnHover}
                  showProgressDefault={showProgress}
                  progressPositionDefault={progressPosition}
                  progressHeightDefault={progressHeight}
                  pauseOnHoverDefault={pauseOnHover}
                  pauseOnFocusDefault={pauseOnFocus}
                  swipeToDismissDefault={swipeToDismiss}
                  swipeDirectionsDefault={swipeDirections}
                  richColors={richColors}
                  icons={icons}
                  classNames={classNames}
                  toastClassName={toastClassName}
                />
              ))}
            </ol>
          </section>
        );
      })}
    </>
  );

  return createPortal(content, targetContainer);
}
