"use client";

import { toast } from "vetra-toast";

export default function HomePage() {
  return (
    <main
      style={{
        maxWidth: 540,
        padding: 32,
        borderRadius: 20,
        background: "rgba(255, 255, 255, 0.05)",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        textAlign: "center",
      }}
    >
      <h1 style={{ marginTop: 0 }}>Vetra Toast + Next.js App Router</h1>
      <p style={{ color: "#cbd5e1" }}>
        <code>&lt;Toaster /&gt;</code> is mounted directly inside the Server Component root layout
        with zero hydration warnings.
      </p>
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          justifyContent: "center",
          marginTop: 20,
        }}
      >
        <button
          type="button"
          onClick={() => toast.success("Saved from Next.js App Router!")}
          style={{
            padding: "10px 16px",
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "rgba(52, 211, 153, 0.18)",
            color: "#ecfdf5",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Trigger Success
        </button>
        <button
          type="button"
          onClick={() =>
            toast.promise(
              new Promise((resolve) => setTimeout(() => resolve("OK"), 800)),
              {
                loading: "Revalidating cache...",
                success: "Cache revalidated!",
                error: "Revalidation failed!",
              },
            )
          }
          style={{
            padding: "10px 16px",
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,0.18)",
            background: "rgba(56, 189, 248, 0.18)",
            color: "#f0f9ff",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Trigger Promise
        </button>
      </div>
    </main>
  );
}
