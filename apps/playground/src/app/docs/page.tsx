"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Toaster, toast } from "vetra-toast";
import { CodeBlock } from "../../components/CodeBlock";

type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

const INSTALL_CMD: Record<PackageManager, string> = {
  npm: "npm install vetra-toast",
  pnpm: "pnpm add vetra-toast",
  yarn: "yarn add vetra-toast",
  bun: "bun add vetra-toast",
};

const SECTIONS = [
  { id: "getting-started", label: "Getting Started" },
  { id: "nextjs", label: "Next.js App Router" },
  { id: "variants", label: "Variants & API" },
  { id: "promise", label: "Promise Lifecycle" },
  { id: "actions", label: "Actions & Updates" },
  { id: "custom", label: "Custom Renderer" },
  { id: "presets", label: "Glass & Motion Presets" },
  { id: "theming", label: "Theming & Slots" },
  { id: "queue-dedupe", label: "Queue, Dedupe & Audio" },
  { id: "core", label: "Headless Core" },
  { id: "accessibility", label: "Accessibility" },
  { id: "reference", label: "Props Reference" },
] as const;

const TOASTER_PROPS: ReadonlyArray<readonly [string, string, string, string]> = [
  [
    "position",
    '"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"',
    '"top-right"',
    "Viewport corner or edge where toasts appear.",
  ],
  ["theme", '"dark" | "light" | "system"', '"dark"', "Glass surface color scheme."],
  [
    "glass",
    '"subtle" | "frosted" | "crystal" | "solid"',
    '"frosted"',
    "Blur and translucency preset.",
  ],
  ["radius", '"sm" | "md" | "lg" | "pill"', '"md"', "Corner roundness preset."],
  [
    "size",
    '"compact" | "default" | "comfortable"',
    '"default"',
    "Card padding and typography density.",
  ],
  [
    "animation",
    '"spring" | "slide" | "fade" | "zoom" | "bounce" | "none"',
    '"bounce"',
    "Toast entrance and exit motion preset.",
  ],
  [
    "iconAnimation",
    '"default" | "subtle" | "none" | boolean',
    '"default"',
    "Animated SVG icon choreography mode.",
  ],
  ["ambientGlow", "boolean", "true", "Semantic radial corner aura behind the icon."],
  ["richColors", "boolean", "false", "Tint the glass surface with semantic accent color."],
  ["duration", "number", "4000", "Default auto-dismiss delay in ms (0 or Infinity disables)."],
  ["visibleToasts", "number", "4", "Maximum simultaneous visible toasts before queuing."],
  ["gap", "number", "12", "Vertical spacing between expanded toasts in px."],
  ["offset", "number | string", "20", "Distance from viewport edges."],
  ["expand", "boolean", "false", "Keep stack always expanded instead of compact depth mode."],
  ["showProgress", "boolean", "false", "Show synchronized countdown progress bar."],
  ["progressPosition", '"bottom" | "top"', '"bottom"', "Placement of the countdown bar."],
  ["progressHeight", "number", "3", "Height of the progress bar in px."],
  ["closeButton", "boolean", "true", "Show dismiss button on dismissible toasts."],
  [
    "closeButtonPosition",
    '"floating" | "top-right" | "top-left"',
    '"floating"',
    "Where the close button is positioned.",
  ],
  ["showCloseOnHover", "boolean", "true", "Reveal close button only on hover or focus."],
  ["pauseOnHover", "boolean", "true", "Pause auto-dismiss timer while pointer hovers."],
  ["pauseOnFocus", "boolean", "true", "Pause auto-dismiss timer while toast has focus."],
  ["swipeToDismiss", "boolean", "true", "Enable pointer/touch swipe dismissal."],
  ["swipeDirections", "SwipeDirection[]", "auto", "Override allowed swipe directions."],
  ["preventDuplicates", "boolean", "false", "Deduplicate matching toasts and show ×N badge."],
  ["sound", "boolean", "true", "Play subtle synthesized Web Audio chime."],
  ["haptic", "boolean", "true", "Trigger mobile vibration via navigator.vibrate."],
  ["hotkey", "string[]", '["altKey", "KeyT"]', "Keyboard shortcut to focus the active toast."],
  ["themeTokens", "VetraThemeTokens", "undefined", "Override CSS custom properties declaratively."],
  [
    "classNames",
    "ToastClassNames",
    "undefined",
    "Custom CSS class overrides for 15 internal slots.",
  ],
  ["icons", "ToastIcons", "undefined", "Global custom icon overrides per variant & close."],
  ["toastOptions", "ToastDefaultOptions", "undefined", "Default options globally or per variant."],
  [
    "onToastShow",
    "(toast: ToastRecord) => void",
    "undefined",
    "Callback fired when a toast becomes visible.",
  ],
  ["dir", '"ltr" | "rtl" | "auto"', '"ltr"', "Text and progress direction."],
  ["portalContainer", "HTMLElement | null", "document.body", "Custom DOM mount target for portal."],
];

