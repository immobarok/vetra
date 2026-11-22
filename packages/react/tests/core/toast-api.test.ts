import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToastStore } from "../../src/core/store.js";
import { createToastApi } from "../../src/core/toast-api.js";

describe("createToastApi", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("supports all variant helpers, update, dismiss, dismissAll, and custom", () => {
    const store = createToastStore({ visibleToasts: 10, exitDuration: 0 });
    const api = createToastApi(store);

    const id1 = api.success("Profile updated!");
    const id2 = api.error("Something went wrong!");
    const id3 = api.warning("Session expiring!");
    const id4 = api.info("New update available!");
    const id5 = api.loading("Uploading...");
    const id6 = api.custom(() => "Custom Node");

    expect(store.getSnapshot().toasts.map((t) => t.variant)).toEqual([
      "success",
      "error",
      "warning",
      "info",
      "loading",
      "custom",
    ]);

    api.update(id5, { variant: "success", title: "Upload finished" });
    const updated = store.getSnapshot().toasts.find((t) => t.id === id5);
    expect(updated?.variant).toBe("success");
    expect(updated?.title).toBe("Upload finished");

    api.dismiss(id1);
    expect(store.getSnapshot().toasts.some((t) => t.id === id1)).toBe(false);
    expect(
      [id2, id3, id4, id5, id6].every((id) => store.getSnapshot().toasts.some((t) => t.id === id)),
    ).toBe(true);

    api.dismissAll();
    expect(store.getSnapshot().toasts).toHaveLength(0);
    store.destroy();
  });

  it("handles toast.promise resolution and updates from loading to success", async () => {
    const store = createToastStore({ exitDuration: 0, defaultDuration: 3000 });
    const api = createToastApi(store);
    const onFinally = vi.fn();

    let resolveFn: (value: { file: string }) => void = () => {};
    const pending = new Promise<{ file: string }>((resolve) => {
      resolveFn = resolve;
    });

    const result = api.promise(pending, {
      loading: "Uploading...",
      success: (data) => `Uploaded ${data.file}`,
      error: "Upload failed!",
      finally: onFinally,
    });

    expect(store.getSnapshot().toasts[0]?.id).toBe(result.id);
    expect(store.getSnapshot().toasts[0]?.variant).toBe("loading");
    expect(store.getSnapshot().toasts[0]?.duration).toBe(Number.POSITIVE_INFINITY);

    resolveFn({ file: "avatar.png" });
    const unwrapped = await result.unwrap();
    expect(unwrapped).toEqual({ file: "avatar.png" });

    // Flush microtasks for finally hook.
    await Promise.resolve();
    expect(store.getSnapshot().toasts[0]?.variant).toBe("success");
    expect(store.getSnapshot().toasts[0]?.title).toBe("Uploaded avatar.png");
    expect(store.getSnapshot().toasts[0]?.duration).toBe(3000);
    expect(onFinally).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(3000);
    expect(store.getSnapshot().toasts).toHaveLength(0);
    store.destroy();
  });

  it("handles toast.promise rejection cleanly without unhandled rejection", async () => {
    const store = createToastStore({ exitDuration: 0 });
    const api = createToastApi(store);

    const rejected = Promise.reject(new Error("Network offline"));
    const result = api.promise(rejected, {
      loading: "Saving...",
      success: "Saved!",
      error: (err) => `Failed: ${(err as Error).message}`,
    });

    // Fire-and-forget flush without calling unwrap() must not cause unhandled rejection.
    await Promise.resolve();
    await Promise.resolve();

    expect(store.getSnapshot().toasts[0]?.variant).toBe("error");
    expect(store.getSnapshot().toasts[0]?.title).toBe("Failed: Network offline");

    // Calling unwrap() still surfaces the original rejection if caller wants it.
    await expect(result.unwrap()).rejects.toThrow("Network offline");
    store.destroy();
  });
});
