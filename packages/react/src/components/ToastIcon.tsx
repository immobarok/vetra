import { type ReactNode, useId } from "react";
import type { ToastVariant } from "../types/index.js";

export interface ToastIconProps {
  variant: ToastVariant;
  icon?: ReactNode;
}

export function ToastIcon({ variant, icon }: ToastIconProps): ReactNode {
  const uid = useId();

  if (icon === null) {
    return null;
  }

  if (icon !== undefined) {
    return (
      <span className="vt-icon-badge vt-icon-badge-custom" data-vt-icon="" aria-hidden="true">
        <span className="vt-icon-inner">{icon}</span>
      </span>
    );
  }

  if (variant === "default" || variant === "custom") {
    return null;
  }

  const gradId = `vt-grad-${uid}`;
  const glowId = `vt-glow-${uid}`;

  return (
    <span
      key={variant}
      className="vt-icon-badge"
      data-vt-icon=""
      data-vt-variant={variant}
      aria-hidden="true"
    >
      <span className="vt-icon-pulse" aria-hidden="true" />
      <span className="vt-icon-inner">
        {variant === "success" && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="vt-svg vt-svg-success"
            focusable="false"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={gradId}
                x1="4"
                y1="4"
                x2="20"
                y2="20"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                <stop offset="100%" stopColor="#a7f3d0" stopOpacity="0.95" />
              </linearGradient>
            </defs>
            {/* Soft inner glass glow fill */}
            <circle cx="12" cy="12" r="8.75" fill="currentColor" className="vt-success-fill" />
            {/* Precision animated outer seal ring */}
            <circle
              cx="12"
              cy="12"
              r="8.75"
              stroke={`url(#${gradId})`}
              strokeWidth="1.75"
              strokeLinecap="round"
              pathLength={100}
              className="vt-success-ring"
            />
            {/* Sculpted spring-drawn checkmark */}
            <path
              d="M8.1 12.35L10.75 15L16.1 9.35"
              stroke={`url(#${gradId})`}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={100}
              className="vt-success-check"
            />
            {/* Micro celebration diamond sparkles */}
            <circle
              cx="4.2"
              cy="4.8"
              r="1.05"
              fill="currentColor"
              className="vt-spark vt-spark-1"
            />
            <circle
              cx="19.8"
              cy="4.8"
              r="0.95"
              fill="currentColor"
              className="vt-spark vt-spark-2"
            />
            <circle
              cx="20.2"
              cy="18.8"
              r="0.9"
              fill="currentColor"
              className="vt-spark vt-spark-3"
            />
            <circle
              cx="4.2"
              cy="18.8"
              r="0.85"
              fill="currentColor"
              className="vt-spark vt-spark-4"
            />
          </svg>
        )}

        {variant === "error" && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="vt-svg vt-svg-error"
            focusable="false"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={gradId}
                x1="4"
                y1="4"
                x2="20"
                y2="20"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#fda4af" stopOpacity="1" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
              </linearGradient>
            </defs>
            {/* Geometric precision octagon shield */}
            <path
              d="M8.4 3.4H15.6L20.6 8.4V15.6L15.6 20.6H8.4L3.4 15.6V8.4L8.4 3.4Z"
              fill="currentColor"
              className="vt-error-fill"
            />
            <path
              d="M8.4 3.4H15.6L20.6 8.4V15.6L15.6 20.6H8.4L3.4 15.6V8.4L8.4 3.4Z"
              stroke={`url(#${gradId})`}
              strokeWidth="1.75"
              strokeLinejoin="round"
              pathLength={100}
              className="vt-error-frame"
            />
            {/* Dual sequential cross strokes */}
            <path
              d="M9.1 9.1L14.9 14.9"
              stroke={`url(#${gradId})`}
              strokeWidth="2.15"
              strokeLinecap="round"
              pathLength={100}
              className="vt-error-line-1"
            />
            <path
              d="M14.9 9.1L9.1 14.9"
              stroke={`url(#${gradId})`}
              strokeWidth="2.15"
              strokeLinecap="round"
              pathLength={100}
              className="vt-error-line-2"
            />
          </svg>
        )}

        {variant === "warning" && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="vt-svg vt-svg-warning"
            focusable="false"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={gradId}
                x1="12"
                y1="3"
                x2="12"
                y2="21"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#fde68a" stopOpacity="1" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
              </linearGradient>
            </defs>
            {/* Sculpted rounded triangle prism */}
            <path
              d="M10.42 4.65C11.12 3.43 12.88 3.43 13.58 4.65L20.38 16.45C21.08 17.67 20.2 19.2 18.8 19.2H5.2C3.8 19.2 2.92 17.67 3.62 16.45L10.42 4.65Z"
              fill="currentColor"
              className="vt-warning-fill"
            />
            <path
              d="M10.42 4.65C11.12 3.43 12.88 3.43 13.58 4.65L20.38 16.45C21.08 17.67 20.2 19.2 18.8 19.2H5.2C3.8 19.2 2.92 17.67 3.62 16.45L10.42 4.65Z"
              stroke={`url(#${gradId})`}
              strokeWidth="1.75"
              strokeLinejoin="round"
              pathLength={100}
              className="vt-warning-frame"
            />
            {/* Drop-in exclamation stem & dot */}
            <path
              d="M12 9.1V13.15"
              stroke={`url(#${gradId})`}
              strokeWidth="2.1"
              strokeLinecap="round"
              pathLength={100}
              className="vt-warning-stem"
            />
            <circle cx="12" cy="16.1" r="1.2" fill={`url(#${gradId})`} className="vt-warning-dot" />
          </svg>
        )}

        {variant === "info" && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="vt-svg vt-svg-info"
            focusable="false"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={gradId}
                x1="4"
                y1="4"
                x2="20"
                y2="20"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#bae6fd" stopOpacity="1" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
              </linearGradient>
            </defs>
            <circle cx="12" cy="12" r="8.75" fill="currentColor" className="vt-info-fill" />
            <circle
              cx="12"
              cy="12"
              r="8.75"
              stroke={`url(#${gradId})`}
              strokeWidth="1.75"
              pathLength={100}
              className="vt-info-ring"
            />
            {/* Orbital glint arc */}
            <circle
              cx="12"
              cy="12"
              r="8.75"
              stroke="#ffffff"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray="16 84"
              pathLength={100}
              className="vt-info-glint"
            />
            <circle cx="12" cy="8.25" r="1.25" fill={`url(#${gradId})`} className="vt-info-dot" />
            <path
              d="M12 11.2V16.1"
              stroke={`url(#${gradId})`}
              strokeWidth="2.15"
              strokeLinecap="round"
              pathLength={100}
              className="vt-info-stem"
            />
          </svg>
        )}

        {variant === "loading" && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="vt-svg vt-svg-loading"
            focusable="false"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={gradId}
                x1="2"
                y1="2"
                x2="22"
                y2="22"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                <stop offset="65%" stopColor="#c4b5fd" stopOpacity="0.85" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.08" />
              </linearGradient>
              <linearGradient
                id={glowId}
                x1="20"
                y1="4"
                x2="4"
                y2="20"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            {/* Subtle track */}
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeOpacity="0.18"
              strokeWidth="1.8"
            />
            {/* Outer luminous orbital arc */}
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke={`url(#${gradId})`}
              strokeWidth="2.1"
              strokeLinecap="round"
              pathLength={100}
              className="vt-loader-outer"
            />
            {/* Counter-rotating inner gyroscope ring */}
            <circle
              cx="12"
              cy="12"
              r="5.3"
              stroke={`url(#${glowId})`}
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeDasharray="34 66"
              pathLength={100}
              className="vt-loader-inner"
            />
            {/* Breathing crystal core */}
            <circle cx="12" cy="12" r="2.1" fill="currentColor" className="vt-loader-core" />
          </svg>
        )}
      </span>
    </span>
  );
}
