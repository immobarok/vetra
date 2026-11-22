import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createToastApi, createToastStore, Toaster } from "../../src/index.js";

describe("SSR & Hydration safety", () => {
  it("renders cleanly on the server without throwing or accessing DOM globals", () => {
    const store = createToastStore();
    const api = createToastApi(store);
    api.info("Server queued toast");

    const html = renderToString(
      <div>
        <Toaster store={store} theme="system" position="top-right" />
      </div>,
    );

    // Toaster defers portal rendering until client mount -> empty container, zero hydration mismatch.
    expect(html).toBe("<div></div>");
    store.destroy();
  });
});
