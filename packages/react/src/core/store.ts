import { DEFAULT_EXIT_DURATION_MS } from "../animations/index.js";
import type {
  PauseReason,
  ToastDefaultOptions,
  ToastOptions,
  ToastRecord,
  ToastStoreConfig,
  ToastStoreSnapshot,
  ToastUpdateOptions,
  ToastVariant,
  VariantToastDefault,
} from "../types/index.js";
import { generateToastId } from "../utils/id.js";
import { cx, isFiniteDuration, mergeClassNames, pickDefined } from "../utils/merge.js";
import { type Clock, PauseableTimer } from "./timer.js";

export type StoreListener = () => void;

const DEFAULT_CONFIG: ToastStoreConfig = {
  defaultDuration: 4000,
  visibleToasts: 4,
  exitDuration: DEFAULT_EXIT_DURATION_MS,
  preventDuplicates: false,
};

const VARIANT_KEYS = new Set([
  "default",
  "success",
  "error",
  "warning",
  "info",
  "loading",
  "custom",
]);

export const EMPTY_SNAPSHOT: ToastStoreSnapshot = /* @__PURE__ */ Object.freeze({
  toasts: /* @__PURE__ */ Object.freeze([]),
  queue: /* @__PURE__ */ Object.freeze([]),
});

function resolveRole(variant: ToastVariant, explicit?: "status" | "alert"): "status" | "alert" {
  return explicit ?? (variant === "error" || variant === "warning" ? "alert" : "status");
}

function resolveDuration(
  variant: ToastVariant,
  explicitDuration: number | undefined,
  defaultDuration: number,
): number {
  const d =
    explicitDuration !== undefined ? explicitDuration : variant === "loading" ? 0 : defaultDuration;
  return d <= 0 ? Number.POSITIVE_INFINITY : d;
}

function computeDedupeKey(
  variant: ToastVariant,
  title: unknown,
  description: unknown,
  explicitKey?: string,
): string | undefined {
  if (explicitKey) return explicitKey;
  const s = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");
  const t = s(title);
  const d = s(description);
  return t || d ? `${variant}::${t}::${d}` : undefined;
}

function mergeOpts<T extends VariantToastDefault>(a: VariantToastDefault, b: T): T {
  return {
    ...a,
    ...b,
    className: cx(a.className, b.className) || undefined,
    classNames: mergeClassNames(a.classNames, b.classNames),
    style: a.style || b.style ? { ...a.style, ...b.style } : undefined,
  };
}

function resolveVariantDefaults(
  defaults: ToastDefaultOptions | undefined,
  variant: ToastVariant,
): VariantToastDefault {
  if (!defaults) return {};
  const base: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(defaults)) {
    if (!VARIANT_KEYS.has(k) && k !== "__proto__" && k !== "constructor" && k !== "prototype") {
      base[k] = v;
    }
  }
  const baseDefaults = base as VariantToastDefault;
  const specific = defaults[variant];
  return specific ? mergeOpts(baseDefaults, specific) : baseDefaults;
}

function replaceAt<T>(list: T[], index: number, value: T): T[] {
  const next = [...list];
  next[index] = value;
  return next;
}

function findIdx(list: ToastRecord[], id: string): number {
  return list.findIndex((t) => t.id === id);
}

function withoutId(list: ToastRecord[], id: string): ToastRecord[] {
  return list.filter((t) => t.id !== id);
}

export class ToastStore {
  #toasts: ToastRecord[] = [];
  #queue: ToastRecord[] = [];
  #snapshot: ToastStoreSnapshot = EMPTY_SNAPSHOT;
  #config: ToastStoreConfig;
  readonly #listeners = new Set<StoreListener>();
  readonly #autoTimers = new Map<string, PauseableTimer>();
  readonly #exitTimers = new Map<string, ReturnType<typeof setTimeout>>();
  readonly #clock: Clock;

  constructor(initialConfig?: Partial<ToastStoreConfig>, clock: Clock = { now: () => Date.now() }) {
    this.#config = { ...DEFAULT_CONFIG, ...initialConfig };
    this.#clock = clock;
  }

  public configure(next: Partial<ToastStoreConfig>): void {
    const prevVisible = this.#config.visibleToasts;
    this.#config = { ...this.#config, ...next };
    if (this.#config.visibleToasts > prevVisible && this.#queue.length > 0 && this.#promote()) {
      this.#commit();
    }
  }

  public getConfig(): Readonly<ToastStoreConfig> {
    return this.#config;
  }

  public subscribe = (listener: StoreListener): (() => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };

  public getSnapshot = (): ToastStoreSnapshot => this.#snapshot;

  public getServerSnapshot = (): ToastStoreSnapshot => EMPTY_SNAPSHOT;

