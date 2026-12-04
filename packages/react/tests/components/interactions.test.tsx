import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster, toast } from "../../src/index.js";

describe("Toast user interactions", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("pauses on hover and resumes on mouse leave", () => {
    render(<Toaster duration={3000} exitDuration={0} />);

    act(() => {
      toast.success("Hover me");
    });

    const card = screen.getByRole("status");
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    fireEvent.mouseEnter(card);
    expect(card).toHaveAttribute("data-vt-paused", "true");

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText("Hover me")).toBeInTheDocument();

    fireEvent.mouseLeave(card);
    expect(card).toHaveAttribute("data-vt-paused", "false");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText("Hover me")).not.toBeInTheDocument();
  });

  it("pauses on keyboard focus and dismisses on Escape", () => {
    render(<Toaster duration={2000} exitDuration={0} />);

    act(() => {
      toast.info("Focus me");
    });

    const card = screen.getByRole("status");
    fireEvent.focus(card);
    expect(card).toHaveAttribute("data-vt-paused", "true");

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(screen.getByText("Focus me")).toBeInTheDocument();

    fireEvent.keyDown(card, { key: "Escape" });
    expect(screen.queryByText("Focus me")).not.toBeInTheDocument();
  });

  it("handles action buttons, cancel buttons, and close button click", () => {
    const onUndo = vi.fn();
    const onCancel = vi.fn();

    render(<Toaster duration={Number.POSITIVE_INFINITY} exitDuration={0} />);

    act(() => {
      toast.warning("File moved to trash", {
        action: { label: "Undo", onClick: onUndo },
        cancel: { label: "Ignore", onClick: onCancel },
      });
    });

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(onUndo).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Ignore" }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByText("File moved to trash")).not.toBeInTheDocument();
  });

  it("supports swipe-to-dismiss gesture via pointer events", () => {
    render(<Toaster position="top-right" duration={Number.POSITIVE_INFINITY} exitDuration={0} />);

    act(() => {
      toast.info("Swipe right to close");
    });

    const card = screen.getByRole("status");
    fireEvent.pointerDown(card, { pointerId: 1, button: 0, clientX: 100, clientY: 20 });
    fireEvent.pointerMove(card, { pointerId: 1, clientX: 220, clientY: 22 });
    expect(card).toHaveAttribute("data-vt-swiping", "true");

    fireEvent.pointerUp(card, { pointerId: 1, clientX: 220, clientY: 22 });
    expect(screen.queryByText("Swipe right to close")).not.toBeInTheDocument();
  });

  it("supports ArrowDown/ArrowUp keyboard navigation across stacked toasts", () => {
    render(<Toaster visibleToasts={4} duration={Number.POSITIVE_INFINITY} exitDuration={0} />);

    act(() => {
      toast.info("First toast");
      toast.success("Second toast");
    });

    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-vt-toast]"));
    expect(cards).toHaveLength(2);
    act(() => {
      cards[0]?.focus();
    });
    expect(document.activeElement).toBe(cards[0]);

    act(() => {
      fireEvent.keyDown(cards[0] as HTMLElement, { key: "ArrowDown" });
    });
    expect(document.activeElement).toBe(cards[1]);

    act(() => {
      fireEvent.keyDown(cards[1] as HTMLElement, { key: "ArrowUp" });
    });
    expect(document.activeElement).toBe(cards[0]);
  });

  it("expands collapsed stack on mobile touch interaction", () => {
    render(<Toaster expand={false} duration={Number.POSITIVE_INFINITY} exitDuration={0} />);

    act(() => {
      toast.info("Toast 1");
      toast.info("Toast 2");
    });

    const region = document.querySelector<HTMLElement>("[data-vt-toaster]");
    expect(region).toHaveAttribute("data-vt-expanded", "false");

    fireEvent.touchStart(region as HTMLElement);
    expect(region).toHaveAttribute("data-vt-expanded", "true");
  });
});
