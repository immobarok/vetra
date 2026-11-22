import { useState } from "react";
import { Toaster, type ToastPosition, type ToastTheme, toast } from "vetra-toast";

type SectionId =
  | "installation"
  | "quick-start"
  | "api"
  | "theming"
  | "positions"
  | "promises"
  | "custom"
  | "nextjs"
  | "vite"
  | "accessibility"
  | "troubleshooting";

interface NavItem {
  id: SectionId;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: "installation", label: "Installation" },
  { id: "quick-start", label: "Quick Start" },
  { id: "api", label: "API Reference" },
  { id: "theming", label: "Theme Customization" },
  { id: "positions", label: "Positions" },
  { id: "promises", label: "Promise Notifications" },
  { id: "custom", label: "Custom Content & Actions" },
  { id: "nextjs", label: "Next.js Integration" },
  { id: "vite", label: "React + Vite Integration" },
  { id: "accessibility", label: "Accessibility Guide" },
  { id: "troubleshooting", label: "Troubleshooting" },
];

export function App() {
  const [section, setSection] = useState<SectionId>("installation");
  const [position, setPosition] = useState<ToastPosition>("top-right");
  const [theme, setTheme] = useState<ToastTheme>("dark");

  return (
    <div className="docs-layout">
      <Toaster position={position} theme={theme} duration={4000} visibleToasts={4} />

      <aside className="docs-sidebar">
        <p className="docs-brand">Vetra Toast</p>
        <span className="docs-version">v1.0.0 • Glassmorphism</span>
        <nav className="docs-nav" aria-label="Documentation sections">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-current={section === item.id ? "page" : undefined}
              onClick={() => setSection(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="docs-main">
        {section === "installation" && (
          <article>
            <h1>Installation</h1>
            <p className="docs-lead">
              Install <code>vetra-toast</code> with your preferred package manager. Zero runtime
              dependencies, no mandatory Tailwind CSS or animation library.
            </p>
            <pre className="docs-code">
              {`pnpm add vetra-toast
# or
npm install vetra-toast
# or
yarn add vetra-toast`}
            </pre>
            <h2>Import Styles</h2>
            <p>Import the standalone glassmorphism stylesheet once in your app entry:</p>
            <pre className="docs-code">{`import "vetra-toast/styles.css";`}</pre>
            <div className="docs-demo-bar">
              <button
                type="button"
                className="docs-btn"
                onClick={() => toast.success("vetra-toast is ready!")}
              >
                Try Live Toast
              </button>
            </div>
          </article>
        )}

        {section === "quick-start" && (
          <article>
            <h1>Quick Start</h1>
            <p className="docs-lead">
              Mount <code>&lt;Toaster /&gt;</code> once near the root of your React tree, then
              invoke <code>toast</code> from anywhere in your codebase.
            </p>
            <pre className="docs-code">
              {`import { Toaster, toast } from "vetra-toast";
import "vetra-toast/styles.css";

export function App() {
  return (
    <>
      <Toaster position="top-right" theme="dark" duration={4000} visibleToasts={4} />
      <button onClick={() => toast.success("Profile updated!")}>Save</button>
    </>
  );
}`}
            </pre>
            <div className="docs-demo-bar">
              <button
                type="button"
                className="docs-btn"
                onClick={() => toast.success("Profile updated!")}
              >
                Success
              </button>
              <button
                type="button"
                className="docs-btn"
                onClick={() => toast.error("Something went wrong!")}
              >
                Error
              </button>
              <button
                type="button"
                className="docs-btn"
                onClick={() => toast.warning("Session expiring!")}
              >
                Warning
              </button>
              <button
                type="button"
                className="docs-btn"
                onClick={() => toast.info("New update available!")}
              >
                Info
              </button>
            </div>
          </article>
        )}

        {section === "api" && (
          <article>
            <h1>API Reference</h1>
            <p className="docs-lead">
              Every method and component prop is strictly typed with TypeScript.
            </p>
            <h2>Imperative API</h2>
            <table className="docs-table">
              <thead>
                <tr>
                  <th>Method</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>toast(title, options?)</code>
                  </td>
                  <td>Triggers a default notification and returns its unique ID.</td>
                </tr>
                <tr>
                  <td>
                    <code>toast.success / error / warning / info / loading</code>
                  </td>
                  <td>Variant helpers with semantic icons, colors, and ARIA roles.</td>
                </tr>
                <tr>
                  <td>
                    <code>toast.promise(promise, messages, options?)</code>
                  </td>
                  <td>
                    Tracks an async operation through loading, success, and error states without
                    unhandled rejections.
                  </td>
                </tr>
                <tr>
                  <td>
                    <code>toast.update(id, options)</code>
                  </td>
                  <td>Updates an existing toast in place (e.g., loading → success).</td>
                </tr>
                <tr>
                  <td>
                    <code>toast.dismiss(id)</code> / <code>toast.dismissAll()</code>
                  </td>
                  <td>Dismisses a single toast or clears all visible and queued toasts.</td>
                </tr>
                <tr>
                  <td>
                    <code>toast.custom(render, options?)</code>
                  </td>
                  <td>Renders custom React content inside the glassmorphism container.</td>
                </tr>
              </tbody>
            </table>
          </article>
        )}

        {section === "theming" && (
          <article>
            <h1>Theme Customization</h1>
            <p className="docs-lead">
              Switch between <code>dark</code>, <code>light</code>, and <code>system</code> themes
              or override any <code>--vt-*</code> CSS variable.
            </p>
            <div className="docs-demo-bar">
              {(["dark", "light", "system"] as ToastTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className="docs-btn"
                  onClick={() => {
                    setTheme(t);
                    toast.info(`Switched theme to ${t}`);
                  }}
                >
                  Theme: {t}
                </button>
              ))}
            </div>
            <pre className="docs-code">
              {`<Toaster
  theme="dark"
  glass="crystal"
  radius="pill"
  size="default"
  animation="bounce"
  iconAnimation="default"
  progressPosition="top"
  closeButtonPosition="floating"
  showCloseOnHover
  themeTokens={{ blur: 28, success: "#10b981" }}
  toastOptions={{
    success: { duration: 2500 },
    error: { duration: 6000 },
  }}
/>`}
            </pre>
          </article>
        )}

        {section === "positions" && (
          <article>
            <h1>Position Examples</h1>
            <p className="docs-lead">
              Configure a global anchor on <code>&lt;Toaster position="..." /&gt;</code> or override
              per toast. On viewports ≤ 640px, regions automatically center full-width.
            </p>
            <div className="docs-demo-bar">
              {(
                [
                  "top-left",
                  "top-center",
                  "top-right",
                  "bottom-left",
                  "bottom-center",
                  "bottom-right",
                ] as ToastPosition[]
              ).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  className="docs-btn"
                  onClick={() => {
                    setPosition(pos);
                    toast.info(`Positioned at ${pos}`, { position: pos });
                  }}
                >
                  {pos}
                </button>
              ))}
            </div>
          </article>
        )}

        {section === "promises" && (
          <article>
            <h1>Promise Notifications</h1>
            <p className="docs-lead">
              Bind any Promise or async factory directly to a notification lifecycle.
              Fire-and-forget rejections are handled safely with zero unhandled promise rejections;
              call <code>.unwrap()</code> when you want the original promise result.
            </p>
            <pre className="docs-code">
              {`toast.promise(uploadFile(), {
  loading: "Uploading...",
  success: (res) => \`Uploaded \${res.name}!\`,
  error: (err) => \`Failed: \${err.message}\`,
});`}
            </pre>
            <div className="docs-demo-bar">
              <button
                type="button"
                className="docs-btn"
                onClick={() =>
                  toast.promise(
                    new Promise<string>((resolve) => setTimeout(() => resolve("report.pdf"), 800)),
                    {
                      loading: "Uploading...",
                      success: (name) => `Uploaded ${name}!`,
                      error: "Upload failed!",
                    },
                  )
                }
              >
                Run Promise Demo
              </button>
            </div>
          </article>
        )}

        {section === "custom" && (
          <article>
            <h1>Custom Content &amp; Actions</h1>
            <p className="docs-lead">
              Attach primary/cancel buttons, custom icons, or full custom JSX renderers.
            </p>
            <pre className="docs-code">
              {`toast.custom(({ dismiss }) => (
  <div>
    <strong>Custom Glass Widget</strong>
    <button onClick={dismiss}>Close</button>
  </div>
));`}
            </pre>
            <div className="docs-demo-bar">
              <button
                type="button"
                className="docs-btn"
                onClick={() =>
                  toast.custom(({ dismiss }) => (
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                      <span>Custom JSX inside frosted glass!</span>
                      <button type="button" className="docs-btn" onClick={dismiss}>
                        Close
                      </button>
                    </div>
                  ))
                }
              >
                Show Custom Toast
              </button>
            </div>
          </article>
        )}

        {section === "nextjs" && (
          <article>
            <h1>Next.js App Router Integration</h1>
            <p className="docs-lead">
              <code>vetra-toast</code> ships with a <code>&quot;use client&quot;</code> entry banner
              and defers portal mounting until client hydration, so you can mount{" "}
              <code>&lt;Toaster /&gt;</code> directly in <code>app/layout.tsx</code>.
            </p>
            <pre className="docs-code">
              {`// app/layout.tsx (Server Component)
import { Toaster } from "vetra-toast";
import "vetra-toast/styles.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" theme="system" />
      </body>
    </html>
  );
}`}
            </pre>
          </article>
        )}

        {section === "vite" && (
          <article>
            <h1>React + Vite Integration</h1>
            <p className="docs-lead">
              Import <code>vetra-toast/styles.css</code> in <code>src/main.tsx</code> and render{" "}
              <code>&lt;Toaster /&gt;</code> in <code>App.tsx</code>. Tree-shaking automatically
              drops unused exports.
            </p>
            <pre className="docs-code">
              {`// src/main.tsx
import "vetra-toast/styles.css";
import { Toaster, toast } from "vetra-toast";`}
            </pre>
          </article>
        )}

        {section === "accessibility" && (
          <article>
            <h1>Accessibility Guide</h1>
            <p className="docs-lead">
              Built accessibility-first to meet WCAG 2.1 AA expectations out of the box.
            </p>
            <ul>
              <li>
                <strong>Live Regions</strong>: <code>error</code> and <code>warning</code> use{" "}
                <code>role=&quot;alert&quot;</code> + <code>aria-live=&quot;assertive&quot;</code>;{" "}
                <code>success</code>, <code>info</code>, and <code>loading</code> use{" "}
                <code>role=&quot;status&quot;</code> + <code>aria-live=&quot;polite&quot;</code>.
              </li>
              <li>
                <strong>Keyboard Support</strong>: Focus any toast to pause its timer automatically,
                tab into action/close buttons with visible focus rings, or press <code>Escape</code>{" "}
                to dismiss.
              </li>
              <li>
                <strong>Reduced Motion &amp; Transparency</strong>: Respects{" "}
                <code>prefers-reduced-motion: reduce</code> and{" "}
                <code>prefers-reduced-transparency: reduce</code> with high-contrast solid surfaces.
              </li>
            </ul>
          </article>
        )}

        {section === "troubleshooting" && (
          <article>
            <h1>Troubleshooting</h1>
            <h2>Toasts render unstyled</h2>
            <p>
              Ensure <code>import &quot;vetra-toast/styles.css&quot;;</code> is imported in your
              root entry or global CSS (<code>@import &quot;vetra-toast/styles.css&quot;;</code>).
            </p>
            <h2>Toasts don&apos;t appear</h2>
            <p>
              Verify <code>&lt;Toaster /&gt;</code> is rendered once in the active React tree.
            </p>
            <h2>Backdrop blur isn&apos;t visible</h2>
            <p>
              Glassmorphism requires colorful or textured content behind the toast, and will
              automatically fall back to an opaque surface when OS &quot;Reduce Transparency&quot;
              is enabled.
            </p>
          </article>
        )}

        <footer
          style={{
            marginTop: 56,
            paddingTop: 20,
            borderTop: "1px solid var(--docs-border)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 12,
            fontSize: "0.82rem",
            color: "var(--docs-muted)",
          }}
        >
          <span>© 2026 Mobarok • MIT License</span>
          <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <a
              href="https://github.com/immobarok"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "var(--docs-accent)",
                textDecoration: "none",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                width="15"
                height="15"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
              <span>immobarok</span>
            </a>
            <a
              href="https://www.mobarok.me"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "var(--docs-accent)",
                textDecoration: "none",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                width="15"
                height="15"
                aria-hidden="true"
                focusable="false"
              >
                <circle cx="12" cy="12" r="9.5" />
                <path d="M2.5 12h19" />
                <path d="M12 2.5a14.5 14.5 0 0 1 0 19 14.5 14.5 0 0 1 0-19Z" />
              </svg>
              <span>mobarok.me</span>
            </a>
          </span>
        </footer>
      </main>
    </div>
  );
}
