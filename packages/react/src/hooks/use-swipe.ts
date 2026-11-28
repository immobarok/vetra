import { type PointerEvent as ReactPointerEvent, useRef, useState } from "react";
import {
  getDefaultSwipeDirections,
  SWIPE_DISMISS_THRESHOLD_PX,
  SWIPE_DRAG_DAMPENING,
  SWIPE_VELOCITY_THRESHOLD,
} from "../animations/index.js";
import type { SwipeDirection, ToastPosition } from "../types/index.js";

export type SwipeTuple = readonly [
  isSwiping: boolean,
  offsetX: number,
  offsetY: number,
  opacity: number,
];

export interface SwipeHandlers {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerUp: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => void;
}

const IDLE: SwipeTuple = [false, 0, 0, 1];

export function useSwipe(
  enabled: boolean,
  position: ToastPosition,
  directions: readonly SwipeDirection[] | undefined,
  onStart: () => void,
  onCancel: () => void,
  onDismiss: () => void,
): readonly [SwipeTuple, SwipeHandlers] {
  const [state, setState] = useState<SwipeTuple>(IDLE);
  // [pointerId, startX, startY, startTime, active, lockedAxis]
  const dragRef = useRef<[number, number, number, number, boolean, "x" | "y" | null] | null>(null);

  const dirs = directions?.length ? directions : getDefaultSwipeDirections(position);
  const L = dirs.includes("left");
  const R = dirs.includes("right");
  const U = dirs.includes("up");
  const D = dirs.includes("down");
  const hasX = L || R;
  const hasY = U || D;

  const project = (dx: number, dy: number, axis: "x" | "y"): [number, number, number] => {
    if (axis === "x") {
      const ok = (dx > 0 && R) || (dx < 0 && L);
      return [ok ? dx : dx * SWIPE_DRAG_DAMPENING, 0, ok ? Math.abs(dx) : 0];
    }
    const ok = (dy < 0 && U) || (dy > 0 && D);
    return [0, ok ? dy : dy * SWIPE_DRAG_DAMPENING, ok ? Math.abs(dy) : 0];
  };

  const reset = (notify: boolean) => {
    dragRef.current = null;
    setState(IDLE);
    if (notify) onCancel();
  };

  return [
    state,
    {
      onPointerDown(e) {
        if (
          !enabled ||
          e.button !== 0 ||
          (e.target instanceof Element &&
            e.target.closest("button,a,input,textarea,select,[data-vt-no-swipe]"))
        ) {
          return;
        }
        dragRef.current = [e.pointerId, e.clientX, e.clientY, Date.now(), false, null];
        try {
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } catch {}
      },
      onPointerMove(e) {
        const d = dragRef.current;
        if (!d || d[0] !== e.pointerId) return;
        const dx = e.clientX - d[1];
        const dy = e.clientY - d[2];
        const ax = Math.abs(dx);
        const ay = Math.abs(dy);
        if (!d[5]) {
          if (Math.max(ax, ay) < 6) return;
          d[5] = hasX && hasY ? (ax >= ay ? "x" : "y") : hasX ? "x" : "y";
        }
        if (!d[4]) {
          if ((d[5] === "x" ? ax : ay) < 6) return;
          d[4] = true;
          onStart();
        }
        const [ox, oy, delta] = project(dx, dy, d[5]);
        const progress = Math.min(1, Math.max(0, delta / (SWIPE_DISMISS_THRESHOLD_PX * 1.5)));
        setState([true, ox, oy, Math.max(0.25, 1 - progress * 0.7)]);
      },
      onPointerUp(e) {
        const d = dragRef.current;
        if (!d || d[0] !== e.pointerId) return;
        try {
          if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
            e.currentTarget.releasePointerCapture?.(e.pointerId);
          }
        } catch {}
        if (!d[4] || !d[5]) {
          dragRef.current = null;
          return;
        }
        const delta = project(e.clientX - d[1], e.clientY - d[2], d[5])[2];
        if (
          delta >= SWIPE_DISMISS_THRESHOLD_PX ||
          delta / Math.max(1, Date.now() - d[3]) >= SWIPE_VELOCITY_THRESHOLD
        ) {
          dragRef.current = null;
          setState(IDLE);
          onDismiss();
        } else {
          reset(true);
        }
      },
      onPointerCancel(e) {
        const d = dragRef.current;
        if (d && d[0] === e.pointerId) reset(d[4]);
      },
    },
  ];
}
