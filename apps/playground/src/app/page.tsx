"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  type ToastAnimationPreset,
  type ToastCloseButtonPosition,
  Toaster,
  type ToastGlassPreset,
  type ToastIconAnimationMode,
  type ToastPosition,
  type ToastProgressPosition,
  type ToastRadiusPreset,
  type ToastSize,
  type ToastTheme,
  toast,
} from "vetra-toast";
import { VetraHero3D } from "../components/VetraHero3D";

const POSITIONS: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const THEMES: ToastTheme[] = ["dark", "light", "system"];
const GLASS_PRESETS: ToastGlassPreset[] = ["subtle", "frosted", "crystal", "solid"];
const RADIUS_PRESETS: ToastRadiusPreset[] = ["sm", "md", "lg", "pill"];
const SIZE_PRESETS: ToastSize[] = ["compact", "default", "comfortable"];
const ANIMATION_PRESETS: ToastAnimationPreset[] = [
  "spring",
  "slide",
  "fade",
  "zoom",
  "bounce",
  "none",
];
const ICON_ANIMATIONS: ToastIconAnimationMode[] = ["default", "subtle", "none"];
const PROGRESS_POSITIONS: ToastProgressPosition[] = ["bottom", "top"];
const CLOSE_POSITIONS: ToastCloseButtonPosition[] = ["top-right", "top-left", "floating"];

type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

const INSTALL_COMMANDS: Record<PackageManager, string> = {
  npm: "npm install vetra-toast",
  pnpm: "pnpm add vetra-toast",
  yarn: "yarn add vetra-toast",
  bun: "bun add vetra-toast",
};

const PACKAGE_MANAGERS: PackageManager[] = ["npm", "pnpm", "yarn", "bun"];

