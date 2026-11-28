"use client";

import { useRef, useState } from "react";
import { toast } from "vetra-toast";

export interface CodeBlockProps {
  code: string;
  title?: string;
  lang?: string;
  isLight?: boolean;
  onTry?: () => void;
  tryLabel?: string;
}

export function CodeBlock({
  code,
  title,
  lang = "tsx",
  isLight = false,
  onTry,
  tryLabel = "Try it",
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const el = document.createElement("textarea");
        el.value = code;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
      toast.success("Code copied", { duration: 1800 });
    } catch {
      toast.error("Failed to copy code");
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border backdrop-blur-xl transition-colors ${
        isLight
          ? "border-slate-900/10 bg-white/75 shadow-sm shadow-slate-900/5"
          : "border-white/10 bg-[#0b1120]/80 shadow-lg shadow-black/30"
      }`}
    >
      <div
        className={`flex items-center justify-between gap-2 border-b px-4 py-2 text-xs ${
          isLight ? "border-slate-900/8 bg-slate-900/[0.03]" : "border-white/8 bg-white/[0.03]"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-medium opacity-70">{title ?? lang}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {onTry && (
            <button
              type="button"
              onClick={onTry}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-400/35 bg-sky-500/15 px-2.5 py-1 text-[11px] font-semibold text-sky-400 transition hover:bg-sky-500/25"
            >
              <svg
                viewBox="0 0 16 16"
                fill="currentColor"
                className="h-3 w-3"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M4.5 3.3c0-.55.6-.9 1.08-.6l7.2 4.7a.7.7 0 0 1 0 1.2l-7.2 4.7a.7.7 0 0 1-1.08-.6V3.3Z" />
              </svg>
              {tryLabel}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              copied
                ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-400"
                : "border-current/15 bg-current/[0.04] hover:bg-current/10"
            }`}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
