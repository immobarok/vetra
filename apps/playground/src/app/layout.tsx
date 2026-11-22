import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vetra Toast — Interactive Glassmorphism Playground",
  description:
    "Live interactive showcase for vetra-toast: glassmorphism React & Next.js notifications.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
