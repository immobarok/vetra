import { DEFAULT_EXIT_DURATION_MS } from "../animations/index.js";
import type {
  PauseReason,
  ToastOptions,
  ToastRecord,
  ToastStoreConfig,
  ToastStoreSnapshot,
  ToastUpdateOptions,
  ToastVariant,
} from "../types/index.js";
import { generateToastId } from "../utils/id.js";
import { isFiniteDuration } from "../utils/merge.js";
import { type Clock, PauseableTimer } from "./timer.js";

export type StoreListener = () => void;

const DEFAULT_CONFIG: ToastStoreConfig = {
  defaultDuration: 4000,
  visibleToasts: 4,
  exitDuration: DEFAULT_EXIT_DURATION_MS,
  preventDuplicates: false,
};

export const EMPTY_SNAPSHOT: ToastStoreSnapshot = Object.freeze({
  toasts: Object.freeze([]),
  queue: Object.freeze([]),
});

function resolveRole(variant: ToastVariant, explicit?: "status" | "alert"): "status" | "alert" {
  if (explicit) {
    return explicit;
  }
  return variant === "error" || variant === "warning" ? "alert" : "status";
}

function resolveDuration(
  variant: ToastVariant,
  explicitDuration: number | undefined,
  defaultDuration: number,
): number {
  if (explicitDuration !== undefined) {
    return explicitDuration <= 0 ? Number.POSITIVE_INFINITY : explicitDuration;
  }
  if (variant === "loading") {
    return Number.POSITIVE_INFINITY;
  }
  return defaultDuration <= 0 ? Number.POSITIVE_INFINITY : defaultDuration;
}

function computeDedupeKey(
  variant: ToastVariant,
  title: unknown,
  description: unknown,
  explicitKey?: string,
): string | undefined {
  if (explicitKey) {
    return explicitKey;
  }
  const titleStr = typeof title === "string" || typeof title === "number" ? String(title) : "";
  const descStr =
    typeof description === "string" || typeof description === "number" ? String(description) : "";
  if (!titleStr && !descStr) {
    return undefined;
  }
  return `${variant}::${titleStr}::${descStr}`;
}

export class ToastStore {
  private toasts: ToastRecord[] = [];
  private queue: ToastRecord[] = [];
  private snapshot: ToastStoreSnapshot = EMPTY_SNAPSHOT;
  private config: ToastStoreConfig;
  private readonly listeners = new Set<StoreListener>();
  private readonly autoCloseTimers = new Map<string, PauseableTimer>();
  private readonly exitTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly clock: Clock;

  constructor(initialConfig?: Partial<ToastStoreConfig>, clock: Clock = { now: () => Date.now() }) {
    this.config = { ...DEFAULT_CONFIG, ...initialConfig };
    this.clock = clock;
  }

  public configure(next: Partial<ToastStoreConfig>): void {
    const prevVisible = this.config.visibleToasts;
    this.config = {
      ...this.config,
      ...next,
    };
    if (this.config.visibleToasts > prevVisible && this.queue.length > 0) {
      this.promoteFromQueue();
    }
  }

  public getConfig(): Readonly<ToastStoreConfig> {
    return this.config;
  }

