import { type ReactNode, useId } from "react";
import type { ToastIconAnimationMode, ToastVariant } from "../types/index.js";
import { cx } from "../utils/merge.js";

export interface ToastIconProps {
  variant: ToastVariant;
  icon?: ReactNode;
  animationMode?: ToastIconAnimationMode;
  className?: string;
}

const ERROR_PATH = "M8.4 3.4H15.6L20.6 8.4V15.6L15.6 20.6H8.4L3.4 15.6V8.4L8.4 3.4Z";
const WARNING_PATH =
  "M10.42 4.65C11.12 3.43 12.88 3.43 13.58 4.65L20.38 16.45C21.08 17.67 20.2 19.2 18.8 19.2H5.2C3.8 19.2 2.92 17.67 3.62 16.45L10.42 4.65Z";
const SPARKS: ReadonlyArray<readonly [number, number, number]> = [
  [4.2, 4.8, 1.05],
  [19.8, 4.8, 0.95],
  [20.2, 18.8, 0.9],
  [4.2, 18.8, 0.85],
];

const GRADIENT_CFG: Record<
  Exclude<ToastVariant, "default" | "custom">,
  readonly [number, number, number, number, string, string, number?, number?]
> = {
  success: [4, 4, 20, 20, "currentColor", "#a7f3d0", 1, 0.95],
  error: [4, 4, 20, 20, "#fda4af", "currentColor"],
  warning: [12, 3, 12, 21, "#fde68a", "currentColor"],
  info: [4, 4, 20, 20, "#bae6fd", "currentColor"],
  loading: [2, 2, 22, 22, "currentColor", "currentColor", 1, 0.08],
};

export function ToastIcon({
  variant,
  icon,
  animationMode = "default",
  className,
}: ToastIconProps): ReactNode {
  const uid = useId();

  if (icon === null) return null;

  if (icon !== undefined) {
    return (
      <span
        className={cx("vt-icon-badge vt-icon-badge-custom", className)}
        data-vt-icon=""
        data-vt-icon-animation={animationMode}
        aria-hidden="true"
      >
        <span className="vt-icon-inner">{icon}</span>
      </span>
    );
  }

  if (variant === "default" || variant === "custom") return null;

  const gradId = `vt-grad-${uid}`;
  const glowId = `vt-glow-${uid}`;
  const strokeUrl = `url(#${gradId})`;
  const [x1, y1, x2, y2, c0, c1, o0 = 1, o1 = 1] = GRADIENT_CFG[variant];

  return (
    <span
      key={variant}
      className={cx("vt-icon-badge", className)}
      data-vt-icon=""
      data-vt-variant={variant}
      data-vt-icon-animation={animationMode}
      aria-hidden="true"
    >
      <span className="vt-icon-pulse" aria-hidden="true" />
      <span className="vt-icon-inner">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`vt-svg vt-svg-${variant}`}
          focusable="false"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={gradId}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={c0} stopOpacity={o0} />
              {variant === "loading" && (
                <stop offset="65%" stopColor="#c4b5fd" stopOpacity="0.85" />
              )}
              <stop offset="100%" stopColor={c1} stopOpacity={o1} />
            </linearGradient>
            {variant === "loading" && (
              <linearGradient
                id={glowId}
                x1="20"
                y1="4"
                x2="4"
                y2="20"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#fff" stopOpacity="0.85" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.1" />
              </linearGradient>
            )}
          </defs>

          {variant === "success" && (
            <>
              <circle cx="12" cy="12" r="8.75" fill="currentColor" className="vt-success-fill" />
              <circle
                cx="12"
                cy="12"
                r="8.75"
                stroke={strokeUrl}
                strokeWidth="1.75"
                strokeLinecap="round"
                pathLength={100}
                className="vt-success-ring"
              />
              <path
                d="M8.1 12.35L10.75 15L16.1 9.35"
                stroke={strokeUrl}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                className="vt-success-check"
              />
              {SPARKS.map(([cxVal, cyVal, r], i) => (
                <circle
                  key={i}
                  cx={cxVal}
                  cy={cyVal}
                  r={r}
                  fill="currentColor"
                  className={`vt-spark vt-spark-${i + 1}`}
                />
              ))}
            </>
          )}

          {variant === "error" && (
            <>
              <path d={ERROR_PATH} fill="currentColor" className="vt-error-fill" />
              <path
                d={ERROR_PATH}
                stroke={strokeUrl}
                strokeWidth="1.75"
                strokeLinejoin="round"
                pathLength={100}
                className="vt-error-frame"
              />
              <path
                d="M9.1 9.1L14.9 14.9"
                stroke={strokeUrl}
                strokeWidth="2.15"
                strokeLinecap="round"
                pathLength={100}
                className="vt-error-line-1"
              />
              <path
                d="M14.9 9.1L9.1 14.9"
                stroke={strokeUrl}
                strokeWidth="2.15"
                strokeLinecap="round"
                pathLength={100}
                className="vt-error-line-2"
              />
            </>
          )}

          {variant === "warning" && (
            <>
              <path d={WARNING_PATH} fill="currentColor" className="vt-warning-fill" />
              <path
                d={WARNING_PATH}
                stroke={strokeUrl}
                strokeWidth="1.75"
                strokeLinejoin="round"
                pathLength={100}
                className="vt-warning-frame"
              />
              <path
                d="M12 9.1V13.15"
                stroke={strokeUrl}
                strokeWidth="2.1"
                strokeLinecap="round"
                pathLength={100}
                className="vt-warning-stem"
              />
              <circle cx="12" cy="16.1" r="1.2" fill={strokeUrl} className="vt-warning-dot" />
            </>
          )}

          {variant === "info" && (
            <>
              <circle cx="12" cy="12" r="8.75" fill="currentColor" className="vt-info-fill" />
              <circle
                cx="12"
                cy="12"
                r="8.75"
                stroke={strokeUrl}
                strokeWidth="1.75"
                pathLength={100}
                className="vt-info-ring"
              />
              <circle
                cx="12"
                cy="12"
                r="8.75"
                stroke="#fff"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeDasharray="16 84"
                pathLength={100}
                className="vt-info-glint"
              />
              <circle cx="12" cy="8.25" r="1.25" fill={strokeUrl} className="vt-info-dot" />
              <path
                d="M12 11.2V16.1"
                stroke={strokeUrl}
                strokeWidth="2.15"
                strokeLinecap="round"
                pathLength={100}
                className="vt-info-stem"
              />
            </>
          )}

          {variant === "loading" && (
            <>
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1.8"
              />
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke={strokeUrl}
                strokeWidth="2.1"
                strokeLinecap="round"
                pathLength={100}
                className="vt-loader-outer"
              />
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
              <circle cx="12" cy="12" r="2.1" fill="currentColor" className="vt-loader-core" />
            </>
          )}
        </svg>
      </span>
    </span>
  );
}
