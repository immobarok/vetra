import { type CSSProperties, type ReactNode, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { DEFAULT_EXIT_DURATION_MS } from "../animations/index.js";
import { defaultToastStore, type ToastStore } from "../core/store.js";
import { useMounted } from "../hooks/use-mounted.js";
import { useResolvedTheme } from "../hooks/use-system-theme.js";
import { useToasts } from "../hooks/use-toasts.js";
import type { ToasterProps, ToastPosition, ToastRecord } from "../types/index.js";
import { isBrowser } from "../utils/dom.js";
import { cx } from "../utils/merge.js";
import { ToastItem } from "./ToastItem.js";

const ALL_POSITIONS: readonly ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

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
  pauseOnHover = true,
  pauseOnFocus = true,
  swipeToDismiss = true,
  showProgress = true,
  closeButton = true,
  preventDuplicates = false,
  richColors = false,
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

  useEffect(() => {
    store.configure({
      defaultDuration: duration,
      visibleToasts,
      exitDuration,
      preventDuplicates,
    });
  }, [duration, exitDuration, preventDuplicates, store, visibleToasts]);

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
        // Newest toast is rendered at index 0 (closest to anchor edge).
        const ordered = [...items].reverse();
        const isExpanded = expand || hoveredPosition === pos || focusedPosition === pos;

        const sectionStyle = {
          ...style,
          "--vt-gap": `${gap}px`,
          "--vt-offset": resolvedOffset,
        } as CSSProperties;

        return (
          <section
            key={pos}
            aria-label={containerAriaLabel}
            dir={dir}
            className={cx("vt-toaster", className)}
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
            <ol className="vt-list" data-vt-list="">
              {ordered.map((item, idx) => (
                <ToastItem
                  key={item.id}
                  toast={item}
                  index={idx}
                  total={ordered.length}
                  position={pos}
                  expanded={isExpanded}
                  store={store}
                  showCloseButton={closeButton}
                  showProgressDefault={showProgress}
                  pauseOnHoverDefault={pauseOnHover}
                  pauseOnFocusDefault={pauseOnFocus}
                  swipeToDismissDefault={swipeToDismiss}
                  richColors={richColors}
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
