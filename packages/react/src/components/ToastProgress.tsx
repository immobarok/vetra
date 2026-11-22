import type { CSSProperties, ReactNode } from "react";
import type { ToastProgressPosition, ToastVariant } from "../types/index.js";
import { cx, isFiniteDuration } from "../utils/merge.js";

export interface ToastProgressProps {
  duration: number;
  paused: boolean;
  variant: ToastVariant;
  resetKey: string;
  position?: ToastProgressPosition;
  height?: number;
  trackClassName?: string;
  barClassName?: string;
}

export function ToastProgress({
  duration,
  paused,
  variant,
  resetKey,
  position = "bottom",
  height = 3,
  trackClassName,
  barClassName,
}: ToastProgressProps): ReactNode {
  if (!isFiniteDuration(duration)) {
    return null;
  }

  const trackStyle: CSSProperties = {
    height: `${Math.max(1, height)}px`,
  };

  const barStyle: CSSProperties = {
    animationDuration: `${duration}ms`,
    animationPlayState: paused ? "paused" : "running",
  };

  return (
    <div
      className={cx("vt-progress-track", trackClassName)}
      style={trackStyle}
      aria-hidden="true"
      data-vt-progress=""
      data-vt-progress-position={position}
    >
      <div
        key={resetKey}
        className={cx("vt-progress-bar", barClassName)}
        data-vt-variant={variant}
        style={barStyle}
      />
    </div>
  );
}
