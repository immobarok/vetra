export interface Clock {
  now: () => number;
}

const defaultClock: Clock = {
  now: () => Date.now(),
};

export class PauseableTimer {
  private readonly onComplete: () => void;
  private readonly clock: Clock;
  private timerId: ReturnType<typeof setTimeout> | null = null;
  private duration: number;
  private remaining: number;
  private startedAt: number | null = null;
  private paused = false;
  private completed = false;

  constructor(duration: number, onComplete: () => void, clock: Clock = defaultClock) {
    this.duration = duration;
    this.remaining = duration;
    this.onComplete = onComplete;
    this.clock = clock;
  }

  public start(): void {
    if (this.completed || !Number.isFinite(this.remaining) || this.remaining <= 0) {
      return;
    }
    this.clearHandle();
    this.paused = false;
    this.startedAt = this.clock.now();
    this.timerId = setTimeout(() => {
      this.timerId = null;
      this.startedAt = null;
      this.remaining = 0;
      this.completed = true;
      this.onComplete();
    }, this.remaining);
  }

  public pause(): number {
    if (this.paused || this.completed) {
      return this.remaining;
    }
    this.clearHandle();
    if (this.startedAt !== null) {
      const elapsed = Math.max(0, this.clock.now() - this.startedAt);
      this.remaining = Math.max(0, this.remaining - elapsed);
      this.startedAt = null;
    }
    this.paused = true;
    return this.remaining;
  }

  public resume(): void {
    if (!this.paused || this.completed) {
      return;
    }
    if (this.remaining <= 0) {
      this.completed = true;
      this.paused = false;
      this.onComplete();
      return;
    }
    this.start();
  }

  public reset(newDuration: number, autoStart = true): void {
    this.clearHandle();
    this.duration = newDuration;
    this.remaining = newDuration;
    this.startedAt = null;
    this.paused = false;
    this.completed = false;
    if (autoStart && Number.isFinite(newDuration) && newDuration > 0) {
      this.start();
    }
  }

  public getRemaining(): number {
    if (this.completed) {
      return 0;
    }
    if (!this.paused && this.startedAt !== null) {
      const elapsed = Math.max(0, this.clock.now() - this.startedAt);
      return Math.max(0, this.remaining - elapsed);
    }
    return this.remaining;
  }

  public getDuration(): number {
    return this.duration;
  }

  public isPaused(): boolean {
    return this.paused;
  }

  public isRunning(): boolean {
    return this.timerId !== null;
  }

  public clear(): void {
    this.clearHandle();
    this.startedAt = null;
    this.completed = true;
  }

  private clearHandle(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}