export default function DocsPage() {
  const [isLight, setIsLight] = useState(false);
  const [pm, setPm] = useState<PackageManager>("npm");
  const [activeId, setActiveId] = useState<string>("getting-started");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: 0 },
    );

    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const cardClass = isLight
    ? "border-slate-900/10 bg-white/65 shadow-sm shadow-slate-900/5"
    : "border-white/10 bg-white/[0.04] shadow-xl shadow-black/25";

  const mutedText = isLight ? "text-slate-600" : "text-slate-400";

  const runPromiseDemo = () => {
    const task = new Promise<{ name: string }>((resolve) =>
      setTimeout(() => resolve({ name: "vetra-toast@1.0.8" }), 1000),
    );
    toast.promise(task, {
      loading: "Publishing package...",
      success: (res) => ({
        title: "Published successfully!",
        description: `${res.name} is now live on npm.`,
      }),
      error: "Failed to publish package",
    });
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isLight ? "playground-aurora-light text-slate-900" : "playground-aurora text-slate-100"
      }`}
    >
      <Toaster
        position="top-right"
        theme={isLight ? "light" : "dark"}
        glass="frosted"
        showProgress
      />

      {/* Sticky Top Bar */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl ${
          isLight ? "border-slate-900/10 bg-white/75" : "border-white/10 bg-[#070b14]/80"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-current/15 bg-current/[0.04] px-3 py-1.5 text-xs font-semibold transition hover:bg-current/10"
            >
              <span aria-hidden="true">←</span>
              <span>Playground</span>
            </Link>
            <span className="h-4 w-px bg-current/15" aria-hidden="true" />
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight">Vetra Toast</span>
              <span className="rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-400">
                Docs
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => setIsLight((prev) => !prev)}
              className="rounded-xl border border-current/15 bg-current/[0.04] px-3 py-1.5 font-semibold transition hover:bg-current/10"
            >
              {isLight ? "Dark" : "Light"}
            </button>
            <a
              href="https://www.npmjs.com/package/vetra-toast"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-xl border border-current/15 bg-current/[0.04] px-3 py-1.5 font-semibold transition hover:text-sky-400 sm:inline-flex"
            >
              npm ↗
            </a>
            <a
              href="https://github.com/immobarok/vetra-toast"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-xl border border-current/15 bg-current/[0.04] px-3 py-1.5 font-semibold transition hover:text-sky-400 sm:inline-flex"
            >
              GitHub ↗
            </a>
          </div>
        </div>

        {/* Mobile Section Pills */}
        <nav
          aria-label="Documentation sections"
          className="flex gap-1.5 overflow-x-auto border-t border-current/8 px-6 py-2 lg:hidden"
        >
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                activeId === s.id
                  ? "bg-sky-500/20 text-sky-400"
                  : "opacity-70 hover:bg-current/5 hover:opacity-100"
              }`}
            >
              {s.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-10 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Sticky Desktop Sidebar */}
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24 space-y-1">
            <p className="mb-3 px-3 text-[11px] font-semibold tracking-wider uppercase opacity-50">
              Documentation
            </p>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={`block rounded-xl px-3 py-2 text-xs font-medium transition ${
                  activeId === s.id
                    ? "bg-sky-500/15 font-semibold text-sky-400"
                    : "opacity-70 hover:bg-current/5 hover:opacity-100"
                }`}
              >
                {s.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Main Docs Content */}
        <main className="min-w-0 space-y-14 pb-20">
          {/* Intro Banner */}
          <div className={`rounded-3xl border p-6 backdrop-blur-xl sm:p-8 ${cardClass}`}>
            <p className="text-xs font-semibold tracking-wider text-sky-400 uppercase">
              Complete Guide
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Vetra Toast Documentation
            </h1>
            <p className={`mt-2.5 max-w-2xl text-sm leading-relaxed ${mutedText}`}>
              Zero-dependency glassmorphism toast notifications for React 18/19 and Next.js App
              Router. Every example below includes copy-ready code and live interactive previews.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs">
              {[
                "Zero Dependencies",
                "SSR & App Router Safe",
                "TypeScript First",
                "ARIA Compliant",
              ].map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-current/12 bg-current/[0.04] px-3 py-1 font-medium"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* 1. Getting Started */}
          <section id="getting-started" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">1. Getting Started</h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              Install <code className="font-mono text-sky-400">vetra-toast</code> with your package
              manager. Requires <code className="font-mono">react &gt;= 18</code> and{" "}
              <code className="font-mono">react-dom &gt;= 18</code>.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {(["npm", "pnpm", "yarn", "bun"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPm(item)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    pm === item
                      ? "bg-sky-500/20 text-sky-400"
                      : "border border-current/10 opacity-70 hover:opacity-100"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <CodeBlock title="Terminal" lang="bash" code={INSTALL_CMD[pm]} isLight={isLight} />

            <p className={`pt-2 text-sm leading-relaxed ${mutedText}`}>
              Import <code className="font-mono text-sky-400">vetra-toast/styles.css</code> once at
              your app root, render <code className="font-mono">&lt;Toaster /&gt;</code>, and call{" "}
              <code className="font-mono">toast()</code> from anywhere:
            </p>

            <CodeBlock
              title="App.tsx"
              isLight={isLight}
              onTry={() =>
                toast.success("Profile updated!", {
                  description: "Your changes have been synced across all devices.",
                })
              }
              code={`import { Toaster, toast } from "vetra-toast";
import "vetra-toast/styles.css";

export function App() {
  return (
    <>
      <Toaster position="top-right" theme="dark" />
      <button
        onClick={() =>
          toast.success("Profile updated!", {
            description: "Your changes have been synced across all devices.",
          })
        }
      >
        Save Changes
      </button>
    </>
  );
}`}
            />
          </section>

          {/* 2. Next.js App Router */}
          <section id="nextjs" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">2. Next.js App Router</h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              Vetra Toast ships with the <code className="font-mono">&quot;use client&quot;</code>{" "}
              directive and defers portal mounting until client hydration—so you can mount{" "}
              <code className="font-mono">&lt;Toaster /&gt;</code> directly inside your Server
              Component <code className="font-mono">app/layout.tsx</code> with zero hydration
              warnings.
            </p>
            <CodeBlock
              title="app/layout.tsx"
              isLight={isLight}
              code={`import type { ReactNode } from "react";
import { Toaster } from "vetra-toast";
import "vetra-toast/styles.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" theme="system" />
      </body>
    </html>
  );
}`}
            />
            <CodeBlock
              title="components/SaveButton.tsx"
              isLight={isLight}
              code={`"use client";

import { toast } from "vetra-toast";

export function SaveButton() {
  return (
    <button onClick={() => toast.success("Saved to cloud!")}>
      Save Changes
    </button>
  );
}`}
            />
          </section>

          {/* 3. Variants & API */}
          <section id="variants" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">3. Variants &amp; Core API</h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              Trigger semantic variants with bespoke animated SVG icons, optional descriptions,
              custom durations, or per-toast viewport positions.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toast("Default notification")}
                className="rounded-xl border border-current/15 bg-current/[0.05] px-3 py-1.5 text-xs font-semibold transition hover:bg-current/10"
              >
                Default
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.success("Payment received", { description: "Invoice #4021 marked paid." })
                }
                className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/25"
              >
                Success
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.error("Connection lost", { description: "Retrying in 5 seconds..." })
                }
                className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/25"
              >
                Error
              </button>
              <button
                type="button"
                onClick={() => toast.warning("Storage 90% full")}
                className="rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-400 transition hover:bg-amber-500/25"
              >
                Warning
              </button>
              <button
                type="button"
                onClick={() => toast.info("Update available", { position: "bottom-center" })}
                className="rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-400 transition hover:bg-sky-500/25"
              >
                Info (bottom-center)
              </button>
              <button
                type="button"
                onClick={() => toast.loading("Syncing workspace...", { duration: 2500 })}
                className="rounded-xl border border-violet-400/35 bg-violet-500/15 px-3 py-1.5 text-xs font-semibold text-violet-400 transition hover:bg-violet-500/25"
              >
                Loading
              </button>
            </div>

            <CodeBlock
              title="variants.ts"
              lang="ts"
              isLight={isLight}
              code={`import { toast } from "vetra-toast";

toast("Default notification");
toast.success("Payment received", { description: "Invoice #4021 marked paid." });
toast.error("Connection lost", { duration: 6000 });
toast.warning("Storage 90% full");
toast.info("Update available", { position: "bottom-center" });

// Loading toasts stay open until updated or dismissed (duration: Infinity)
const id = toast.loading("Syncing workspace...");`}
            />
          </section>

          {/* 4. Promise Lifecycle */}
          <section id="promise" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">4. Promise Lifecycle</h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              <code className="font-mono text-sky-400">toast.promise()</code> shows a loading toast
              and transitions seamlessly into <code className="font-mono">success</code> or{" "}
              <code className="font-mono">error</code> once settled. Use{" "}
              <code className="font-mono">.unwrap()</code> to await the original result.
            </p>
            <CodeBlock
              title="promise.ts"
              lang="ts"
              isLight={isLight}
              onTry={runPromiseDemo}
              code={`const result = toast.promise(publishPackage(), {
  loading: "Publishing package...",
  success: (res) => ({
    title: "Published successfully!",
    description: \`\${res.name} is now live on npm.\`,
  }),
  error: (err) => ({
    title: "Publish failed",
    description: err instanceof Error ? err.message : "Unknown error",
  }),
  finally: () => console.log("Done"),
});

// Optional: await original resolved data
const data = await result.unwrap();`}
            />
          </section>

          {/* 5. Actions, Updates & Dismissal */}
          <section id="actions" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">
              5. Actions, Updates &amp; Dismissal
            </h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              Attach primary <code className="font-mono">action</code> and secondary{" "}
              <code className="font-mono">cancel</code> buttons, update an active toast in place
              with <code className="font-mono">toast.update(id, patch)</code>, or dismiss
              programmatically.
            </p>
            <CodeBlock
              title="actions.ts"
              lang="ts"
              isLight={isLight}
              onTry={() => {
                const id = toast("Message archived", {
                  description: "Moved to Archive folder.",
                  action: {
                    label: "Undo",
                    onClick: () =>
                      toast.update(id, {
                        variant: "success",
                        title: "Message restored",
                        description: "Back in your inbox.",
                        action: undefined,
                        cancel: undefined,
                      }),
                  },
                  cancel: { label: "Dismiss", onClick: () => toast.dismiss(id) },
                });
              }}
              code={`const id = toast("Message archived", {
  description: "Moved to Archive folder.",
  action: {
    label: "Undo",
    onClick: () =>
      toast.update(id, {
        variant: "success",
        title: "Message restored",
        description: "Back in your inbox.",
      }),
  },
  cancel: {
    label: "Dismiss",
    onClick: () => toast.dismiss(id),
  },
});

// Dismiss a specific toast or all active & queued toasts
toast.dismiss(id);
toast.dismissAll();`}
            />
          </section>

          {/* 6. Custom Renderer */}
          <section id="custom" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">6. Custom Toast Renderer</h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              Need complete layout control while keeping glassmorphism, animations, swipe gestures,
              and timers? Use <code className="font-mono text-sky-400">toast.custom()</code>.
            </p>
            <CodeBlock
              title="custom-toast.tsx"
              isLight={isLight}
              onTry={() =>
                toast.custom(({ dismiss }) => (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">New Collaborator</p>
                      <p className="text-xs opacity-75">Alex joined the design system workspace.</p>
                    </div>
                    <button
                      type="button"
                      onClick={dismiss}
                      className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25"
                    >
                      Dismiss
                    </button>
                  </div>
                ))
              }
              code={`toast.custom(({ id, dismiss, pause, resume }) => (
  <div className="flex items-center justify-between gap-3">
    <div>
      <p className="font-semibold">New Collaborator</p>
      <p className="text-xs opacity-75">Alex joined your workspace.</p>
    </div>
    <button onClick={dismiss}>Dismiss</button>
  </div>
));`}
            />
          </section>

          {/* 7. Glass & Motion Presets */}
          <section id="presets" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">
              7. Glassmorphism &amp; Motion Presets
            </h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              Set visual presets globally on <code className="font-mono">&lt;Toaster /&gt;</code> or
              override them on individual toasts.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  title: "Glass Presets",
                  values: ["subtle", "frosted", "crystal", "solid"],
                  desc: "Controls backdrop blur, saturation, specular border, and opacity.",
                },
                {
                  title: "Animation Presets",
                  values: ["bounce", "spring", "slide", "fade", "zoom", "none"],
                  desc: "Directional entrance and exit curves aware of viewport position.",
                },
                {
                  title: "Radius & Density",
                  values: ["sm / md / lg / pill", "compact / default / comfortable"],
                  desc: "Adapt corner radius and card padding to match your UI scale.",
                },
                {
                  title: "Icon & Close Modes",
                  values: ["default / subtle / none", "floating / top-right / top-left"],
                  desc: "Tune icon animation intensity and close button placement.",
                },
              ].map((item) => (
                <div key={item.title} className={`rounded-2xl border p-4 ${cardClass}`}>
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className={`mt-1 text-xs ${mutedText}`}>{item.desc}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {item.values.map((v) => (
                      <code
                        key={v}
                        className="rounded-md bg-sky-500/12 px-2 py-0.5 font-mono text-[11px] text-sky-400"
                      >
                        {v}
                      </code>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <CodeBlock
              title="presets.tsx"
              isLight={isLight}
              onTry={() =>
                toast.success("Crystal Glass Toast", {
                  glass: "crystal",
                  radius: "pill",
                  animation: "zoom",
                  description: "Per-toast visual override.",
                })
              }
              code={`<Toaster
  glass="crystal"
  radius="lg"
  size="default"
  animation="bounce"
  iconAnimation="default"
  richColors
  showProgress
  progressPosition="bottom"
  closeButtonPosition="floating"
/>

// Or override per toast:
toast.success("Crystal Glass Toast", {
  glass: "crystal",
  radius: "pill",
  animation: "zoom",
});`}
            />
          </section>

          {/* 8. Theming & Slots */}
          <section id="theming" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">8. Theming, Slots &amp; Icons</h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              Customize colors and blur via <code className="font-mono">themeTokens</code>, style
              any of the 15 internal DOM slots with <code className="font-mono">classNames</code>{" "}
              (works seamlessly with Tailwind CSS), replace icons with{" "}
              <code className="font-mono">icons</code>, or configure per-variant defaults with{" "}
              <code className="font-mono">toastOptions</code>.
            </p>
            <CodeBlock
              title="theming.tsx"
              isLight={isLight}
              code={`<Toaster
  theme="system"
  themeTokens={{
    blur: 28,
    width: 400,
    radius: 16,
    success: "#10b981",
    error: "#f43f5e",
  }}
  classNames={{
    toast: "shadow-2xl",
    title: "tracking-tight",
    description: "text-xs",
    actionButton: "bg-sky-500 text-white",
  }}
  icons={{
    success: <CheckIcon />,
    close: <XIcon />,
  }}
  toastOptions={{
    success: { duration: 2500, glass: "subtle" },
    error: { duration: 6000, glass: "solid" },
  }}
/>`}
            />
          </section>

          {/* 9. Queue, Dedupe & Audio */}
          <section id="queue-dedupe" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">
              9. Queue, Deduplication &amp; Sensory Feedback
            </h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              When active toasts exceed <code className="font-mono">visibleToasts</code>, extra
              notifications wait in a FIFO queue and auto-promote as slots free up. Enable{" "}
              <code className="font-mono">preventDuplicates</code> (or per-toast{" "}
              <code className="font-mono">dedupeKey</code>) to collapse repeated notifications into
              a <code className="font-mono">×N</code> badge.
            </p>
            <CodeBlock
              title="dedupe-and-feedback.ts"
              lang="ts"
              isLight={isLight}
              onTry={() => {
                toast.warning("Rate limit reached", {
                  dedupeKey: "rate-limit-demo",
                  description: "Click Try it again to see the ×N badge increment.",
                });
              }}
              code={`// Collapse repeated toasts using an explicit dedupeKey
toast.warning("Rate limit reached", {
  dedupeKey: "api-rate-limit",
  description: "Please wait a moment before retrying.",
});

// Control Web Audio chime, haptics, and swipe directions per toast
toast.error("Critical alert", {
  sound: true,
  haptic: true,
  swipeDirections: ["left", "right"],
  pauseOnHover: true,
});`}
            />
          </section>

          {/* 10. Headless Core */}
          <section id="core" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">10. Headless Core</h2>
            <p className={`text-sm leading-relaxed ${mutedText}`}>
              Import from <code className="font-mono text-sky-400">vetra-toast/core</code> in
              non-React modules (API interceptors, state managers, utilities). It has zero React
              imports and shares the same singleton store as{" "}
              <code className="font-mono">&lt;Toaster /&gt;</code>.
            </p>
            <CodeBlock
              title="api-client.ts"
              lang="ts"
              isLight={isLight}
              code={`import { toast, createToastStore, createToastApi } from "vetra-toast/core";

// Use the shared global store from any plain TypeScript module
export function handleApiError(message: string) {
  toast.error("Request failed", { description: message });
}

// Or create an isolated store instance
const customStore = createToastStore({ visibleToasts: 3, defaultDuration: 3000 });
const customToast = createToastApi(customStore);`}
            />
          </section>

          {/* 11. Accessibility */}
          <section id="accessibility" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">11. Accessibility &amp; Keyboard</h2>
            <div className={`rounded-2xl border p-5 text-sm leading-relaxed ${cardClass}`}>
              <ul className="space-y-2.5">
                <li>
                  <strong className="font-semibold">ARIA Live Regions:</strong>{" "}
                  <span className={mutedText}>
                    <code className="font-mono">error</code> and{" "}
                    <code className="font-mono">warning</code> announce via{" "}
                    <code className="font-mono">role=&quot;alert&quot;</code> (
                    <code className="font-mono">aria-live=&quot;assertive&quot;</code>); other
                    variants use <code className="font-mono">role=&quot;status&quot;</code> (
                    <code className="font-mono">aria-live=&quot;polite&quot;</code>).
                  </span>
                </li>
                <li>
                  <strong className="font-semibold">Keyboard Navigation:</strong>{" "}
                  <span className={mutedText}>
                    Press{" "}
                    <kbd className="rounded border border-current/20 px-1.5 py-0.5 text-xs">
                      Alt+T
                    </kbd>{" "}
                    (customizable via <code className="font-mono">hotkey</code>) to focus the newest
                    toast, and{" "}
                    <kbd className="rounded border border-current/20 px-1.5 py-0.5 text-xs">
                      Esc
                    </kbd>{" "}
                    to dismiss.
                  </span>
                </li>
                <li>
                  <strong className="font-semibold">OS Preferences:</strong>{" "}
                  <span className={mutedText}>
                    Automatically respects <code className="font-mono">prefers-reduced-motion</code>{" "}
                    and <code className="font-mono">prefers-reduced-transparency</code>, plus pauses
                    timers when the browser tab is hidden.
                  </span>
                </li>
              </ul>
            </div>
          </section>

          {/* 12. Full Props Reference */}
          <section id="reference" className="scroll-mt-28 space-y-4">
            <h2 className="text-xl font-bold tracking-tight">
              12. &lt;Toaster /&gt; Props Reference
            </h2>
            <p className={`text-sm ${mutedText}`}>
              All visual and behavior props on <code className="font-mono">&lt;Toaster /&gt;</code>{" "}
              (most can also be passed per toast in <code className="font-mono">ToastOptions</code>
              ).
            </p>
            <div className={`overflow-x-auto rounded-2xl border backdrop-blur-xl ${cardClass}`}>
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-current/10 bg-current/[0.03]">
                    <th className="px-4 py-3 font-semibold">Prop</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">Default</th>
                    <th className="px-4 py-3 font-semibold">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-current/8">
                  {TOASTER_PROPS.map(([prop, type, def, desc]) => (
                    <tr key={prop} className="hover:bg-current/[0.02]">
                      <td className="px-4 py-2.5 font-mono font-semibold text-sky-400">{prop}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] opacity-80">{type}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] opacity-70">{def}</td>
                      <td className={`px-4 py-2.5 ${mutedText}`}>{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