  public subscribe = (listener: StoreListener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public getSnapshot = (): ToastStoreSnapshot => {
    return this.snapshot;
  };

  public getServerSnapshot = (): ToastStoreSnapshot => {
    return EMPTY_SNAPSHOT;
  };

  public add(options: ToastOptions): string {
    const now = this.clock.now();
    const variant: ToastVariant = options.variant ?? (options.customRender ? "custom" : "default");

    // 1. Upsert if explicit id matches an active non-exiting toast.
    if (options.id) {
      const existing = this.findActive(options.id);
      if (existing) {
        this.update(options.id, options);
        return options.id;
      }
    }

    // 2. Duplicate prevention if enabled globally, per-toast, or via explicit dedupeKey.
    const shouldDedupe =
      options.dedupe ?? (options.dedupeKey !== undefined ? true : this.config.preventDuplicates);
    const dedupeKey = computeDedupeKey(
      variant,
      options.title,
      options.description,
      options.dedupeKey,
    );

    if (shouldDedupe && dedupeKey) {
      const duplicate = this.findByDedupeKey(dedupeKey);
      if (duplicate) {
        this.bumpDuplicate(duplicate.id, now, options);
        return duplicate.id;
      }
    }

    const id = options.id ?? generateToastId();
    const duration = resolveDuration(variant, options.duration, this.config.defaultDuration);
    const finite = isFiniteDuration(duration);
    const showProgress = options.showProgress ?? (finite && variant !== "loading");

    const record: ToastRecord = {
      id,
      variant,
      title: options.title,
      description: options.description,
      position: options.position,
      duration,
      remainingTime: duration,
      startedAt: null,
      paused: false,
      pauseReasons: new Set<PauseReason>(),
      status: "visible",
      createdAt: now,
      updatedAt: now,
      dismissible: options.dismissible ?? true,
      showProgress,
      pauseOnHover: options.pauseOnHover ?? true,
      pauseOnFocus: options.pauseOnFocus ?? true,
      swipeToDismiss: options.swipeToDismiss ?? true,
      icon: options.icon,
      action: options.action,
      cancel: options.cancel,
      className: options.className,
      style: options.style,
      ariaLabel: options.ariaLabel,
      role: resolveRole(variant, options.role),
      dedupeKey,
      count: 1,
      onDismiss: options.onDismiss,
      onAutoClose: options.onAutoClose,
      customRender: options.customRender,
    };

    const activeVisibleCount = this.countActiveVisible();
    if (activeVisibleCount < Math.max(1, this.config.visibleToasts)) {
      const startedRecord: ToastRecord = finite ? { ...record, startedAt: now } : record;
      this.toasts = [...this.toasts, startedRecord];
      if (finite) {
        this.startAutoCloseTimer(startedRecord.id, duration);
      }
    } else {
      this.queue = [...this.queue, record];
    }

    this.commit();
    return id;
  }

  public update(id: string, patch: ToastUpdateOptions): boolean {
    const now = this.clock.now();
    const visibleIndex = this.toasts.findIndex((t) => t.id === id);

    if (visibleIndex !== -1) {
      const current = this.toasts[visibleIndex];
      if (!current || current.status === "exiting") {
        return false;
      }
      const next = this.applyPatch(current, patch, now, true);
      const updatedList = [...this.toasts];
      updatedList[visibleIndex] = next;
      this.toasts = updatedList;

      this.syncTimerAfterUpdate(current, next, patch);
      this.commit();
      return true;
    }

    const queueIndex = this.queue.findIndex((t) => t.id === id);
    if (queueIndex !== -1) {
      const current = this.queue[queueIndex];
      if (!current) {
        return false;
      }
      const next = this.applyPatch(current, patch, now, false);
      const updatedQueue = [...this.queue];
      updatedQueue[queueIndex] = next;
      this.queue = updatedQueue;
      this.commit();
      return true;
    }

    return false;
  }

  public dismiss(id: string, reason: "user" | "auto" = "user"): boolean {
    // Check queue first.
    const queueIndex = this.queue.findIndex((t) => t.id === id);
    if (queueIndex !== -1) {
      const target = this.queue[queueIndex];
      this.queue = this.queue.filter((t) => t.id !== id);
      this.commit();
      if (target) {
        target.onDismiss?.(target);
      }
      return true;
    }

    const visibleIndex = this.toasts.findIndex((t) => t.id === id);
    if (visibleIndex === -1) {
      return false;
    }

    const target = this.toasts[visibleIndex];
    if (!target || target.status === "exiting") {
      return false;
    }

    this.clearAutoCloseTimer(id);

    const exitingRecord: ToastRecord = {
      ...target,
      status: "exiting",
      updatedAt: this.clock.now(),
    };

    if (this.config.exitDuration <= 0) {
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.promoteFromQueueInternal();
      this.commit();
    } else {
      const updated = [...this.toasts];
      updated[visibleIndex] = exitingRecord;
      this.toasts = updated;
      this.scheduleExitRemoval(id);
      this.commit();
    }

    if (reason === "auto") {
      exitingRecord.onAutoClose?.(exitingRecord);
    }
    exitingRecord.onDismiss?.(exitingRecord);
    return true;
  }

  public dismissAll(): void {
    const queued = [...this.queue];
    this.queue = [];

    for (const q of queued) {
      q.onDismiss?.(q);
    }

    const active = this.toasts.filter((t) => t.status !== "exiting");
    if (active.length === 0 && queued.length === 0) {
      return;
    }

    for (const item of active) {
      this.clearAutoCloseTimer(item.id);
    }

    if (this.config.exitDuration <= 0) {
      this.toasts = [];
      this.commit();
    } else {
      const now = this.clock.now();
      this.toasts = this.toasts.map((t) => {
        if (t.status === "exiting") {
          return t;
        }
        this.scheduleExitRemoval(t.id);
        return { ...t, status: "exiting", updatedAt: now };
      });
      this.commit();
    }

    for (const item of active) {
      item.onDismiss?.(item);
    }
  }

  public pause(id: string, reason: PauseReason = "manual"): void {
    const index = this.toasts.findIndex((t) => t.id === id);
    if (index === -1) {
      return;
    }
    const current = this.toasts[index];
    if (!current || current.status === "exiting") {
      return;
    }
    if (reason === "hover" && !current.pauseOnHover) {
      return;
    }
    if (reason === "focus" && !current.pauseOnFocus) {
      return;
    }
    if (current.pauseReasons.has(reason)) {
      return;
    }

    const nextReasons = new Set(current.pauseReasons);
    nextReasons.add(reason);

    const timer = this.autoCloseTimers.get(id);
    const remainingTime = timer ? timer.pause() : current.remainingTime;

    const updated = [...this.toasts];
    updated[index] = {
      ...current,
      paused: true,
      pauseReasons: nextReasons,
      remainingTime,
      startedAt: null,
    };
    this.toasts = updated;
    this.commit();
  }

  public resume(id: string, reason: PauseReason = "manual"): void {
    const index = this.toasts.findIndex((t) => t.id === id);
    if (index === -1) {
      return;
    }
    const current = this.toasts[index];
    if (!current || current.status === "exiting" || !current.pauseReasons.has(reason)) {
      return;
    }

    const nextReasons = new Set(current.pauseReasons);
    nextReasons.delete(reason);

    const stillPaused = nextReasons.size > 0;
    const now = this.clock.now();

    const updated = [...this.toasts];
    updated[index] = {
      ...current,
      paused: stillPaused,
      pauseReasons: nextReasons,
      startedAt: !stillPaused && isFiniteDuration(current.duration) ? now : null,
    };
    this.toasts = updated;
    this.commit();

    if (!stillPaused) {
      const timer = this.autoCloseTimers.get(id);
      timer?.resume();
    }
  }

  public pauseAll(reason: PauseReason = "manual"): void {
    for (const item of this.toasts) {
      if (item.status !== "exiting") {
        this.pause(item.id, reason);
      }
    }
  }

  public resumeAll(reason: PauseReason = "manual"): void {
    for (const item of this.toasts) {
      if (item.status !== "exiting") {
        this.resume(item.id, reason);
      }
    }
  }

  public getRemainingTime(id: string): number {
    const timer = this.autoCloseTimers.get(id);
    if (timer) {
      return timer.getRemaining();
    }
    const found = this.findActive(id);
    return found ? found.remainingTime : 0;
  }

  public removeImmediately(id: string): void {
    this.clearAutoCloseTimer(id);
    this.clearExitTimer(id);
    const prevLen = this.toasts.length;
    const prevQueueLen = this.queue.length;
    this.toasts = this.toasts.filter((t) => t.id !== id);
    this.queue = this.queue.filter((t) => t.id !== id);
    if (this.toasts.length !== prevLen) {
      this.promoteFromQueueInternal();
    }
    if (this.toasts.length !== prevLen || this.queue.length !== prevQueueLen) {
      this.commit();
    }
  }

  public clear(): void {
    for (const timer of this.autoCloseTimers.values()) {
      timer.clear();
    }
    this.autoCloseTimers.clear();

    for (const handle of this.exitTimers.values()) {
      clearTimeout(handle);
    }
    this.exitTimers.clear();

    if (this.toasts.length > 0 || this.queue.length > 0) {
      this.toasts = [];
      this.queue = [];
      this.commit();
    }
  }

  public destroy(): void {
    this.clear();
    this.listeners.clear();
  }

  private applyPatch(
    current: ToastRecord,
    patch: ToastUpdateOptions,
    now: number,
    isVisible: boolean,
  ): ToastRecord {
    const nextVariant = patch.variant ?? current.variant;
    const wasLoading = current.variant === "loading";
    const leftLoading = wasLoading && nextVariant !== "loading";

    let nextDuration = current.duration;
    if (patch.duration !== undefined) {
      nextDuration = patch.duration <= 0 ? Number.POSITIVE_INFINITY : patch.duration;
    } else if (leftLoading) {
      nextDuration =
        this.config.defaultDuration <= 0 ? Number.POSITIVE_INFINITY : this.config.defaultDuration;
    } else if (nextVariant === "loading" && !wasLoading) {
      nextDuration = Number.POSITIVE_INFINITY;
    }

    const finite = isFiniteDuration(nextDuration);
    const durationChanged = nextDuration !== current.duration;
    const nextShowProgress =
      patch.showProgress ?? (durationChanged ? finite && nextVariant !== "loading" : current.showProgress);

    const nextDedupeKey =
      patch.dedupeKey ??
      (patch.title !== undefined || patch.description !== undefined || patch.variant !== undefined
        ? computeDedupeKey(
            nextVariant,
            patch.title !== undefined ? patch.title : current.title,
            patch.description !== undefined ? patch.description : current.description,
            current.dedupeKey,
          )
        : current.dedupeKey);

    return {
      ...current,
      variant: nextVariant,
      title: patch.title !== undefined ? patch.title : current.title,
      description: patch.description !== undefined ? patch.description : current.description,
      position: patch.position !== undefined ? patch.position : current.position,
      duration: nextDuration,
      remainingTime: durationChanged ? nextDuration : current.remainingTime,
      startedAt:
        isVisible && durationChanged && finite && !current.paused ? now : current.startedAt,
      updatedAt: now,
      dismissible: patch.dismissible ?? current.dismissible,
      showProgress: nextShowProgress,
      pauseOnHover: patch.pauseOnHover ?? current.pauseOnHover,
      pauseOnFocus: patch.pauseOnFocus ?? current.pauseOnFocus,
      swipeToDismiss: patch.swipeToDismiss ?? current.swipeToDismiss,
      icon: patch.icon !== undefined ? patch.icon : current.icon,
      action: patch.action !== undefined ? patch.action : current.action,
      cancel: patch.cancel !== undefined ? patch.cancel : current.cancel,
      className: patch.className !== undefined ? patch.className : current.className,
      style: patch.style !== undefined ? patch.style : current.style,
      ariaLabel: patch.ariaLabel !== undefined ? patch.ariaLabel : current.ariaLabel,
      role: resolveRole(nextVariant, patch.role ?? (patch.variant ? undefined : current.role)),
      dedupeKey: nextDedupeKey,
      onDismiss: patch.onDismiss !== undefined ? patch.onDismiss : current.onDismiss,
      onAutoClose: patch.onAutoClose !== undefined ? patch.onAutoClose : current.onAutoClose,
      customRender: patch.customRender !== undefined ? patch.customRender : current.customRender,
    };
  }

  private syncTimerAfterUpdate(
    prev: ToastRecord,
    next: ToastRecord,
    patch: ToastUpdateOptions,
  ): void {
    const durationChanged =
      prev.duration !== next.duration ||
      patch.duration !== undefined ||
      (prev.variant === "loading" && next.variant !== "loading");

    if (!durationChanged) {
      return;
    }

    this.clearAutoCloseTimer(next.id);
    if (isFiniteDuration(next.duration)) {
      this.startAutoCloseTimer(next.id, next.duration, !next.paused);
    }
  }

  private bumpDuplicate(id: string, now: number, options: ToastOptions): void {
    const visibleIndex = this.toasts.findIndex((t) => t.id === id);
    if (visibleIndex !== -1) {
      const current = this.toasts[visibleIndex];
      if (!current) {
        return;
      }
      const nextDuration =
        options.duration !== undefined
          ? resolveDuration(current.variant, options.duration, this.config.defaultDuration)
          : current.duration;
      const finite = isFiniteDuration(nextDuration);
      const updatedRecord: ToastRecord = {
        ...current,
        count: current.count + 1,
        duration: nextDuration,
        remainingTime: nextDuration,
        startedAt: finite && !current.paused ? now : null,
        updatedAt: now,
      };
      const updated = [...this.toasts];
      updated[visibleIndex] = updatedRecord;
      this.toasts = updated;

      if (finite) {
        this.clearAutoCloseTimer(id);
        this.startAutoCloseTimer(id, nextDuration, !current.paused);
      }
      this.commit();
      return;
    }

    const queueIndex = this.queue.findIndex((t) => t.id === id);
    if (queueIndex !== -1) {
      const current = this.queue[queueIndex];
      if (!current) {
        return;
      }
      const updatedQueue = [...this.queue];
      updatedQueue[queueIndex] = {
        ...current,
        count: current.count + 1,
        updatedAt: now,
      };
      this.queue = updatedQueue;
      this.commit();
    }
  }

  private startAutoCloseTimer(id: string, duration: number, autoStart = true): void {
    this.clearAutoCloseTimer(id);
    const timer = new PauseableTimer(
      duration,
      () => {
        this.autoCloseTimers.delete(id);
        this.dismiss(id, "auto");
      },
      this.clock,
    );
    this.autoCloseTimers.set(id, timer);
    if (autoStart) {
      timer.start();
    }
  }

  private clearAutoCloseTimer(id: string): void {
    const timer = this.autoCloseTimers.get(id);
    if (timer) {
      timer.clear();
      this.autoCloseTimers.delete(id);
    }
  }

  private scheduleExitRemoval(id: string): void {
    this.clearExitTimer(id);
    const handle = setTimeout(() => {
      this.exitTimers.delete(id);
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.promoteFromQueueInternal();
      this.commit();
    }, this.config.exitDuration);
    this.exitTimers.set(id, handle);
  }

  private clearExitTimer(id: string): void {
    const handle = this.exitTimers.get(id);
    if (handle !== undefined) {
      clearTimeout(handle);
      this.exitTimers.delete(id);
    }
  }

  private promoteFromQueue(): void {
    if (this.promoteFromQueueInternal()) {
      this.commit();
    }
  }

  private promoteFromQueueInternal(): boolean {
    const maxVisible = Math.max(1, this.config.visibleToasts);
    let promoted = false;
    while (this.countActiveVisible() < maxVisible && this.queue.length > 0) {
      const next = this.queue[0];
      if (!next) {
        break;
      }
      this.queue = this.queue.slice(1);
      const now = this.clock.now();
      const finite = isFiniteDuration(next.duration);
      const promotedRecord: ToastRecord = {
        ...next,
        status: "visible",
        startedAt: finite ? now : null,
        remainingTime: next.duration,
        updatedAt: now,
      };
      this.toasts = [...this.toasts, promotedRecord];
      if (finite) {
        this.startAutoCloseTimer(promotedRecord.id, promotedRecord.duration);
      }
      promoted = true;
    }
    return promoted;
  }

  private countActiveVisible(): number {
    let count = 0;
    for (const item of this.toasts) {
      if (item.status !== "exiting") {
        count += 1;
      }
    }
    return count;
  }

  private findActive(id: string): ToastRecord | undefined {
    const visible = this.toasts.find((t) => t.id === id && t.status !== "exiting");
    if (visible) {
      return visible;
    }
    return this.queue.find((t) => t.id === id);
  }

  private findByDedupeKey(dedupeKey: string): ToastRecord | undefined {
    const visible = this.toasts.find((t) => t.dedupeKey === dedupeKey && t.status !== "exiting");
    if (visible) {
      return visible;
    }
    return this.queue.find((t) => t.dedupeKey === dedupeKey);
  }

  private commit(): void {
    this.snapshot = Object.freeze({
      toasts: Object.freeze([...this.toasts]),
      queue: Object.freeze([...this.queue]),
    });
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export function createToastStore(
  config?: Partial<ToastStoreConfig>,
  clock?: Clock,
): ToastStore {
  return new ToastStore(config, clock);
}

export const defaultToastStore = createToastStore();
