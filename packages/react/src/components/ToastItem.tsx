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
import type { ToastPosition, ToastRecord } from "../types/index.js";
import { cx } from "../utils/merge.js";
import { ToastIcon } from "./ToastIcon.js";
import { ToastProgress } from "./ToastProgress.js";

export interface ToastItemProps {
  toast: ToastRecord;
  index: number;
  total: number;
  position: ToastPosition;
  expanded: boolean;
  store: ToastStore;
  showCloseButton: boolean;
  showProgressDefault: boolean;
  pauseOnHoverDefault: boolean;
  pauseOnFocusDefault: boolean;
  swipeToDismissDefault: boolean;
  richColors: boolean;
  toastClassName?: string;
}

export const ToastItem = memo(function ToastItem({
  toast,
  index,
  total,
  position,
  expanded,
  store,
  showCloseButton,
  showProgressDefault,
  pauseOnHoverDefault,
  pauseOnFocusDefault,
  swipeToDismissDefault,
  richColors,
  toastClassName,
}: ToastItemProps): ReactNode {
  const canHoverPause = pauseOnHoverDefault && toast.pauseOnHover;
  const canFocusPause = pauseOnFocusDefault && toast.pauseOnFocus;
  const canSwipe = swipeToDismissDefault && toast.swipeToDismiss && toast.dismissible;
  const shouldShowProgress =
    showProgressDefault && toast.showProgress && toast.status !== "exiting";

  const handleDismiss = useCallback(() => {
    store.dismiss(toast.id, "user");
  }, [store, toast.id]);

  const handlePauseManual = useCallback(() => {
    store.pause(toast.id, "manual");
  }, [store, toast.id]);

  const handleResumeManual = useCallback(() => {
    store.resume(toast.id, "manual");
  }, [store, toast.id]);

  const handleSwipeStart = useCallback(() => {
    store.pause(toast.id, "swipe");
  }, [store, toast.id]);

  const handleSwipeCancel = useCallback(() => {
    store.resume(toast.id, "swipe");
  }, [store, toast.id]);

  const { swipeState, handlers: swipeHandlers } = useSwipe({
    enabled: canSwipe,
    position,
    onSwipeStart: handleSwipeStart,
    onSwipeCancel: handleSwipeCancel,
    onDismiss: handleDismiss,
  });

  const handleMouseEnter = useCallback(() => {
    if (canHoverPause) {
      store.pause(toast.id, "hover");
    }
  }, [canHoverPause, store, toast.id]);

  const handleMouseLeave = useCallback(() => {
    if (canHoverPause) {
      store.resume(toast.id, "hover");
    }
  }, [canHoverPause, store, toast.id]);

  const handleFocus = useCallback(() => {
    if (canFocusPause) {
      store.pause(toast.id, "focus");
    }
  }, [canFocusPause, store, toast.id]);

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      if (!canFocusPause) {
        return;
      }
      if (event.relatedTarget && event.currentTarget.contains(event.relatedTarget)) {
        return;
      }
      store.resume(toast.id, "focus");
    },
    [canFocusPause, store, toast.id],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape" && toast.dismissible) {
        event.stopPropagation();
        handleDismiss();
      }
    },
    [handleDismiss, toast.dismissible],
  );

  const isFront = index === 0;
  const zIndex = Math.max(1, total - index);
  const stackStyle = {
    ...toast.style,
    "--vt-index": String(index),
    "--vt-z-index": String(zIndex),
    "--vt-swipe-x": `${swipeState.offsetX}px`,
    "--vt-swipe-y": `${swipeState.offsetY}px`,
    "--vt-swipe-opacity": String(swipeState.opacity),
  } as CSSProperties;

  const isCustom = toast.variant === "custom" && typeof toast.customRender === "function";

  return (
    <li
      className={cx("vt-toast-slot", expanded && "vt-toast-slot-expanded")}
      data-vt-slot=""
      data-vt-index={index}
      data-vt-front={isFront ? "true" : "false"}
      data-vt-status={toast.status}
      style={stackStyle}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Toast live region supports keyboard Escape, focus/hover pause, and swipe dismissal. */}
      {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: WAI-ARIA status and alert roles support aria-label. */}
      <div
        className={cx(
          "vt-toast",
          richColors && "vt-toast-rich",
          swipeState.isSwiping && "vt-toast-swiping",
          toastClassName,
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
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        {...swipeHandlers}
      >
        {isCustom && toast.customRender ? (
          <div className="vt-custom-content">
            {toast.customRender({
              id: toast.id,
              toast,
              dismiss: handleDismiss,
              pause: handlePauseManual,
              resume: handleResumeManual,
            })}
          </div>
        ) : (
          <div className="vt-body">
            <ToastIcon variant={toast.variant} icon={toast.icon} />
            <div className="vt-content">
              <div className="vt-header">
                {toast.title !== undefined && toast.title !== null && (
                  <div className="vt-title" data-vt-title="">
                    {toast.title}
                  </div>
                )}
                {toast.count > 1 && (
                  <span
                    className="vt-count-badge"
                    title={`${toast.count} occurrences`}
                    data-vt-count={toast.count}
                  >
                    ×{toast.count}
                  </span>
                )}
              </div>
              {toast.description !== undefined && toast.description !== null && (
                <div className="vt-description" data-vt-description="">
                  {toast.description}
                </div>
              )}
              {(toast.action || toast.cancel) && (
                <div className="vt-actions" data-vt-actions="">
                  {toast.action && (
                    <button
                      type="button"
                      className="vt-btn vt-btn-primary"
                      aria-label={toast.action.ariaLabel}
                      onClick={(event) => {
                        toast.action?.onClick(event);
                      }}
                    >
                      {toast.action.label}
                    </button>
                  )}
                  {toast.cancel && (
                    <button
                      type="button"
                      className="vt-btn vt-btn-secondary"
                      aria-label={toast.cancel.ariaLabel}
                      onClick={(event) => {
                        toast.cancel?.onClick(event);
                      }}
                    >
                      {toast.cancel.label}
                    </button>
                  )}
                </div>
              )}
            </div>
            {showCloseButton && toast.dismissible && (
              <button
                type="button"
                className="vt-close"
                aria-label="Dismiss notification"
                data-vt-close=""
                onClick={handleDismiss}
              >
                <svg viewBox="0 0 16 16" fill="none" className="vt-close-svg" aria-hidden="true">
                  <path
                    d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
          </div>
        )}

        {shouldShowProgress && (
          <ToastProgress
            duration={toast.duration}
            paused={toast.paused}
            variant={toast.variant}
            resetKey={`${toast.id}-${toast.duration}-${toast.count}-${toast.variant}`}
          />
        )}
      </div>
    </li>
  );
});
