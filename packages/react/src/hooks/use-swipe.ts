import { type PointerEvent as ReactPointerEvent, useCallback, useRef, useState } from "react";
import {
  getDefaultSwipeDirections,
  SWIPE_DISMISS_THRESHOLD_PX,
  SWIPE_DRAG_DAMPENING,
  SWIPE_VELOCITY_THRESHOLD,
} from "../animations/index.js";
import type { SwipeDirection, ToastPosition } from "../types/index.js";

export interface UseSwipeOptions {
  enabled: boolean;
  position: ToastPosition;
  directions?: readonly SwipeDirection[];
  onSwipeStart?: () => void;
  onSwipeCancel?: () => void;
  onDismiss: () => void;
}

export interface SwipeState {
  isSwiping: boolean;
  offsetX: number;
  offsetY: number;
  opacity: number;
}

export interface UseSwipeResult {
  swipeState: SwipeState;
  handlers: {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => void;
  };
}

const INITIAL_SWIPE_STATE: SwipeState = {
  isSwiping: false,
  offsetX: 0,
  offsetY: 0,
  opacity: 1,
};

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false;
  }
  return target.closest("button, a, input, textarea, select, [data-vt-no-swipe]") !== null;
}

export function useSwipe({
  enabled,
  position,
  directions,
  onSwipeStart,
  onSwipeCancel,
  onDismiss,
}: UseSwipeOptions): UseSwipeResult {
  const [swipeState, setSwipeState] = useState<SwipeState>(INITIAL_SWIPE_STATE);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    active: boolean;
    lockedAxis: "x" | "y" | null;
  } | null>(null);

  const allowedDirections =
    directions && directions.length > 0 ? directions : getDefaultSwipeDirections(position);

  const allowLeft = allowedDirections.includes("left");
  const allowRight = allowedDirections.includes("right");
  const allowUp = allowedDirections.includes("up");
  const allowDown = allowedDirections.includes("down");
  const supportsX = allowLeft || allowRight;
  const supportsY = allowUp || allowDown;

  const computeDismissOffset = useCallback(
    (
      dx: number,
      dy: number,
      axis: "x" | "y",
    ): { offsetX: number; offsetY: number; primaryDelta: number } => {
      if (axis === "x") {
        const isAligned = (dx > 0 && allowRight) || (dx < 0 && allowLeft);
        const dampedX = isAligned ? dx : dx * SWIPE_DRAG_DAMPENING;
        return {
          offsetX: dampedX,
          offsetY: 0,
          primaryDelta: isAligned ? Math.abs(dx) : 0,
        };
      }
      const isAligned = (dy < 0 && allowUp) || (dy > 0 && allowDown);
      const dampedY = isAligned ? dy : dy * SWIPE_DRAG_DAMPENING;
      return {
        offsetX: 0,
        offsetY: dampedY,
        primaryDelta: isAligned ? Math.abs(dy) : 0,
      };
    },
    [allowDown, allowLeft, allowRight, allowUp],
  );

  const resetSwipe = useCallback(
    (notifyCancel: boolean) => {
      dragRef.current = null;
      setSwipeState(INITIAL_SWIPE_STATE);
      if (notifyCancel) {
        onSwipeCancel?.();
      }
    },
    [onSwipeCancel],
  );

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled || event.button !== 0 || isInteractiveTarget(event.target)) {
        return;
      }
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startTime: Date.now(),
        active: false,
        lockedAxis: null,
      };
      if (typeof event.currentTarget.setPointerCapture === "function") {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore synthetic events without active pointer id.
        }
      }
    },
    [enabled],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) {
        return;
      }

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (!drag.lockedAxis) {
        if (Math.max(absX, absY) < 6) {
          return;
        }
        if (supportsX && supportsY) {
          drag.lockedAxis = absX >= absY ? "x" : "y";
        } else {
          drag.lockedAxis = supportsX ? "x" : "y";
        }
      }

      const movement = drag.lockedAxis === "x" ? absX : absY;
      if (!drag.active && movement < 6) {
        return;
      }

      if (!drag.active) {
        drag.active = true;
        onSwipeStart?.();
      }

      const { offsetX, offsetY, primaryDelta } = computeDismissOffset(dx, dy, drag.lockedAxis);
      const progress = Math.min(1, Math.max(0, primaryDelta / (SWIPE_DISMISS_THRESHOLD_PX * 1.5)));
      setSwipeState({
        isSwiping: true,
        offsetX,
        offsetY,
        opacity: Math.max(0.25, 1 - progress * 0.7),
      });
    },
    [computeDismissOffset, onSwipeStart, supportsX, supportsY],
  );

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) {
        return;
      }

      if (typeof event.currentTarget.releasePointerCapture === "function") {
        try {
          if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        } catch {
          // Ignore synthetic release errors.
        }
      }

      if (!drag.active || !drag.lockedAxis) {
        dragRef.current = null;
        return;
      }

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const elapsed = Math.max(1, Date.now() - drag.startTime);
      const { primaryDelta } = computeDismissOffset(dx, dy, drag.lockedAxis);
      const velocity = primaryDelta / elapsed;

      if (primaryDelta >= SWIPE_DISMISS_THRESHOLD_PX || velocity >= SWIPE_VELOCITY_THRESHOLD) {
        dragRef.current = null;
        setSwipeState(INITIAL_SWIPE_STATE);
        onDismiss();
      } else {
        resetSwipe(true);
      }
    },
    [computeDismissOffset, onDismiss, resetSwipe],
  );

  const onPointerCancel = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) {
        return;
      }
      resetSwipe(drag.active);
    },
    [resetSwipe],
  );

  return {
    swipeState,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
    },
  };
}
