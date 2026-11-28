import type { ToastVariant } from "../types/index.js";
import { isBrowser } from "./dom.js";

const SOUND_PATTERNS: Partial<Record<ToastVariant, readonly number[]>> = {
  success: [523.25, 659.25],
  error: [311.13, 246.94],
  warning: [440, 392],
  info: [587.33],
  loading: [493.88],
};

const HAPTIC_PATTERNS: Partial<Record<ToastVariant, number | number[]>> = {
  success: 18,
  error: [28, 36, 28],
  warning: [22, 28],
  loading: 10,
};

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (!isBrowser()) return null;
  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  try {
    if (!sharedAudioContext || sharedAudioContext.state === "closed") {
      sharedAudioContext = new AudioCtx();
    }
    return sharedAudioContext;
  } catch {
    return null;
  }
}

export function playToastSound(variant: ToastVariant): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    (SOUND_PATTERNS[variant] ?? [523.25]).forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.085;
      const end = start + 0.14;
      osc.type = variant === "error" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(1e-4, start);
      gain.gain.exponentialRampToValueAtTime(0.045, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, end);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(end + 0.01);
    });
  } catch {
    // Ignore autoplay policy or audio device errors silently.
  }
}

export function triggerToastHaptic(variant: ToastVariant): void {
  if (!isBrowser() || typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  try {
    navigator.vibrate(HAPTIC_PATTERNS[variant] ?? 12);
  } catch {
    // Ignore unsupported or blocked vibrate calls.
  }
}
