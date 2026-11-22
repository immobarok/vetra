import type { CSSProperties, ReactNode } from "react";
import type { ToastVariant } from "../types/index.js";
import { isFiniteDuration } from "../utils/merge.js";

export interface ToastProgressProps {
  duration: number;
  paused: boolean;
  variant: ToastVariant;
  resetKey: string;
}

export function ToastProgress({
  duration,
  paused,
  variant,
  resetKey,
}: ToastProgressProps): ReactNode {
  if (!isFiniteDuration(duration)) {
    return null;
  }

  const barStyle: CSSProperties = {
    animationDuration: `${duration}ms`,
    animationPlayState: paused ? "paused" : "running",
  };

  return (
    <div className="vt-progress-track" aria-hidden="true" data-vt-progress="">
      <div key={resetKey} className="vt-progress-bar" data-vt-variant={variant} style={barStyle} />
    </div>
  );
}
