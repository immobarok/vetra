import type { ReactNode } from "react";
import type {
  CustomToastRenderer,
  ToastOptions,
  ToastPromiseDescriptor,
  ToastPromiseMessages,
  ToastPromiseResult,
  ToastUpdateOptions,
} from "../types/index.js";
import { defaultToastStore, type ToastStore } from "./store.js";

function isPromiseDescriptor(value: unknown): value is ToastPromiseDescriptor {
  return typeof value === "object" && value !== null && "title" in value && !("$$typeof" in value);
}

function normalizeDescriptor(input: ReactNode | ToastPromiseDescriptor): ToastUpdateOptions {
  return isPromiseDescriptor(input) ? { ...input } : { title: input, description: undefined };
}

export interface ToastApi {
  (title: ReactNode, options?: Omit<ToastOptions, "title">): string;
  success: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  error: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  warning: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  info: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  loading: (title: ReactNode, options?: Omit<ToastOptions, "title" | "variant">) => string;
  custom: (
    render: CustomToastRenderer,
    options?: Omit<ToastOptions, "customRender" | "variant">,
  ) => string;
  promise: <TData, TError = unknown>(
    promiseOrFactory: Promise<TData> | (() => Promise<TData>),
    messages: ToastPromiseMessages<TData, TError>,
    options?: Omit<ToastOptions, "title" | "variant">,
  ) => ToastPromiseResult<TData>;
  update: (id: string, options: ToastUpdateOptions) => boolean;
  dismiss: (id: string) => boolean;
  dismissAll: () => void;
}

export function createToastApi(store: ToastStore = defaultToastStore): ToastApi {
  const base = ((title: ReactNode, options?: Omit<ToastOptions, "title">): string =>
    store.add({ ...options, title })) as ToastApi;

  for (const variant of ["success", "error", "warning", "info", "loading"] as const) {
    base[variant] = (title, options) => store.add({ ...options, title, variant });
  }

  base.custom = (render, options) =>
    store.add({ ...options, variant: "custom", customRender: render });
  base.update = (id, options) => store.update(id, options);
  base.dismiss = (id) => store.dismiss(id, "user");
  base.dismissAll = () => store.dismissAll();

  base.promise = <TData, TError = unknown>(
    promiseOrFactory: Promise<TData> | (() => Promise<TData>),
    messages: ToastPromiseMessages<TData, TError>,
    options?: Omit<ToastOptions, "title" | "variant">,
  ): ToastPromiseResult<TData> => {
    const id = store.add({
      ...options,
      ...normalizeDescriptor(messages.loading),
      variant: "loading",
      duration: Number.POSITIVE_INFINITY,
      showProgress: false,
    });

    let targetPromise: Promise<TData>;
    try {
      targetPromise =
        typeof promiseOrFactory === "function" ? promiseOrFactory() : promiseOrFactory;
    } catch (syncError) {
      targetPromise = Promise.reject(syncError);
    }

    const settle = (
      variant: "success" | "error",
      resolved: ReactNode | ToastPromiseDescriptor,
    ): void => {
      const opts = normalizeDescriptor(resolved);
      store.update(id, {
        ...opts,
        variant,
        duration: opts.duration ?? options?.duration,
        showProgress: opts.showProgress ?? options?.showProgress,
      });
    };

    targetPromise
      .then(
        (data) =>
          settle(
            "success",
            typeof messages.success === "function" ? messages.success(data) : messages.success,
          ),
        (err: TError) =>
          settle(
            "error",
            typeof messages.error === "function" ? messages.error(err) : messages.error,
          ),
      )
      .finally(() => {
        messages.finally?.();
      });

    return { id, unwrap: () => targetPromise };
  };

  return base;
}

export const toast: ToastApi = /* @__PURE__ */ createToastApi(defaultToastStore);