  public add(rawOptions: ToastOptions): string {
    const now = this.#clock.now();
    const variant: ToastVariant =
      rawOptions.variant ?? (rawOptions.customRender ? "custom" : "default");

    const options = mergeOpts(resolveVariantDefaults(this.#config.toastOptions, variant), {
      ...rawOptions,
      variant,
    });

    if (options.id && this.#findActive(options.id)) {
      this.update(options.id, options);
      return options.id;
    }

    const shouldDedupe =
      options.dedupe ?? (options.dedupeKey !== undefined ? true : this.#config.preventDuplicates);
    const dedupeKey = computeDedupeKey(
      variant,
      options.title,
      options.description,
      options.dedupeKey,
    );

    if (shouldDedupe && dedupeKey) {
      const duplicate =
        this.#toasts.find((t) => t.dedupeKey === dedupeKey && t.status !== "exiting") ??
        this.#queue.find((t) => t.dedupeKey === dedupeKey);
      if (duplicate) {
        this.#bumpDuplicate(duplicate.id, now, options);
        return duplicate.id;
      }
    }

    const id = options.id ?? generateToastId();
    const duration = resolveDuration(variant, options.duration, this.#config.defaultDuration);
    const finite = isFiniteDuration(duration);

    const record: ToastRecord = {
      ...options,
      id,
      variant,
      duration,
      remainingTime: duration,
      startedAt: null,
      paused: false,
      pauseReasons: new Set<PauseReason>(),
      status: "visible",
      createdAt: now,
      updatedAt: now,
      dismissible: options.dismissible ?? true,
      showProgress: options.showProgress ?? (finite && variant !== "loading"),
      pauseOnHover: options.pauseOnHover ?? true,
      pauseOnFocus: options.pauseOnFocus ?? true,
      swipeToDismiss: options.swipeToDismiss ?? true,
      role: resolveRole(variant, options.role),
      dedupeKey,
      count: 1,
      timerRevision: 0,
    };

    if (this.#countActiveVisible() < Math.max(1, this.#config.visibleToasts)) {
      this.#toasts = [...this.#toasts, finite ? { ...record, startedAt: now } : record];
      if (finite) this.#startTimer(id, duration);
    } else {
      this.#queue = [...this.#queue, record];
    }

    this.#commit();
    return id;
  }

  public update(id: string, patch: ToastUpdateOptions): boolean {
    const now = this.#clock.now();
    const visibleIndex = findIdx(this.#toasts, id);

    if (visibleIndex !== -1) {
      const current = this.#toasts[visibleIndex];
      if (!current || current.status === "exiting") return false;
      const next = this.#applyPatch(current, patch, now, true);
      this.#toasts = replaceAt(this.#toasts, visibleIndex, next);

      if (
        current.duration !== next.duration ||
        patch.duration !== undefined ||
        (current.variant === "loading" && next.variant !== "loading")
      ) {
        this.#clearTimer(id);
        if (isFiniteDuration(next.duration)) {
          this.#startTimer(id, next.duration, !next.paused);
        }
      }
      this.#commit();
      return true;
    }

    const queueIndex = findIdx(this.#queue, id);
    const current = this.#queue[queueIndex];
    if (!current) return false;
    this.#queue = replaceAt(this.#queue, queueIndex, this.#applyPatch(current, patch, now, false));
    this.#commit();
    return true;
  }

  public dismiss(id: string, reason: "user" | "auto" = "user"): boolean {
    const queueIndex = findIdx(this.#queue, id);
    if (queueIndex !== -1) {
      const target = this.#queue[queueIndex];
      this.#queue = withoutId(this.#queue, id);
      this.#commit();
      target?.onDismiss?.(target);
      return true;
    }

    const visibleIndex = findIdx(this.#toasts, id);
    const target = this.#toasts[visibleIndex];
    if (!target || target.status === "exiting") return false;

    this.#clearTimer(id);
    const exitingRecord: ToastRecord = {
      ...target,
      status: "exiting",
      updatedAt: this.#clock.now(),
    };

    if (this.#config.exitDuration <= 0) {
      this.#toasts = withoutId(this.#toasts, id);
      this.#promote();
    } else {
      this.#toasts = replaceAt(this.#toasts, visibleIndex, exitingRecord);
      this.#scheduleExit(id);
    }
    this.#commit();

    if (reason === "auto") exitingRecord.onAutoClose?.(exitingRecord);
    exitingRecord.onDismiss?.(exitingRecord);
    return true;
  }

  public dismissAll(): void {
    const queued = [...this.#queue];
    this.#queue = [];
    for (const q of queued) q.onDismiss?.(q);

    const active = this.#toasts.filter((t) => t.status !== "exiting");
    if (active.length === 0 && queued.length === 0) return;

    for (const item of active) this.#clearTimer(item.id);

    if (this.#config.exitDuration <= 0) {
      this.#toasts = [];
    } else {
      const now = this.#clock.now();
      this.#toasts = this.#toasts.map((t) => {
        if (t.status === "exiting") return t;
        this.#scheduleExit(t.id);
        return { ...t, status: "exiting", updatedAt: now };
      });
    }
    this.#commit();

    for (const item of active) item.onDismiss?.(item);
  }

  public pause(id: string, reason: PauseReason = "manual"): void {
    const index = findIdx(this.#toasts, id);
    const current = this.#toasts[index];
    if (
      !current ||
      current.status === "exiting" ||
      (reason === "hover" && !current.pauseOnHover) ||
      (reason === "focus" && !current.pauseOnFocus) ||
      current.pauseReasons.has(reason)
    ) {
      return;
    }

    const nextReasons = new Set(current.pauseReasons).add(reason);
    const timer = this.#autoTimers.get(id);
    this.#toasts = replaceAt(this.#toasts, index, {
      ...current,
      paused: true,
      pauseReasons: nextReasons,
      remainingTime: timer ? timer.pause() : current.remainingTime,
      startedAt: null,
    });
    this.#commit();
  }

  public resume(id: string, reason: PauseReason = "manual"): void {
    const index = findIdx(this.#toasts, id);
    const current = this.#toasts[index];
    if (!current || current.status === "exiting" || !current.pauseReasons.has(reason)) return;

    const nextReasons = new Set(current.pauseReasons);
    nextReasons.delete(reason);
    const stillPaused = nextReasons.size > 0;

    this.#toasts = replaceAt(this.#toasts, index, {
      ...current,
      paused: stillPaused,
      pauseReasons: nextReasons,
      startedAt: !stillPaused && isFiniteDuration(current.duration) ? this.#clock.now() : null,
    });
    this.#commit();

    if (!stillPaused) this.#autoTimers.get(id)?.resume();
  }

  public pauseAll(reason: PauseReason = "manual"): void {
    for (const item of this.#toasts) {
      if (item.status !== "exiting") this.pause(item.id, reason);
    }
  }

  public resumeAll(reason: PauseReason = "manual"): void {
    for (const item of this.#toasts) {
      if (item.status !== "exiting") this.resume(item.id, reason);
    }
  }

  public getRemainingTime(id: string): number {
    return this.#autoTimers.get(id)?.getRemaining() ?? this.#findActive(id)?.remainingTime ?? 0;
  }

  public removeImmediately(id: string): void {
    this.#clearTimer(id);
    this.#clearExit(id);
    const prevLen = this.#toasts.length;
    const prevQueueLen = this.#queue.length;
    this.#toasts = withoutId(this.#toasts, id);
    this.#queue = withoutId(this.#queue, id);
    if (this.#toasts.length !== prevLen) this.#promote();
    if (this.#toasts.length !== prevLen || this.#queue.length !== prevQueueLen) this.#commit();
  }

  public clear(): void {
    for (const timer of this.#autoTimers.values()) timer.clear();
    this.#autoTimers.clear();
    for (const handle of this.#exitTimers.values()) clearTimeout(handle);
    this.#exitTimers.clear();

    if (this.#toasts.length > 0 || this.#queue.length > 0) {
      this.#toasts = [];
      this.#queue = [];
      this.#commit();
    }
  }

  public destroy(): void {
    this.clear();
    this.#listeners.clear();
  }

  #applyPatch(
    current: ToastRecord,
    patch: ToastUpdateOptions,
    now: number,
    isVisible: boolean,
  ): ToastRecord {
    const nextVariant = patch.variant ?? current.variant;
    const wasLoading = current.variant === "loading";
    const leftLoading = wasLoading && nextVariant !== "loading";

    const nextDuration =
      patch.duration !== undefined
        ? resolveDuration(nextVariant, patch.duration, this.#config.defaultDuration)
        : leftLoading
          ? resolveDuration(
              nextVariant,
              resolveVariantDefaults(this.#config.toastOptions, nextVariant).duration,
              this.#config.defaultDuration,
            )
          : nextVariant === "loading" && !wasLoading
            ? Number.POSITIVE_INFINITY
            : current.duration;

    const finite = isFiniteDuration(nextDuration);
    const durationChanged = nextDuration !== current.duration;
    const timerReset = durationChanged || patch.duration !== undefined || leftLoading;

    return {
      ...current,
      ...pickDefined(patch),
      variant: nextVariant,
      duration: nextDuration,
      remainingTime: timerReset ? nextDuration : current.remainingTime,
      startedAt: isVisible && timerReset && finite && !current.paused ? now : current.startedAt,
      timerRevision: timerReset ? current.timerRevision + 1 : current.timerRevision,
      updatedAt: now,
      showProgress:
        patch.showProgress ??
        (durationChanged ? finite && nextVariant !== "loading" : current.showProgress),
      classNames:
        patch.classNames !== undefined
          ? mergeClassNames(current.classNames, patch.classNames)
          : current.classNames,
      role: resolveRole(nextVariant, patch.role ?? (patch.variant ? undefined : current.role)),
      dedupeKey:
        patch.dedupeKey ??
        (patch.title !== undefined || patch.description !== undefined || patch.variant !== undefined
          ? computeDedupeKey(
              nextVariant,
              patch.title !== undefined ? patch.title : current.title,
              patch.description !== undefined ? patch.description : current.description,
              current.dedupeKey,
            )
          : current.dedupeKey),
    };
  }

  #bumpDuplicate(id: string, now: number, options: ToastOptions): void {
    const visibleIndex = findIdx(this.#toasts, id);
    if (visibleIndex !== -1) {
      const current = this.#toasts[visibleIndex];
      if (!current) return;
      const nextDuration =
        options.duration !== undefined
          ? resolveDuration(current.variant, options.duration, this.#config.defaultDuration)
          : current.duration;
      const finite = isFiniteDuration(nextDuration);
      this.#toasts = replaceAt(this.#toasts, visibleIndex, {
        ...current,
        count: current.count + 1,
        duration: nextDuration,
        remainingTime: nextDuration,
        startedAt: finite && !current.paused ? now : null,
        timerRevision: finite ? current.timerRevision + 1 : current.timerRevision,
        updatedAt: now,
      });
      if (finite) this.#startTimer(id, nextDuration, !current.paused);
      this.#commit();
      return;
    }

    const queueIndex = findIdx(this.#queue, id);
    const current = this.#queue[queueIndex];
    if (current) {
      this.#queue = replaceAt(this.#queue, queueIndex, {
        ...current,
        count: current.count + 1,
        updatedAt: now,
      });
      this.#commit();
    }
  }

  #startTimer(id: string, duration: number, autoStart = true): void {
    this.#clearTimer(id);
    const timer = new PauseableTimer(
      duration,
      () => {
        this.#autoTimers.delete(id);
        this.dismiss(id, "auto");
      },
      this.#clock,
    );
    this.#autoTimers.set(id, timer);
    if (autoStart) timer.start();
  }

  #clearTimer(id: string): void {
    const timer = this.#autoTimers.get(id);
    if (timer) {
      timer.clear();
      this.#autoTimers.delete(id);
    }
  }

  #scheduleExit(id: string): void {
    this.#clearExit(id);
    this.#exitTimers.set(
      id,
      setTimeout(() => {
        this.#exitTimers.delete(id);
        this.#toasts = withoutId(this.#toasts, id);
        this.#promote();
        this.#commit();
      }, this.#config.exitDuration),
    );
  }

  #clearExit(id: string): void {
    const handle = this.#exitTimers.get(id);
    if (handle !== undefined) {
      clearTimeout(handle);
      this.#exitTimers.delete(id);
    }
  }

  #promote(): boolean {
    const maxVisible = Math.max(1, this.#config.visibleToasts);
    let promoted = false;
    while (this.#countActiveVisible() < maxVisible && this.#queue.length > 0) {
      const next = this.#queue[0];
      if (!next) break;
      this.#queue = this.#queue.slice(1);
      const now = this.#clock.now();
      const finite = isFiniteDuration(next.duration);
      this.#toasts = [
        ...this.#toasts,
        {
          ...next,
          status: "visible",
          startedAt: finite ? now : null,
          remainingTime: next.duration,
          updatedAt: now,
        },
      ];
      if (finite) this.#startTimer(next.id, next.duration);
      promoted = true;
    }
    return promoted;
  }

  #countActiveVisible(): number {
    return this.#toasts.filter((t) => t.status !== "exiting").length;
  }

  #findActive(id: string): ToastRecord | undefined {
    return (
      this.#toasts.find((t) => t.id === id && t.status !== "exiting") ??
      this.#queue.find((t) => t.id === id)
    );
  }

  #commit(): void {
    this.#snapshot = Object.freeze({
      toasts: Object.freeze([...this.#toasts]),
      queue: Object.freeze([...this.#queue]),
    });
    for (const listener of this.#listeners) listener();
  }
}

export function createToastStore(
  initialConfig?: Partial<ToastStoreConfig>,
  clock?: Clock,
): ToastStore {
  return new ToastStore(initialConfig, clock);
}

export const defaultToastStore: ToastStore = /* @__PURE__ */ createToastStore();
