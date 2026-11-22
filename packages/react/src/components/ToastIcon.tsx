import type { ReactNode } from "react";
import type { ToastVariant } from "../types/index.js";

export interface ToastIconProps {
  variant: ToastVariant;
  icon?: ReactNode;
}

export function ToastIcon({ variant, icon }: ToastIconProps): ReactNode {
  if (icon === null) {
    return null;
  }

  if (icon !== undefined) {
    return (
      <span className="vt-icon-badge" data-vt-icon="" aria-hidden="true">
        {icon}
      </span>
    );
  }

  if (variant === "default" || variant === "custom") {
    return null;
  }

  return (
    <span className="vt-icon-badge" data-vt-icon="" data-vt-variant={variant} aria-hidden="true">
      {variant === "success" && (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          className="vt-svg"
          focusable="false"
          aria-hidden="true"
        >
          <path
            d="M5.5 10.4L8.6 13.5L14.8 6.8"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {variant === "error" && (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          className="vt-svg"
          focusable="false"
          aria-hidden="true"
        >
          <path
            d="M6.5 6.5L13.5 13.5M13.5 6.5L6.5 13.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      )}
      {variant === "warning" && (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          className="vt-svg"
          focusable="false"
          aria-hidden="true"
        >
          <path d="M10 6.2V10.8" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="10" cy="14" r="1.2" fill="currentColor" />
        </svg>
      )}
      {variant === "info" && (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          className="vt-svg"
          focusable="false"
          aria-hidden="true"
        >
          <circle cx="10" cy="6.4" r="1.2" fill="currentColor" />
          <path d="M10 9.4V14.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      )}
      {variant === "loading" && <span className="vt-spinner" role="presentation" />}
    </span>
  );
}
