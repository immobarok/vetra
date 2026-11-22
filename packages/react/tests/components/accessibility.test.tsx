import { act, render } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { Toaster, toast } from "../../src/index.js";

describe("Accessibility (WCAG / axe-core)", () => {
  it("has zero axe-core violations across variants, actions, and themes", async () => {
    render(
      <main>
        <h1>App</h1>
        <Toaster theme="dark" visibleToasts={5} exitDuration={0} />
      </main>,
    );

    act(() => {
      toast.success("Profile saved", {
        description: "All settings synced across devices.",
        action: { label: "View", onClick: () => {} },
      });
      toast.error("Payment declined", {
        description: "Please update your billing card.",
      });
      toast.warning("Storage almost full");
      toast.info("New keyboard shortcuts available");
      toast.loading("Exporting report...");
    });

    const results = await axe.run(document.body, {
      rules: {
        // Color contrast in jsdom without computed stylesheets is N/A; tested in Playwright.
        "color-contrast": { enabled: false },
      },
    });

    expect(results.violations).toEqual([]);
  });
});
