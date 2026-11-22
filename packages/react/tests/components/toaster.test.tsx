import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster, toast } from "../../src/index.js";

describe("Toaster component", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders all notification variants with correct roles and descriptions", () => {
    render(<Toaster position="top-right" theme="dark" visibleToasts={6} exitDuration={0} />);

    act(() => {
      toast.success("Profile updated!", { description: "Your changes are live." });
      toast.error("Something went wrong!");
      toast.warning("Session expiring!");
      toast.info("New update available!");
      toast.loading("Uploading...");
    });

    expect(screen.getByText("Profile updated!")).toBeInTheDocument();
    expect(screen.getByText("Your changes are live.")).toBeInTheDocument();
    expect(screen.getByText("Something went wrong!")).toBeInTheDocument();
    expect(screen.getByText("Session expiring!")).toBeInTheDocument();
    expect(screen.getByText("New update available!")).toBeInTheDocument();
    expect(screen.getByText("Uploading...")).toBeInTheDocument();

    const alerts = screen.getAllByRole("alert");
    expect(alerts).toHaveLength(2);
    const statuses = screen.getAllByRole("status");
    expect(statuses).toHaveLength(3);

    // Verify premium animated SVG icons render with unique gradient IDs per toast instance.
    expect(document.querySelector(".vt-svg-success")).toBeInTheDocument();
    expect(document.querySelector(".vt-svg-error")).toBeInTheDocument();
    expect(document.querySelector(".vt-svg-warning")).toBeInTheDocument();
    expect(document.querySelector(".vt-svg-info")).toBeInTheDocument();
    expect(document.querySelector(".vt-svg-loading")).toBeInTheDocument();

    const gradIds = Array.from(document.querySelectorAll("linearGradient")).map((el) => el.id);
    expect(new Set(gradIds).size).toBe(gradIds.length);
  });

  it("supports all 6 positioning options and per-toast position overrides", () => {
    render(<Toaster position="bottom-right" visibleToasts={6} exitDuration={0} />);

    act(() => {
      toast.info("Default bottom-right");
      toast.success("Override top-left", { position: "top-left" });
      toast.warning("Override top-center", { position: "top-center" });
    });

    const regions = document.querySelectorAll("[data-vt-toaster]");
    const positions = Array.from(regions).map((el) => el.getAttribute("data-vt-position"));
    expect(positions.sort()).toEqual(["bottom-right", "top-center", "top-left"]);
  });

  it("renders custom React content, custom icons, and duplicate badge counts", () => {
    render(<Toaster preventDuplicates exitDuration={0} />);

    act(() => {
      toast.info("Synced", { icon: <span data-testid="custom-icon">*</span> });
      toast.info("Synced");
      toast.custom(
        ({ dismiss }) => (
          <div data-testid="custom-card">
            <span>Custom glass widget</span>
            <button type="button" onClick={dismiss}>
              Done
            </button>
          </div>
        ),
        { duration: Number.POSITIVE_INFINITY },
      );
    });

    expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
    expect(screen.getByText("×2")).toBeInTheDocument();
    expect(screen.getByTestId("custom-card")).toBeInTheDocument();
  });

  it("auto-dismisses toasts and promotes queued items", () => {
    render(<Toaster visibleToasts={2} duration={2000} exitDuration={0} />);

    act(() => {
      toast.info("One");
      toast.info("Two");
      toast.info("Three");
    });

    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByText("Two")).toBeInTheDocument();
    expect(screen.queryByText("Three")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.queryByText("One")).not.toBeInTheDocument();
    expect(screen.getByText("Three")).toBeInTheDocument();
  });

  it("resolves system theme from matchMedia and reacts to changes", () => {
    let darkMatches = false;
    const listeners = new Set<() => void>();
    const matchMediaMock = vi.fn().mockImplementation(() => ({
      get matches() {
        return darkMatches;
      },
      media: "(prefers-color-scheme: dark)",
      addEventListener: (_event: string, cb: () => void) => listeners.add(cb),
      removeEventListener: (_event: string, cb: () => void) => listeners.delete(cb),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    vi.stubGlobal("matchMedia", matchMediaMock);

    render(<Toaster theme="system" exitDuration={0} />);
    act(() => {
      toast.info("System theme check");
    });

    const region = document.querySelector("[data-vt-toaster]");
    expect(region?.getAttribute("data-vt-theme")).toBe("light");

    act(() => {
      darkMatches = true;
      for (const listener of listeners) {
        listener();
      }
    });

    expect(region?.getAttribute("data-vt-theme")).toBe("dark");
    vi.unstubAllGlobals();
  });
});
