import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Toaster } from "vetra-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vetra Toast — Next.js App Router Example",
  description: "SSR-safe glassmorphism toasts in Next.js 16 App Router.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Toaster position="top-right" theme="system" duration={4000} visibleToasts={4} />
      </body>
    </html>
  );
}
