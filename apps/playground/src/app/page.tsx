"use client";

import { useRef, useState } from "react";
import { Toaster, type ToastPosition, type ToastTheme, toast } from "vetra-toast";

const POSITIONS: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const THEMES: ToastTheme[] = ["dark", "light", "system"];

export default function PlaygroundPage() {
  const [position, setPosition] = useState<ToastPosition>("top-right");
  const [theme, setTheme] = useState<ToastTheme>("dark");
  const [duration, setDuration] = useState<number>(4000);
  const [visibleToasts, setVisibleToasts] = useState<number>(4);
  const [expand, setExpand] = useState<boolean>(true);
  const [richColors, setRichColors] = useState<boolean>(false);
  const [showProgress, setShowProgress] = useState<boolean>(true);
  const [preventDuplicates, setPreventDuplicates] = useState<boolean>(false);
  const activeLoadingId = useRef<string | null>(null);

  const isLightBackdrop = theme === "light";

  const triggerPromise = (shouldFail: boolean) => {
    const task = new Promise<{ filename: string; sizeMb: number }>((resolve, reject) => {
      setTimeout(() => {
        if (shouldFail) {
          reject(new Error("Storage quota exceeded"));
        } else {
          resolve({ filename: "release-v1.0.tar.gz", sizeMb: 4.2 });
        }
      }, 900);
    });

    toast.promise(task, {
      loading: {
        title: "Uploading artifact...",
        description: "Encrypting and streaming chunks to edge storage.",
      },
      success: (res) => ({
        title: "Upload complete!",
        description: `${res.filename} (${res.sizeMb} MB) is now live.`,
      }),
      error: (err) => ({
        title: "Upload failed!",
        description: err instanceof Error ? err.message : "Unknown upload error.",
      }),
    });
  };

  const triggerUpdatableLoading = () => {
    const id = toast.loading("Compiling deployment...", {
      description: "Building production bundles across 3 regions.",
    });
    activeLoadingId.current = id;
  };

  const resolveUpdatableLoading = () => {
    if (!activeLoadingId.current) {
      toast.info("Start a loading toast first to test toast.update()");
      return;
    }
    toast.update(activeLoadingId.current, {
      variant: "success",
      title: "Deployment verified!",
      description: "All health checks passed with 0 warnings.",
    });
    activeLoadingId.current = null;
  };

  const triggerQueueBurst = () => {
    for (let i = 1; i <= 6; i += 1) {
      toast.info(`Queued notification #${i}`, {
        description: `Automatically promoted when a slot frees up (limit: ${visibleToasts}).`,
        duration: 2600,
      });
    }
  };

  const triggerCustomToast = () => {
    toast.custom(
      ({ dismiss }) => (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-violet-500 text-sm font-bold text-white shadow-lg">
              VT
            </div>
            <div>
              <p className="text-sm font-semibold">Custom Glass Component</p>
              <p className="text-xs opacity-75">Rendered via toast.custom() with full controls.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium hover:bg-white/25"
          >
            Got it
          </button>
        </div>
      ),
      { duration: 6000 },
    );
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isLightBackdrop ? "playground-aurora-light text-slate-900" : "playground-aurora text-slate-100"
      }`}
    >
      <Toaster
        position={position}
        theme={theme}
        duration={duration}
        visibleToasts={visibleToasts}
        expand={expand}
        richColors={richColors}
        showProgress={showProgress}
        preventDuplicates={preventDuplicates}
      />

      <main className="mx-auto max-w-5xl px-6 py-14">
        <header className="mb-12 flex flex-col gap-4">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-sky-400">
            <span>vetra-toast v1.0</span>
            <span>•</span>
            <span>Next.js 16 + React 19</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Vetra Toast Playground
          </h1>
          <p
            className={`max-w-2xl text-base leading-relaxed ${
              isLightBackdrop ? "text-slate-600" : "text-slate-300"
            }`}
          >
            Frosted glassmorphism toast notifications crafted for modern React and Next.js
            applications. Trigger variants, inspect live stacking, hover or focus to pause, press{" "}
            <kbd className="rounded border border-current/25 px-1.5 py-0.5 text-xs">Esc</kbd> or
            swipe cards to dismiss.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Trigger Controls */}
          <section
            aria-label="Notification triggers"
            className={`rounded-3xl border p-6 backdrop-blur-xl lg:col-span-7 ${
              isLightBackdrop
                ? "border-slate-900/10 bg-white/60 shadow-xl shadow-slate-900/5"
                : "border-white/10 bg-white/[0.04] shadow-2xl shadow-black/40"
            }`}
          >
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider opacity-70">
              Notification Variants
            </h2>
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() =>
                  toast.success("Profile updated!", {
                    description: "Your workspace preferences have been synced.",
                  })
                }
                className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/25"
              >
                Success
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.error("Something went wrong!", {
                    description: "Unable to connect to the edge database.",
                  })
                }
                className="rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/25"
              >
                Error
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.warning("Session expiring!", {
                    description: "Re-authenticate within 2 minutes to stay signed in.",
                  })
                }
                className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-4 py-2.5 text-sm font-semibold text-amber-400 transition hover:bg-amber-500/25"
              >
                Warning
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.info("New update available!", {
                    description: "Vetra Toast 1.0 ships native CSS glass tokens.",
                  })
                }
                className="rounded-xl border border-sky-400/30 bg-sky-500/15 px-4 py-2.5 text-sm font-semibold text-sky-400 transition hover:bg-sky-500/25"
              >
                Info
              </button>
              <button
                type="button"
                onClick={triggerUpdatableLoading}
                className="rounded-xl border border-violet-400/30 bg-violet-500/15 px-4 py-2.5 text-sm font-semibold text-violet-400 transition hover:bg-violet-500/25"
              >
                Loading
              </button>
              <button
                type="button"
                onClick={resolveUpdatableLoading}
                className="rounded-xl border border-current/15 bg-current/5 px-4 py-2.5 text-sm font-semibold transition hover:bg-current/10"
              >
                Update Loading
              </button>
            </div>

            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider opacity-70">
              Advanced Capabilities
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => triggerPromise(false)}
                className="rounded-xl border border-current/15 bg-current/5 px-4 py-2.5 text-left text-sm font-medium transition hover:bg-current/10"
              >
                Promise (Success)
              </button>
              <button
                type="button"
                onClick={() => triggerPromise(true)}
                className="rounded-xl border border-current/15 bg-current/5 px-4 py-2.5 text-left text-sm font-medium transition hover:bg-current/10"
              >
                Promise (Error)
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.warning("Archive repository?", {
                    description: "Members will lose write access immediately.",
                    action: {
                      label: "Undo",
                      onClick: () => toast.success("Archive undone!"),
                    },
                    cancel: {
                      label: "Dismiss",
                      onClick: () => toast.dismissAll(),
                    },
                  })
                }
                className="rounded-xl border border-current/15 bg-current/5 px-4 py-2.5 text-left text-sm font-medium transition hover:bg-current/10"
              >
                Action &amp; Cancel Buttons
              </button>
              <button
                type="button"
                onClick={triggerCustomToast}
                className="rounded-xl border border-current/15 bg-current/5 px-4 py-2.5 text-left text-sm font-medium transition hover:bg-current/10"
              >
                Custom React Content
              </button>
              <button
                type="button"
                onClick={triggerQueueBurst}
                className="rounded-xl border border-current/15 bg-current/5 px-4 py-2.5 text-left text-sm font-medium transition hover:bg-current/10"
              >
                Queue Burst (6 Toasts)
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.info("Duplicate check", {
                    description: "Repeated clicks increment the badge when dedupe is enabled.",
                    dedupe: true,
                    dedupeKey: "demo-dedupe",
                  })
                }
                className="rounded-xl border border-current/15 bg-current/5 px-4 py-2.5 text-left text-sm font-medium transition hover:bg-current/10"
              >
                Deduplicated Toast
              </button>
              <button
                type="button"
                onClick={() => toast.dismissAll()}
                className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-2.5 text-left text-sm font-semibold text-rose-400 transition hover:bg-rose-500/20 sm:col-span-2"
              >
                Dismiss All Notifications
              </button>
            </div>
          </section>

          {/* Configuration Panel */}
          <section
            aria-label="Toaster configuration"
            className={`rounded-3xl border p-6 backdrop-blur-xl lg:col-span-5 ${
              isLightBackdrop
                ? "border-slate-900/10 bg-white/60 shadow-xl shadow-slate-900/5"
                : "border-white/10 bg-white/[0.04] shadow-2xl shadow-black/40"
            }`}
          >
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider opacity-70">
              Position
            </h2>
            <div className="mb-6 grid grid-cols-3 gap-2">
              {POSITIONS.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setPosition(pos)}
                  aria-pressed={position === pos}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                    position === pos
                      ? "border-sky-400 bg-sky-500/20 text-sky-400"
                      : "border-current/15 bg-current/5 hover:bg-current/10"
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>

            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider opacity-70">
              Theme
            </h2>
            <div className="mb-6 grid grid-cols-3 gap-2">
              {THEMES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTheme(item)}
                  aria-pressed={theme === item}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition ${
                    theme === item
                      ? "border-sky-400 bg-sky-500/20 text-sky-400"
                      : "border-current/15 bg-current/5 hover:bg-current/10"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="mb-5 space-y-4">
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-75">
                Duration: {duration}ms
                <input
                  type="range"
                  min={1500}
                  max={10000}
                  step={500}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="mt-2 w-full accent-sky-400"
                />
              </label>

              <label className="block text-xs font-semibold uppercase tracking-wider opacity-75">
                Visible Toasts: {visibleToasts}
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={1}
                  value={visibleToasts}
                  onChange={(e) => setVisibleToasts(Number(e.target.value))}
                  className="mt-2 w-full accent-sky-400"
                />
              </label>
            </div>

            <div className="space-y-2.5 text-sm">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3.5 py-2.5">
                <span>Expand Stack</span>
                <input
                  type="checkbox"
                  checked={expand}
                  onChange={(e) => setExpand(e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3.5 py-2.5">
                <span>Rich Tinted Glass</span>
                <input
                  type="checkbox"
                  checked={richColors}
                  onChange={(e) => setRichColors(e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3.5 py-2.5">
                <span>Progress Indicator</span>
                <input
                  type="checkbox"
                  checked={showProgress}
                  onChange={(e) => setShowProgress(e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3.5 py-2.5">
                <span>Prevent Duplicates Globally</span>
                <input
                  type="checkbox"
                  checked={preventDuplicates}
                  onChange={(e) => setPreventDuplicates(e.target.checked)}
                  className="h-4 w-4 accent-sky-400"
                />
              </label>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
