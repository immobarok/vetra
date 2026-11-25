import { expect, test } from "@playwright/test";

test.describe("Vetra Toast Playground E2E", () => {
  test("renders with zero console/hydration errors and supports variants, glassmorphism CSS, and dismiss", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Vetra Toast Playground" })).toBeVisible();
    await expect(page.locator("[data-vt-hero-canvas]")).toBeVisible();

    await page.getByRole("button", { name: "Success", exact: true }).click();
    const toastCard = page.locator('[data-vt-toast][data-vt-variant="success"]').first();
    await expect(toastCard).toBeVisible();
    await expect(toastCard).toContainText("Profile updated!");

    // Confirm frosted glassmorphism backdrop-filter is applied in real Chromium.
    const backdropFilter = await toastCard.evaluate((el) => getComputedStyle(el).backdropFilter);
    expect(backdropFilter).toContain("blur(");

    // Confirm ambient ::before aura matches toast border-radius (no rectangular corner bleed).
    const { toastRadius, beforeRadius } = await toastCard.evaluate((el) => ({
      toastRadius: getComputedStyle(el).borderRadius,
      beforeRadius: getComputedStyle(el, "::before").borderRadius,
    }));
    expect(beforeRadius).toBe(toastRadius);

    // Confirm bespoke animated SVG icon renders with active CSS animation choreography.
    const iconAnimation = await toastCard
      .locator(".vt-success-check")
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(iconAnimation).toContain("vt-stroke-draw");

    // Dismiss with close button.
    await toastCard.getByRole("button", { name: "Dismiss notification" }).click();
    await expect(toastCard).toBeHidden();

    expect(errors).toEqual([]);
  });

  test("handles promise lifecycle, theme switch, position switch, deduplication, and Escape dismissal", async ({
    page,
  }) => {
    await page.goto("/");

    // Switch position and theme.
    await page.getByRole("button", { name: "bottom-left" }).click();
    await page.getByRole("button", { name: "light", exact: true }).click();

    await page.getByRole("button", { name: "Promise (Success)" }).click();
    const region = page.locator("[data-vt-toaster]").first();
    await expect(region).toHaveAttribute("data-vt-position", "bottom-left");
    await expect(region).toHaveAttribute("data-vt-theme", "light");

    await expect(page.getByText("Uploading artifact...")).toBeVisible();
    await expect(page.getByText("Upload complete!")).toBeVisible({ timeout: 4000 });

    // Trigger duplicate toast twice and verify ×2 count badge.
    const dedupeBtn = page.getByRole("button", { name: "Deduplicated Toast" });
    await dedupeBtn.click();
    await dedupeBtn.click();
    await expect(page.locator("[data-vt-count='2']")).toBeVisible();

    // Focus toast and dismiss via Escape key.
    const dedupeCard = page.locator("[data-vt-toast]", { hasText: "Duplicate check" });
    await dedupeCard.focus();
    await page.keyboard.press("Escape");
    await expect(dedupeCard).toBeHidden();
  });

  test("enforces visibleToasts queue and promotes queued notifications", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Queue Burst (6 Toasts)" }).click();

    // Default visibleToasts is 4.
    await expect(page.locator("[data-vt-toast]")).toHaveCount(4);

    // Dismissing one promotes the next queued notification.
    await page.getByRole("button", { name: "Dismiss notification" }).first().click();
    await expect(page.locator("[data-vt-toast]")).toHaveCount(4);
  });
});
