import { useSyncExternalStore } from "react";
import { defaultToastStore, type ToastStore } from "../core/store.js";
import type { ToastStoreSnapshot } from "../types/index.js";

export function useToasts(store: ToastStore = defaultToastStore): ToastStoreSnapshot {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
