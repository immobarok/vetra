import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  memo,
  type ReactNode,
} from "react";
import type { ToastStore } from "../core/store.js";
import { useSwipe } from "../hooks/use-swipe.js";
import type {
  SwipeDirection,
  ToastAction,
  ToastAnimationPreset,
  ToastClassNames,
  ToastCloseButtonPosition,
  ToastGlassPreset,
  ToastIconAnimation,
  ToastIcons,
  ToastPosition,
  ToastProgressPosition,
  ToastRadiusPreset,
  ToastRecord,
  ToastSize,
} from "../types/index.js";
import { cx, isFiniteDuration, mergeClassNames, resolveIconAnimationMode } from "../utils/merge.js";
import { ToastIcon } from "./ToastIcon.js";

export interface ToastItemDefaults {
  glass: ToastGlassPreset;
  radius: ToastRadiusPreset;
  size: ToastSize;
  ambientGlow: boolean;
  animation: ToastAnimationPreset;
  iconAnimation: ToastIconAnimation;
  closeButton: boolean;
  closeButtonPosition: ToastCloseButtonPosition;
  showCloseOnHover: boolean;
  showProgress: boolean;
  progressPosition: ToastProgressPosition;
  progressHeight: number;
  pauseOnHover: boolean;
  pauseOnFocus: boolean;
  swipeToDismiss: boolean;
  swipeDirections?: readonly SwipeDirection[];
  richColors: boolean;
  icons?: ToastIcons;
  classNames?: ToastClassNames;
  toastClassName?: string;
}

export interface ToastItemProps {
  toast: ToastRecord;
  index: number;
  total: number;
  position: ToastPosition;
  expanded: boolean;
  store: ToastStore;
  cfg: ToastItemDefaults;
}

export const boolAttr = (v: boolean): "true" | "false" => (v ? "true" : "false");

function renderBtn(act: ToastAction | undefined, base: string, custom?: string): ReactNode {
  return act ? (
    <button
      type="button"
      className={cx(base, custom)}
      aria-label={act.ariaLabel}
      onClick={(e) => act.onClick(e)}
    >
      {act.label}
    </button>
  ) : null;
}

