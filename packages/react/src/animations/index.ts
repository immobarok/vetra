export const DEFAULT_EXIT_DURATION_MS = 240;
export const SWIPE_DISMISS_THRESHOLD_PX = 84;
export const SWIPE_VELOCITY_THRESHOLD = 0.45;
export const SWIPE_DRAG_DAMPENING = 0.35;

export type SwipeDirection = "left" | "right" | "up" | "down";

export function getDefaultSwipeAxis(
  position:
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right",
): "x" | "y" {
  if (position === "top-center" || position === "bottom-center") {
    return "y";
  }
  return "x";
}
