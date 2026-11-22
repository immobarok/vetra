import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { defaultToastStore } from "../src/core/store.js";

afterEach(() => {
  cleanup();
  defaultToastStore.clear();
});
