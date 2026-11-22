import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster, toast } from "../../src/index.js";

describe("Toaster advanced customization options", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("uses the signature defaults out of the box", () => {
    render(<Toaster exitDuration={0} />);

    act(() => {
      toast.success("Default preset check");
    });

    const region = document.querySelector("[data-vt-toaster]");
    expect(region).toHaveAttribute("data-vt-position", "top-right");
    expect(region).toHaveAttribute("data-vt-theme", "dark");
    expect(region).toHaveAttribute("data-vt-expanded", "false");

    const card = screen.getByRole("status");
    expect(card).toHaveAttribute("data-vt-glass", "frosted");
    expect(card).toHaveAttribute("data-vt-radius", "md");
    expect(card).toHaveAttribute("data-vt-size", "default");
    expect(card).toHaveAttribute("data-vt-glow", "true");
    expect(card).toHaveAttribute("data-vt-animation", "bounce");

    expect(document.querySelector("[data-vt-progress]")).not.toBeInTheDocument();
    expect(document.querySelector("[data-vt-close]")).toHaveAttribute(
      "data-vt-close-position",
      "floating",
    );
    expect(document.querySelector(".vt-close-hover-only")).toBeInTheDocument();
  });

  it("applies glass, radius, size, glow, animation, iconAnimation, progress, and themeTokens", () => {
    render(
      <Toaster
        glass="crystal"
        radius="pill"
        size="comfortable"
        ambientGlow={false}
        animation="zoom"
        iconAnimation="subtle"
        showProgress
        progressPosition="top"
        progressHeight={5}
        themeTokens={{
          blur: 28,
          width: 420,
          success: "#10b981",
        }}
        exitDuration={0}
      />,
    );

    act(() => {
      toast.success("Customized glass toast");
    });

    const region = document.querySelector<HTMLElement>("[data-vt-toaster]");
    expect(region?.style.getPropertyValue("--vt-blur")).toBe("28px");
    expect(region?.style.getPropertyValue("--vt-width")).toBe("420px");
    expect(region?.style.getPropertyValue("--vt-success")).toBe("#10b981");

    const card = screen.getByRole("status");
    expect(card).toHaveAttribute("data-vt-glass", "crystal");
    expect(card).toHaveAttribute("data-vt-radius", "pill");
    expect(card).toHaveAttribute("data-vt-size", "comfortable");
    expect(card).toHaveAttribute("data-vt-glow", "false");
    expect(card).toHaveAttribute("data-vt-animation", "zoom");

    const icon = document.querySelector("[data-vt-icon]");
    expect(icon).toHaveAttribute("data-vt-icon-animation", "subtle");

    const progress = document.querySelector<HTMLElement>("[data-vt-progress]");
    expect(progress).toHaveAttribute("data-vt-progress-position", "top");
    expect(progress?.style.height).toBe("5px");
  });

  it("supports granular classNames slots, global icons map, and closeButton positioning", () => {
    render(
      <Toaster
        showProgress
        closeButtonPosition="floating"
        showCloseOnHover
        icons={{
          info: <span data-testid="global-info-icon">i</span>,
          close: <span data-testid="global-close-icon">×</span>,
        }}
        classNames={{
          toaster: "custom-toaster",
          list: "custom-list",
          toast: "custom-toast",
          title: "custom-title",
          description: "custom-desc",
          icon: "custom-icon",
          actionButton: "custom-action",
          closeButton: "custom-close",
          progress: "custom-progress",
        }}
        exitDuration={0}
      />,
    );

    act(() => {
      toast.info("Global icons", {
        description: "Slot classNames merged cleanly",
        action: { label: "Inspect", onClick: () => {} },
        classNames: { title: "extra-title" },
      });
    });

    expect(document.querySelector(".custom-toaster")).toBeInTheDocument();
    expect(document.querySelector(".custom-list")).toBeInTheDocument();
    expect(document.querySelector(".custom-toast")).toBeInTheDocument();
    expect(document.querySelector(".custom-title.extra-title")).toBeInTheDocument();
    expect(document.querySelector(".custom-desc")).toBeInTheDocument();
    expect(document.querySelector(".custom-icon")).toBeInTheDocument();
    expect(document.querySelector(".custom-action")).toBeInTheDocument();
    expect(
      document.querySelector(".custom-close.vt-close-floating.vt-close-hover-only"),
    ).toBeInTheDocument();
    expect(document.querySelector(".custom-progress")).toBeInTheDocument();
    expect(screen.getByTestId("global-info-icon")).toBeInTheDocument();
    expect(screen.getByTestId("global-close-icon")).toBeInTheDocument();
  });

  it("applies per-variant toastOptions defaults and allows per-toast overrides", () => {
    render(
      <Toaster
        duration={4000}
        toastOptions={{
          success: { duration: 1500, glass: "subtle" },
          error: { duration: 6000, glass: "solid" },
        }}
        exitDuration={0}
      />,
    );

    act(() => {
      toast.success("Quick success");
      toast.error("Long error");
    });

    expect(screen.getByRole("status")).toHaveAttribute("data-vt-glass", "subtle");
    expect(screen.getByRole("alert")).toHaveAttribute("data-vt-glass", "solid");

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.queryByText("Quick success")).not.toBeInTheDocument();
    expect(screen.getByText("Long error")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4500);
    });
    expect(screen.queryByText("Long error")).not.toBeInTheDocument();
  });

  it("supports custom swipeDirections, keyboard hotkey focus, onToastShow, and haptic feedback", () => {
    const onToastShow = vi.fn();
    const vibrateMock = vi.fn();
    Object.defineProperty(navigator, "vibrate", {
      value: vibrateMock,
      configurable: true,
    });

    render(
      <Toaster
        position="top-right"
        swipeDirections={["left", "up"]}
        hotkey={["altKey", "KeyT"]}
        haptic
        onToastShow={onToastShow}
        duration={Number.POSITIVE_INFINITY}
        exitDuration={0}
      />,
    );

    act(() => {
      toast.warning("Hotkey & swipe left");
    });

    expect(onToastShow).toHaveBeenCalledTimes(1);
    expect(vibrateMock).toHaveBeenCalledTimes(1);

    const card = screen.getByRole("alert");
    fireEvent.keyDown(window, { altKey: true, code: "KeyT", key: "t" });
    expect(document.activeElement).toBe(card);

    // Swipe LEFT even though position is top-right (overridden via swipeDirections).
    fireEvent.pointerDown(card, { pointerId: 2, button: 0, clientX: 250, clientY: 40 });
    fireEvent.pointerMove(card, { pointerId: 2, clientX: 100, clientY: 42 });
    fireEvent.pointerUp(card, { pointerId: 2, clientX: 100, clientY: 42 });

    expect(screen.queryByText("Hotkey & swipe left")).not.toBeInTheDocument();
  });
});
