import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PauseableTimer } from "../../src/core/timer.js";

describe("PauseableTimer", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("fires onComplete after the specified duration", () => {
    const onComplete = vi.fn();
    const timer = new PauseableTimer(3000, onComplete);
    timer.start();

    vi.advanceTimersByTime(2999);
    expect(onComplete).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(timer.getRemaining()).toBe(0);
  });

  it("accurately preserves remaining time across pause and resume cycles", () => {
    const onComplete = vi.fn();
    const timer = new PauseableTimer(4000, onComplete);
    timer.start();

    vi.advanceTimersByTime(1500);
    const remaining = timer.pause();
    expect(remaining).toBe(2500);
    expect(timer.isPaused()).toBe(true);

    // Waiting while paused should not trigger completion.
    vi.advanceTimersByTime(10000);
    expect(onComplete).not.toHaveBeenCalled();
    expect(timer.getRemaining()).toBe(2500);

    timer.resume();
    expect(timer.isPaused()).toBe(false);

    vi.advanceTimersByTime(2499);
    expect(onComplete).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("resets cleanly to a new duration", () => {
    const onComplete = vi.fn();
    const timer = new PauseableTimer(2000, onComplete);
    timer.start();

    vi.advanceTimersByTime(1500);
    timer.reset(5000);

    vi.advanceTimersByTime(2000);
    expect(onComplete).not.toHaveBeenCalled();
    expect(timer.getRemaining()).toBe(3000);

    vi.advanceTimersByTime(3000);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("does not fire after clear()", () => {
    const onComplete = vi.fn();
    const timer = new PauseableTimer(1000, onComplete);
    timer.start();
    timer.clear();

    vi.advanceTimersByTime(5000);
    expect(onComplete).not.toHaveBeenCalled();
    expect(timer.isRunning()).toBe(false);
  });
});
