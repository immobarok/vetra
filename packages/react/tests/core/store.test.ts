import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToastStore, EMPTY_SNAPSHOT } from "../../src/core/store.js";
import { mergeClassNames, pickDefined, tokensToCssVars } from "../../src/utils/merge.js";

describe("ToastStore", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns stable snapshots and EMPTY_SNAPSHOT on server", () => {
    const store = createToastStore();
    expect(store.getServerSnapshot()).toBe(EMPTY_SNAPSHOT);
    const snap1 = store.getSnapshot();
    const snap2 = store.getSnapshot();
    expect(snap1).toBe(snap2);

    store.add({ title: "Hello" });
    const snap3 = store.getSnapshot();
    expect(snap3).not.toBe(snap1);
    expect(snap3.toasts).toHaveLength(1);
    store.destroy();
  });

  it("enforces visibleToasts limit and promotes queued toasts in FIFO order", () => {
    const store = createToastStore({
      visibleToasts: 2,
      defaultDuration: 3000,
      exitDuration: 200,
    });

    const id1 = store.add({ title: "First" });
    const id2 = store.add({ title: "Second" });
    const id3 = store.add({ title: "Third" });
    const id4 = store.add({ title: "Fourth" });

    expect(store.getSnapshot().toasts.map((t) => t.id)).toEqual([id1, id2]);
    expect(store.getSnapshot().queue.map((t) => t.id)).toEqual([id3, id4]);

    // Dismiss first toast -> enters exiting state first.
    store.dismiss(id1);
    expect(store.getSnapshot().toasts.find((t) => t.id === id1)?.status).toBe("exiting");

    // After exit animation finishes, id1 is removed and id3 is promoted.
    vi.advanceTimersByTime(200);
    expect(store.getSnapshot().toasts.map((t) => t.id)).toEqual([id2, id3]);
    expect(store.getSnapshot().queue.map((t) => t.id)).toEqual([id4]);

    // Promoted toast id3 should now auto-dismiss after its full duration (3000ms from promotion).
    vi.advanceTimersByTime(2800);
    // id2 was created at t=0 so id2 auto-dismissed at t=3000 (200+2800=3000)
    expect(store.getSnapshot().toasts.find((t) => t.id === id2)?.status).toBe("exiting");
    expect(store.getSnapshot().toasts.find((t) => t.id === id3)?.status).toBe("visible");

    vi.advanceTimersByTime(200);
    // Now id3 is at 3000ms since promotion -> exiting, and id4 promoted after id2 exited.
    expect(store.getSnapshot().toasts.some((t) => t.id === id4)).toBe(true);

    store.destroy();
  });

  it("handles reference-counted multi-reason pause and resume accurately", () => {
    const store = createToastStore({ defaultDuration: 4000, exitDuration: 0 });
    const id = store.add({ title: "Hover + Focus" });

    vi.advanceTimersByTime(1000);
    store.pause(id, "hover");
    expect(store.getSnapshot().toasts[0]?.paused).toBe(true);

    // Also focus while hovering.
    store.pause(id, "focus");
    vi.advanceTimersByTime(5000);
    expect(store.getSnapshot().toasts).toHaveLength(1);

    // Leaving hover should NOT resume because focus is still held.
    store.resume(id, "hover");
    expect(store.getSnapshot().toasts[0]?.paused).toBe(true);
    vi.advanceTimersByTime(5000);
    expect(store.getSnapshot().toasts).toHaveLength(1);

    // Releasing focus resumes for the remaining 3000ms.
    store.resume(id, "focus");
    expect(store.getSnapshot().toasts[0]?.paused).toBe(false);

    vi.advanceTimersByTime(2999);
    expect(store.getSnapshot().toasts).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(store.getSnapshot().toasts).toHaveLength(0);
    store.destroy();
  });

  it("prevents duplicates when preventDuplicates or dedupe/dedupeKey is used", () => {
    const store = createToastStore({ preventDuplicates: true, defaultDuration: 3000 });
    const id1 = store.add({ variant: "info", title: "Saved" });
    vi.advanceTimersByTime(1500);
    const id2 = store.add({ variant: "info", title: "Saved" });

    expect(id2).toBe(id1);
    expect(store.getSnapshot().toasts).toHaveLength(1);
    expect(store.getSnapshot().toasts[0]?.count).toBe(2);

    // Timer was reset to full 3000ms on duplicate bump.
    vi.advanceTimersByTime(2500);
    expect(store.getSnapshot().toasts[0]?.status).toBe("visible");

    vi.advanceTimersByTime(500);
    expect(store.getSnapshot().toasts[0]?.status).toBe("exiting");
    store.destroy();
  });

  it("upserts when an explicit matching id is added", () => {
    const store = createToastStore({ exitDuration: 0 });
    const id = store.add({ id: "upload-1", variant: "loading", title: "Uploading..." });
    expect(store.getSnapshot().toasts[0]?.duration).toBe(Number.POSITIVE_INFINITY);

    store.add({ id: "upload-1", variant: "success", title: "Uploaded!" });
    expect(store.getSnapshot().toasts).toHaveLength(1);
    expect(store.getSnapshot().toasts[0]?.id).toBe(id);
    expect(store.getSnapshot().toasts[0]?.variant).toBe("success");
    expect(store.getSnapshot().toasts[0]?.duration).toBe(4000);

    vi.advanceTimersByTime(4000);
    expect(store.getSnapshot().toasts).toHaveLength(0);
    store.destroy();
  });

  it("invokes onAutoClose and onDismiss callbacks appropriately", () => {
    const onDismiss = vi.fn();
    const onAutoClose = vi.fn();
    const store = createToastStore({ exitDuration: 0 });

    store.add({ title: "Auto", duration: 1000, onDismiss, onAutoClose });
    vi.advanceTimersByTime(1000);

    expect(onAutoClose).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);

    const onManualDismiss = vi.fn();
    const onManualAutoClose = vi.fn();
    const id2 = store.add({
      title: "Manual",
      duration: 5000,
      onDismiss: onManualDismiss,
      onAutoClose: onManualAutoClose,
    });
    store.dismiss(id2, "user");

    expect(onManualAutoClose).not.toHaveBeenCalled();
    expect(onManualDismiss).toHaveBeenCalledTimes(1);
    store.destroy();
  });

  it("dismissAll clears queue and transitions all visible toasts to exiting", () => {
    const store = createToastStore({ visibleToasts: 2, exitDuration: 200 });
    store.add({ title: "One" });
    store.add({ title: "Two" });
    store.add({ title: "Three" });

    expect(store.getSnapshot().toasts).toHaveLength(2);
    expect(store.getSnapshot().queue).toHaveLength(1);

    store.dismissAll();
    expect(store.getSnapshot().queue).toHaveLength(0);
    expect(store.getSnapshot().toasts.every((t) => t.status === "exiting")).toBe(true);

    vi.advanceTimersByTime(200);
    expect(store.getSnapshot().toasts).toHaveLength(0);
    store.destroy();
  });

  it("assigns alert role to error/warning and status role to info/success/loading", () => {
    const store = createToastStore({ visibleToasts: 6 });
    store.add({ variant: "success", title: "S" });
    store.add({ variant: "error", title: "E" });
    store.add({ variant: "warning", title: "W" });
    store.add({ variant: "info", title: "I" });
    store.add({ variant: "loading", title: "L" });

    const roles = store.getSnapshot().toasts.map((t) => [t.variant, t.role]);
    expect(roles).toEqual([
      ["success", "status"],
      ["error", "alert"],
      ["warning", "alert"],
      ["info", "status"],
      ["loading", "status"],
    ]);
    store.destroy();
  });

  it("increments timerRevision on same-duration update without resetting on pause/resume", () => {
    const store = createToastStore({ defaultDuration: 4000, exitDuration: 0 });
    const id = store.add({ title: "Initial", duration: 4000 });
    expect(store.getSnapshot().toasts[0]?.timerRevision).toBe(0);

    // Pause/resume and title-only update must not reset timerRevision.
    store.pause(id, "hover");
    store.resume(id, "hover");
    store.update(id, { title: "Updated title" });
    expect(store.getSnapshot().toasts[0]?.timerRevision).toBe(0);

    // Explicit same-duration update resets timer & increments timerRevision.
    store.update(id, { duration: 4000 });
    expect(store.getSnapshot().toasts[0]?.timerRevision).toBe(1);
    store.destroy();
  });

  it("allowlists CSS theme tokens and blocks prototype-polluting keys", () => {
    const untrustedTokens = JSON.parse(
      '{"width": 380, "blur": 20, "evil": "red", "__proto__": {"polluted": true}}',
    );
    const vars = tokensToCssVars(untrustedTokens) as Record<string, unknown>;
    expect(vars["--vt-width"]).toBe("380px");
    expect(vars["--vt-blur"]).toBe("20px");
    expect(vars["--vt-evil"]).toBeUndefined();
    expect(vars["--vt-__proto__"]).toBeUndefined();
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();

    const unsafeObj = JSON.parse('{"toast": "ok", "__proto__": {"hacked": true}}');
    const merged = mergeClassNames(unsafeObj);
    expect(merged?.toast).toBe("ok");
    expect(({} as Record<string, unknown>).hacked).toBeUndefined();

    const picked = pickDefined(unsafeObj) as Record<string, unknown>;
    expect(picked.toast).toBe("ok");
    expect(Object.hasOwn(picked, "__proto__")).toBe(false);
  });
});
