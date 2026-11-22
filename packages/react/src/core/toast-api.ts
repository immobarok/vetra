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
  return (
    typeof value === "object" &&
    value !== null &&
    "title" in value &&
    !("$$typeof" in value)
  );
}

function normalizeDescriptor(
  input: ReactNode | ToastPromiseDescriptor,
): ToastUpdateOptions {
  if (isPromiseDescriptor(input)) {
    return {
      title: input.title,
      description: input.description,
      duration: input.duration,
      icon: input.icon,
      action: input.action,
      cancel: input.cancel,
      showProgress: input.showProgress,
    };
  }
  return {
    title: input,
    description: undefined,
  };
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
  const base = ((title: ReactNode, options?: Omit<ToastOptions, "title">): string => {
    return store.add({ ...options, title });
  }) as ToastApi;

  base.success = (title, options) => store.add({ ...options, title, variant: "success" });
  base.error = (title, options) => store.add({ ...options, title, variant: "error" });
  base.warning = (title, options) => store.add({ ...options, title, variant: "warning" });
  base.info = (title, options) => store.add({ ...options, title, variant: "info" });
  base.loading = (title, options) => store.add({ ...options, title, variant: "loading" });

  base.custom = (render, options) =>
    store.add({
      ...options,
      variant: "custom",
      customRender: render,
    });

  base.update = (id, options) => store.update(id, options);
  base.dismiss = (id) => store.dismiss(id, "user");
  base.dismissAll = () => store.dismissAll();

  base.promise = <TData, TError = unknown>(
    promiseOrFactory: Promise<TData> | (() => Promise<TData>),
    messages: ToastPromiseMessages<TData, TError>,
    options?: Omit<ToastOptions, "title" | "variant">,
  ): ToastPromiseResult<TData> => {
    const loadingOpts = normalizeDescriptor(messages.loading);
    const id = store.add({
      ...options,
      ...loadingOpts,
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

    // Attach handled rejection/resolution branch so fire-and-forget usage never triggers
    // an unhandled promise rejection.
    targetPromise
      .then(
        (data) => {
          const resolved =
            typeof messages.success === "function" ? messages.success(data) : messages.success;
          const successOpts = normalizeDescriptor(resolved);
          store.update(id, {
            ...successOpts,
            variant: "success",
            duration: successOpts.duration ?? options?.duration,
            showProgress: successOpts.showProgress ?? options?.showProgress,
          });
        },
        (err: TError) => {
          const resolved =
            typeof messages.error === "function" ? messages.error(err) : messages.error;
          const errorOpts = normalizeDescriptor(resolved);
          store.update(id, {
            ...errorOpts,
            variant: "error",
            duration: errorOpts.duration ?? options?.duration,
            showProgress: errorOpts.showProgress ?? options?.showProgress,
          });
        },
      )
      .finally(() => {
        messages.finally?.();
      });

    return {
      id,
      unwrap: () => targetPromise,
    };
  };

  return base;
}

export const toast: ToastApi = createToastApi(defaultToastStore);