export const ToastItem = /* @__PURE__ */ memo(function ToastItem({
  toast,
  index,
  total,
  position,
  expanded,
  store,
  cfg,
}: ToastItemProps): ReactNode {
  const canHoverPause = cfg.pauseOnHover && toast.pauseOnHover;
  const canFocusPause = cfg.pauseOnFocus && toast.pauseOnFocus;
  const closePos = toast.closeButtonPosition ?? cfg.closeButtonPosition;
  const cls = mergeClassNames(cfg.classNames, toast.classNames);

  const effectiveIcon =
    toast.icon !== undefined
      ? toast.icon
      : cfg.icons && toast.variant !== "default" && toast.variant !== "custom"
        ? cfg.icons[toast.variant]
        : undefined;

  const dismiss = () => store.dismiss(toast.id, "user");

  const [[isSwiping, offsetX, offsetY, opacity], swipeHandlers] = useSwipe(
    cfg.swipeToDismiss && toast.swipeToDismiss && toast.dismissible,
    position,
    toast.swipeDirections ?? cfg.swipeDirections,
    () => store.pause(toast.id, "swipe"),
    () => store.resume(toast.id, "swipe"),
    dismiss,
  );

  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (canFocusPause && (!e.relatedTarget || !e.currentTarget.contains(e.relatedTarget))) {
      store.resume(toast.id, "focus");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && toast.dismissible) {
      e.stopPropagation();
      dismiss();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const list = e.currentTarget.closest("[data-vt-list]");
      if (!list) return;
      const cards = Array.from(list.querySelectorAll<HTMLElement>("[data-vt-toast]"));
      const currentIdx = cards.indexOf(e.currentTarget);
      if (currentIdx === -1 || cards.length < 2) return;
      const nextIdx = (currentIdx + (e.key === "ArrowDown" ? 1 : -1) + cards.length) % cards.length;
      e.preventDefault();
      cards[nextIdx]?.focus();
    }
  };

  const closeEl =
    (toast.closeButton ?? cfg.closeButton) && toast.dismissible ? (
      <button
        type="button"
        className={cx(
          "vt-close",
          closePos === "floating" && "vt-close-floating",
          closePos === "top-left" && "vt-close-left",
          (toast.showCloseOnHover ?? cfg.showCloseOnHover) && "vt-close-hover-only",
          cls?.closeButton,
        )}
        aria-label="Dismiss notification"
        data-vt-close=""
        data-vt-close-position={closePos}
        onClick={dismiss}
      >
        {cfg.icons?.close !== undefined ? (
          cfg.icons.close
        ) : (
          <svg viewBox="0 0 16 16" fill="none" className="vt-close-svg" aria-hidden="true">
            <path
              d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
    ) : null;

  return (
    <li
      className={cx("vt-toast-slot", expanded && "vt-toast-slot-expanded")}
      data-vt-slot=""
      data-vt-index={index}
      data-vt-front={boolAttr(index === 0)}
      data-vt-status={toast.status}
      style={
        {
          ...toast.style,
          "--vt-index": String(index),
          "--vt-z-index": String(Math.max(1, total - index)),
          "--vt-swipe-x": `${offsetX}px`,
          "--vt-swipe-y": `${offsetY}px`,
          "--vt-swipe-opacity": String(opacity),
        } as CSSProperties
      }
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Toast live region supports keyboard Escape, focus/hover pause, and swipe dismissal. */}
      {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: WAI-ARIA status and alert roles support aria-label. */}
      <div
        className={cx(
          "vt-toast",
          cfg.richColors && "vt-toast-rich",
          isSwiping && "vt-toast-swiping",
          closePos === "floating" && "vt-toast-floating-close",
          cfg.toastClassName,
          cls?.toast,
          toast.className,
        )}
        role={toast.role}
        aria-live={toast.role === "alert" ? "assertive" : "polite"}
        aria-atomic="true"
        aria-label={toast.ariaLabel}
        tabIndex={0}
        data-vt-toast=""
        data-vt-id={toast.id}
        data-vt-variant={toast.variant}
        data-vt-status={toast.status}
        data-vt-paused={boolAttr(toast.paused)}
        data-vt-swiping={boolAttr(isSwiping)}
        data-vt-position={position}
        data-vt-glass={toast.glass ?? cfg.glass}
        data-vt-radius={toast.radius ?? cfg.radius}
        data-vt-size={toast.size ?? cfg.size}
        data-vt-glow={boolAttr(toast.ambientGlow ?? cfg.ambientGlow)}
        data-vt-animation={toast.animation ?? cfg.animation}
        onMouseEnter={() => canHoverPause && store.pause(toast.id, "hover")}
        onMouseLeave={() => canHoverPause && store.resume(toast.id, "hover")}
        onFocus={() => canFocusPause && store.pause(toast.id, "focus")}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        {...swipeHandlers}
      >
        {closePos === "floating" && closeEl}

        {toast.variant === "custom" && typeof toast.customRender === "function" ? (
          <div className="vt-custom-content">
            {toast.customRender({
              id: toast.id,
              toast,
              dismiss,
              pause: () => store.pause(toast.id, "manual"),
              resume: () => store.resume(toast.id, "manual"),
            })}
          </div>
        ) : (
          <div className={cx("vt-body", cls?.body)}>
            {closePos === "top-left" && closeEl}
            <ToastIcon
              variant={toast.variant}
              icon={effectiveIcon}
              animationMode={resolveIconAnimationMode(toast.iconAnimation ?? cfg.iconAnimation)}
              className={cls?.icon}
            />
            <div className={cx("vt-content", cls?.content)}>
              <div className="vt-header">
                {toast.title != null && (
                  <div className={cx("vt-title", cls?.title)} data-vt-title="">
                    {toast.title}
                  </div>
                )}
                {toast.count > 1 && (
                  <span
                    className={cx("vt-count-badge", cls?.countBadge)}
                    title={`${toast.count} occurrences`}
                    data-vt-count={toast.count}
                  >
                    ×{toast.count}
                  </span>
                )}
              </div>
              {toast.description != null && (
                <div className={cx("vt-description", cls?.description)} data-vt-description="">
                  {toast.description}
                </div>
              )}
              {(toast.action || toast.cancel) && (
                <div className={cx("vt-actions", cls?.actions)} data-vt-actions="">
                  {renderBtn(toast.action, "vt-btn vt-btn-primary", cls?.actionButton)}
                  {renderBtn(toast.cancel, "vt-btn vt-btn-secondary", cls?.cancelButton)}
                </div>
              )}
            </div>
            {closePos === "top-right" && closeEl}
          </div>
        )}

        {cfg.showProgress &&
          toast.showProgress &&
          toast.status !== "exiting" &&
          isFiniteDuration(toast.duration) && (
            <div
              className={cx("vt-progress-track", cls?.progress)}
              style={{ height: `${Math.max(1, toast.progressHeight ?? cfg.progressHeight)}px` }}
              aria-hidden="true"
              data-vt-progress=""
              data-vt-progress-position={toast.progressPosition ?? cfg.progressPosition}
            >
              <div
                key={`${toast.id}-${toast.timerRevision}-${toast.duration}-${toast.variant}`}
                className={cx("vt-progress-bar", cls?.progressBar)}
                data-vt-variant={toast.variant}
                style={{
                  animationDuration: `${toast.duration}ms`,
                  animationPlayState: toast.paused ? "paused" : "running",
                }}
              />
            </div>
          )}
      </div>
    </li>
  );
});
