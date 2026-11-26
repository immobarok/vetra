import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useCallback,
} from "react";
import type { ToastStore } from "../core/store.js";
import { useSwipe } from "../hooks/use-swipe.js";
import type {
  SwipeDirection,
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
import { cx, mergeClassNames, resolveIconAnimationMode } from "../utils/merge.js";
import { ToastIcon } from "./ToastIcon.js";
import { ToastProgress } from "./ToastProgress.js";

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

export const ToastItem = memo(function ToastItem({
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
  const shouldShowProgress = cfg.showProgress && toast.showProgress && toast.status !== "exiting";
  const shouldShowClose = (toast.closeButton ?? cfg.closeButton) && toast.dismissible;
  const closePos = toast.closeButtonPosition ?? cfg.closeButtonPosition;
  const cls = mergeClassNames(cfg.classNames, toast.classNames);

  const effectiveIcon =
    toast.icon !== undefined
      ? toast.icon
      : cfg.icons && toast.variant !== "default" && toast.variant !== "custom"
        ? cfg.icons[toast.variant]
        : undefined;

  const handleDismiss = useCallback(() => {
    store.dismiss(toast.id, "user");
  }, [store, toast.id]);

  const { swipeState, handlers: swipeHandlers } = useSwipe({
    enabled: cfg.swipeToDismiss && toast.swipeToDismiss && toast.dismissible,
    position,
    directions: toast.swipeDirections ?? cfg.swipeDirections,
    onSwipeStart: useCallback(() => store.pause(toast.id, "swipe"), [store, toast.id]),
    onSwipeCancel: useCallback(() => store.resume(toast.id, "swipe"), [store, toast.id]),
    onDismiss: handleDismiss,
  });

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (
      canFocusPause &&
      (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget))
    ) {
      store.resume(toast.id, "focus");
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && toast.dismissible) {
      event.stopPropagation();
      handleDismiss();
    }
  };

  const stackStyle = {
    ...toast.style,
    "--vt-index": String(index),
    "--vt-z-index": String(Math.max(1, total - index)),
    "--vt-swipe-x": `${swipeState.offsetX}px`,
    "--vt-swipe-y": `${swipeState.offsetY}px`,
    "--vt-swipe-opacity": String(swipeState.opacity),
  } as CSSProperties;

  const closeButtonEl = shouldShowClose ? (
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
      onClick={handleDismiss}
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
      data-vt-front={index === 0 ? "true" : "false"}
      data-vt-status={toast.status}
      style={stackStyle}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Toast live region supports keyboard Escape, focus/hover pause, and swipe dismissal. */}
      {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: WAI-ARIA status and alert roles support aria-label. */}
      <div
        className={cx(
          "vt-toast",
          cfg.richColors && "vt-toast-rich",
          swipeState.isSwiping && "vt-toast-swiping",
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
        data-vt-paused={toast.paused ? "true" : "false"}
        data-vt-swiping={swipeState.isSwiping ? "true" : "false"}
        data-vt-position={position}
        data-vt-glass={toast.glass ?? cfg.glass}
        data-vt-radius={toast.radius ?? cfg.radius}
        data-vt-size={toast.size ?? cfg.size}
        data-vt-glow={(toast.ambientGlow ?? cfg.ambientGlow) ? "true" : "false"}
        data-vt-animation={toast.animation ?? cfg.animation}
        onMouseEnter={() => canHoverPause && store.pause(toast.id, "hover")}
        onMouseLeave={() => canHoverPause && store.resume(toast.id, "hover")}
        onFocus={() => canFocusPause && store.pause(toast.id, "focus")}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        {...swipeHandlers}
      >
        {closePos === "floating" && closeButtonEl}

        {toast.variant === "custom" && typeof toast.customRender === "function" ? (
          <div className="vt-custom-content">
            {toast.customRender({
              id: toast.id,
              toast,
              dismiss: handleDismiss,
              pause: () => store.pause(toast.id, "manual"),
              resume: () => store.resume(toast.id, "manual"),
            })}
          </div>
        ) : (
          <div className={cx("vt-body", cls?.body)}>
            {closePos === "top-left" && closeButtonEl}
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
                  {toast.action && (
                    <button
                      type="button"
                      className={cx("vt-btn vt-btn-primary", cls?.actionButton)}
                      aria-label={toast.action.ariaLabel}
                      onClick={(e) => toast.action?.onClick(e)}
                    >
                      {toast.action.label}
                    </button>
                  )}
                  {toast.cancel && (
                    <button
                      type="button"
                      className={cx("vt-btn vt-btn-secondary", cls?.cancelButton)}
                      aria-label={toast.cancel.ariaLabel}
                      onClick={(e) => toast.cancel?.onClick(e)}
                    >
                      {toast.cancel.label}
                    </button>
                  )}
                </div>
              )}
            </div>
            {closePos === "top-right" && closeButtonEl}
          </div>
        )}

        {shouldShowProgress && (
          <ToastProgress
            duration={toast.duration}
            paused={toast.paused}
            variant={toast.variant}
            position={toast.progressPosition ?? cfg.progressPosition}
            height={toast.progressHeight ?? cfg.progressHeight}
            trackClassName={cls?.progress}
            barClassName={cls?.progressBar}
            resetKey={`${toast.id}-${toast.duration}-${toast.count}-${toast.variant}`}
          />
        )}
      </div>
    </li>
  );
});
