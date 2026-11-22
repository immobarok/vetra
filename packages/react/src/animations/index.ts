import type { SwipeDirection, ToastPosition } from "../types/index.js";

export const DEFAULT_EXIT_DURATION_MS = 240;
export const SWIPE_DISMISS_THRESHOLD_PX = 84;
export const SWIPE_VELOCITY_THRESHOLD = 0.45;
export const SWIPE_DRAG_DAMPENING = 0.35;

export function getDefaultSwipeDirections(position: ToastPosition): readonly SwipeDirection[] {
  if (position === "top-center") {
    return ["up"];
  }
  if (position === "bottom-center") {
    return ["down"];
  }
  if (position.endsWith("left")) {
    return ["left"];
  }
  return ["right"];
}