export default function PlaygroundPage() {
  const [position, setPosition] = useState<ToastPosition>("top-right");
  const [theme, setTheme] = useState<ToastTheme>("dark");
  const [glass, setGlass] = useState<ToastGlassPreset>("frosted");
  const [radius, setRadius] = useState<ToastRadiusPreset>("md");
  const [size, setSize] = useState<ToastSize>("default");
  const [animation, setAnimation] = useState<ToastAnimationPreset>("bounce");
  const [iconAnimation, setIconAnimation] = useState<ToastIconAnimationMode>("default");
  const [progressPosition, setProgressPosition] = useState<ToastProgressPosition>("bottom");
  const [closeButtonPosition, setCloseButtonPosition] =
    useState<ToastCloseButtonPosition>("floating");
  const [showCloseOnHover, setShowCloseOnHover] = useState<boolean>(true);
  const [ambientGlow, setAmbientGlow] = useState<boolean>(true);
  const [sound, setSound] = useState<boolean>(true);
  const [haptic, setHaptic] = useState<boolean>(true);
  const [duration, setDuration] = useState<number>(4000);
  const [visibleToasts, setVisibleToasts] = useState<number>(4);
  const [expand, setExpand] = useState<boolean>(false);
  const [richColors, setRichColors] = useState<boolean>(false);
  const [showProgress, setShowProgress] = useState<boolean>(false);
  const [preventDuplicates, setPreventDuplicates] = useState<boolean>(false);
  const [pkgManager, setPkgManager] = useState<PackageManager>("npm");
  const [copied, setCopied] = useState<boolean>(false);
  const activeLoadingId = useRef<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isLightBackdrop = theme === "light";
  const installCommand = INSTALL_COMMANDS[pkgManager];

  const handleCopyInstall = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(installCommand);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = installCommand;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
      toast.success("Install command copied!", {
        description: installCommand,
      });
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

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
        isLightBackdrop
          ? "playground-aurora-light text-slate-900"
          : "playground-aurora text-slate-100"
      }`}
    >
      <Toaster
        position={position}
        theme={theme}
        glass={glass}
        radius={radius}
        size={size}
        ambientGlow={ambientGlow}
        animation={animation}
        iconAnimation={iconAnimation}
        progressPosition={progressPosition}
        closeButtonPosition={closeButtonPosition}
        showCloseOnHover={showCloseOnHover}
        sound={sound}
        haptic={haptic}
        duration={duration}
        visibleToasts={visibleToasts}
        expand={expand}
        richColors={richColors}
        showProgress={showProgress}
        preventDuplicates={preventDuplicates}
      />

      <main className="mx-auto max-w-6xl px-6 py-8">
        <VetraHero3D isLight={isLightBackdrop} />

        <header className="mb-10 flex flex-col items-center text-center">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl">
            Vetra Toast Playground
          </h1>
          <p
            className={`mt-1.5 max-w-lg text-sm ${
              isLightBackdrop ? "text-slate-600" : "text-slate-400"
            }`}
          >
            Glassmorphism notifications for React &amp; Next.js
          </p>
          <div
            className={`mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs ${
              isLightBackdrop ? "text-slate-500" : "text-slate-400"
            }`}
          >
            <span className="font-medium text-sky-400">v1.0</span>
            <span aria-hidden="true">•</span>
            <span>
              <kbd className="rounded border border-current/20 px-1.5 py-0.5 text-[11px]">
                Alt+T
              </kbd>{" "}
              focus
            </span>
            <span aria-hidden="true">•</span>
            <span>
              <kbd className="rounded border border-current/20 px-1.5 py-0.5 text-[11px]">Esc</kbd>{" "}
              or swipe to dismiss
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-400 shadow-lg shadow-sky-500/10 backdrop-blur-xl transition hover:border-sky-400/55 hover:bg-sky-500/25"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M3.5 4.5A2.5 2.5 0 0 1 6 2h9.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H6a2.5 2.5 0 0 0-2.5 2.5V4.5Z" />
                <path d="M3.5 16.5A2.5 2.5 0 0 1 6 14h10.5" />
              </svg>
              <span>Documentation</span>
            </Link>
            <a
              href="https://github.com/immobarok/vetra-toast"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold backdrop-blur-xl transition ${
                isLightBackdrop
                  ? "border-slate-900/12 bg-white/60 text-slate-700 hover:bg-white/90"
                  : "border-white/12 bg-white/[0.045] text-slate-200 hover:bg-white/10"
              }`}
            >
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          {/* Install Command Bar */}
          <div
            className={`mt-6 w-full max-w-md overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors ${
              isLightBackdrop
                ? "border-slate-900/10 bg-white/65 shadow-lg shadow-slate-900/5"
                : "border-white/12 bg-white/[0.045] shadow-xl shadow-black/35"
            }`}
          >
            <div
              className={`flex items-center justify-between border-b px-2 py-1.5 ${
                isLightBackdrop ? "border-slate-900/8" : "border-white/10"
              }`}
            >
              <div className="flex items-center gap-1" role="tablist" aria-label="Package manager">
                {PACKAGE_MANAGERS.map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    role="tab"
                    aria-selected={pkgManager === pm}
                    onClick={() => {
                      setPkgManager(pm);
                      setCopied(false);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                      pkgManager === pm
                        ? "bg-sky-500/20 text-sky-400"
                        : "opacity-65 hover:bg-current/5 hover:opacity-100"
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
              <a
                href="https://www.npmjs.com/package/vetra-toast"
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 text-[11px] font-medium opacity-60 transition hover:text-sky-400 hover:opacity-100"
              >
                npmjs ↗
              </a>
            </div>

            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
              <code className="truncate font-mono text-xs sm:text-sm">
                <span className="mr-2 select-none opacity-45">$</span>
                {installCommand}
              </code>
              <button
                type="button"
                onClick={handleCopyInstall}
                aria-label="Copy install command"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  copied
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-400"
                    : "border-current/15 bg-current/5 hover:bg-current/12"
                }`}
              >
                {copied ? (
                  <>
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <path
                        d="M3.5 8.5L6.5 11.5L12.5 4.8"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                      focusable="false"
                    >
                      <rect
                        x="5.5"
                        y="5.5"
                        width="7.5"
                        height="7.5"
                        rx="1.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M10.5 5.5V4C10.5 3.17 9.83 2.5 9 2.5H4C3.17 2.5 2.5 3.17 2.5 4V9C2.5 9.83 3.17 10.5 4 10.5H5.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Trigger Controls */}
          <section
            aria-label="Notification triggers"
            className={`rounded-3xl border p-6 backdrop-blur-xl lg:col-span-6 ${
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
                    description: "Vetra Toast 1.0 ships bespoke animated glass icons.",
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
            className={`rounded-3xl border p-6 backdrop-blur-xl lg:col-span-6 ${
              isLightBackdrop
                ? "border-slate-900/10 bg-white/60 shadow-xl shadow-slate-900/5"
                : "border-white/10 bg-white/[0.04] shadow-2xl shadow-black/40"
            }`}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider opacity-70">
                  Position
                </h2>
                <div className="grid grid-cols-2 gap-1.5">
                  {POSITIONS.map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => setPosition(pos)}
                      aria-pressed={position === pos}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                        position === pos
                          ? "border-sky-400 bg-sky-500/20 text-sky-400"
                          : "border-current/15 bg-current/5 hover:bg-current/10"
                      }`}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                    Theme
                  </h2>
                  <div className="grid grid-cols-3 gap-1.5">
                    {THEMES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTheme(item)}
                        aria-pressed={theme === item}
                        className={`rounded-lg border px-2 py-1.5 text-xs font-semibold capitalize transition ${
                          theme === item
                            ? "border-sky-400 bg-sky-500/20 text-sky-400"
                            : "border-current/15 bg-current/5 hover:bg-current/10"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                    Glass Style
                  </h2>
                  <div className="grid grid-cols-2 gap-1.5">
                    {GLASS_PRESETS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setGlass(item)}
                        aria-pressed={glass === item}
                        className={`rounded-lg border px-2 py-1.5 text-xs font-semibold capitalize transition ${
                          glass === item
                            ? "border-sky-400 bg-sky-500/20 text-sky-400"
                            : "border-current/15 bg-current/5 hover:bg-current/10"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                  Entrance Animation
                </h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {ANIMATION_PRESETS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setAnimation(item)}
                      aria-pressed={animation === item}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold capitalize transition ${
                        animation === item
                          ? "border-sky-400 bg-sky-500/20 text-sky-400"
                          : "border-current/15 bg-current/5 hover:bg-current/10"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                    Radius &amp; Size
                  </h2>
                  <div className="mb-1.5 grid grid-cols-4 gap-1.5">
                    {RADIUS_PRESETS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setRadius(item)}
                        aria-pressed={radius === item}
                        className={`rounded-lg border px-2 py-1 text-xs font-semibold uppercase transition ${
                          radius === item
                            ? "border-sky-400 bg-sky-500/20 text-sky-400"
                            : "border-current/15 bg-current/5 hover:bg-current/10"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {SIZE_PRESETS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSize(item)}
                        aria-pressed={size === item}
                        className={`rounded-lg border px-2 py-1 text-xs font-semibold capitalize transition ${
                          size === item
                            ? "border-sky-400 bg-sky-500/20 text-sky-400"
                            : "border-current/15 bg-current/5 hover:bg-current/10"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                  Icon Motion &amp; Progress
                </h2>
                <div className="mb-1.5 grid grid-cols-3 gap-1.5">
                  {ICON_ANIMATIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setIconAnimation(item)}
                      aria-pressed={iconAnimation === item}
                      className={`rounded-lg border px-2 py-1 text-xs font-semibold capitalize transition ${
                        iconAnimation === item
                          ? "border-sky-400 bg-sky-500/20 text-sky-400"
                          : "border-current/15 bg-current/5 hover:bg-current/10"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {PROGRESS_POSITIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setProgressPosition(item)}
                      aria-pressed={progressPosition === item}
                      className={`rounded-lg border px-2 py-1 text-xs font-semibold capitalize transition ${
                        progressPosition === item
                          ? "border-sky-400 bg-sky-500/20 text-sky-400"
                          : "border-current/15 bg-current/5 hover:bg-current/10"
                      }`}
                    >
                      Bar: {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider opacity-70">
                  Close Button Position
                </h2>
                <div className="grid grid-cols-3 gap-1.5">
                  {CLOSE_POSITIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCloseButtonPosition(item)}
                      aria-pressed={closeButtonPosition === item}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                        closeButtonPosition === item
                          ? "border-sky-400 bg-sky-500/20 text-sky-400"
                          : "border-current/15 bg-current/5 hover:bg-current/10"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-75">
                Duration: {duration}ms
                <input
                  type="range"
                  min={1500}
                  max={10000}
                  step={500}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="mt-1.5 w-full accent-sky-400"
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
                  className="mt-1.5 w-full accent-sky-400"
                />
              </label>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-medium">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-2">
                <span>Expand Stack</span>
                <input
                  type="checkbox"
                  checked={expand}
                  onChange={(e) => setExpand(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-2">
                <span>Rich Tinted Glass</span>
                <input
                  type="checkbox"
                  checked={richColors}
                  onChange={(e) => setRichColors(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-2">
                <span>Ambient Glow</span>
                <input
                  type="checkbox"
                  checked={ambientGlow}
                  onChange={(e) => setAmbientGlow(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-2">
                <span>Progress Bar</span>
                <input
                  type="checkbox"
                  checked={showProgress}
                  onChange={(e) => setShowProgress(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-2">
                <span>Close on Hover</span>
                <input
                  type="checkbox"
                  checked={showCloseOnHover}
                  onChange={(e) => setShowCloseOnHover(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-2">
                <span>Dedupe Globally</span>
                <input
                  type="checkbox"
                  checked={preventDuplicates}
                  onChange={(e) => setPreventDuplicates(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-2">
                <span>Chime Sound</span>
                <input
                  type="checkbox"
                  checked={sound}
                  onChange={(e) => setSound(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-current/10 bg-current/[0.03] px-3 py-2">
                <span>Mobile Haptic</span>
                <input
                  type="checkbox"
                  checked={haptic}
                  onChange={(e) => setHaptic(e.target.checked)}
                  className="h-3.5 w-3.5 accent-sky-400"
                />
              </label>
            </div>
          </section>
        </div>

        <footer
          className={`mt-14 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs sm:flex-row ${
            isLightBackdrop
              ? "border-slate-900/10 text-slate-600"
              : "border-white/10 text-slate-400"
          }`}
        >
          <p>
            © {new Date().getFullYear()}{" "}
            <a
              href="https://www.mobarok.me"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-current underline-offset-4 transition hover:text-sky-400 hover:underline"
            >
              Mobarok
            </a>
            . Built for Vetra Toast (MIT License).
          </p>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/immobarok"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium transition hover:text-sky-400"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              <span>immobarok</span>
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="https://www.mobarok.me"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium transition hover:text-sky-400"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
                focusable="false"
              >
                <circle cx="12" cy="12" r="9.5" />
                <path d="M2.5 12h19" />
                <path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19Z" />
              </svg>
              <span>mobarok.me</span>
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
