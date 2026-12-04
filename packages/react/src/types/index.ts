import type { CSSProperties, MouseEvent, ReactNode } from "react";

export type ToastVariant =
  | "default"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "loading"
  | "custom";

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type ToastTheme = "light" | "dark" | "system";

export type ResolvedTheme = "light" | "dark";

export type ToastStatus = "entering" | "visible" | "exiting";

export type PauseReason = "hover" | "focus" | "document-hidden" | "swipe" | "manual";

export type ToastGlassPreset = "subtle" | "frosted" | "crystal" | "solid";

export type ToastRadiusPreset = "sm" | "md" | "lg" | "pill";

export type ToastSize = "compact" | "default" | "comfortable";

export type ToastAnimationPreset = "spring" | "slide" | "fade" | "zoom" | "bounce" | "none";

export type ToastIconAnimationMode = "default" | "subtle" | "none";

export type ToastIconAnimation = ToastIconAnimationMode | boolean;

export type ToastProgressPosition = "bottom" | "top";

export type ToastCloseButtonPosition = "top-right" | "top-left" | "floating";

export type SwipeDirection = "left" | "right" | "up" | "down";

export interface ToastClassNames {
  toaster?: string;
  list?: string;
  toast?: string;
  body?: string;
  content?: string;
  title?: string;
  description?: string;
  icon?: string;
  actions?: string;
  actionButton?: string;
  cancelButton?: string;
  closeButton?: string;
  progress?: string;
  progressBar?: string;
  countBadge?: string;
}

export interface ToastIcons {
  success?: ReactNode;
  error?: ReactNode;
  warning?: ReactNode;
  info?: ReactNode;
  loading?: ReactNode;
  close?: ReactNode;
}

export interface VetraThemeTokens {
  fontFamily?: string;
  width?: string | number;
  radius?: string | number;
  blur?: string | number;
  saturate?: string;
  bg?: string;
  bgSolid?: string;
  border?: string;
  text?: string;
  textMuted?: string;
  shadow?: string;
  success?: string;
  error?: string;
  warning?: string;
  info?: string;
  loading?: string;
  default?: string;
  zIndex?: number;
}

export interface ToastAction {
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  ariaLabel?: string;
}

export interface CustomToastRenderContext {
  id: string;
  toast: ToastRecord;
  dismiss: () => void;
  pause: () => void;
  resume: () => void;
}

export type CustomToastRenderer = (context: CustomToastRenderContext) => ReactNode;

export interface ToastOptions {
  id?: string;
  title?: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  position?: ToastPosition;
  /** Duration in milliseconds before auto-dismiss. Use `Infinity` or `0` to disable auto-dismiss. */
  duration?: number;
  dismissible?: boolean;
  showProgress?: boolean;
  progressPosition?: ToastProgressPosition;
  progressHeight?: number;
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  swipeToDismiss?: boolean;
  swipeDirections?: readonly SwipeDirection[];
  /** Custom icon element. Pass `null` to hide the default variant icon. */
  icon?: ReactNode;
  iconAnimation?: ToastIconAnimation;
  glass?: ToastGlassPreset;
  radius?: ToastRadiusPreset;
  size?: ToastSize;
  animation?: ToastAnimationPreset;
  ambientGlow?: boolean;
  closeButton?: boolean;
  closeButtonPosition?: ToastCloseButtonPosition;
  showCloseOnHover?: boolean;
  sound?: boolean;
  haptic?: boolean;
  action?: ToastAction;
  cancel?: ToastAction;
  className?: string;
  classNames?: ToastClassNames;
  style?: CSSProperties;
  ariaLabel?: string;
  role?: "status" | "alert";
  /** Prevent showing a duplicate toast if an active toast shares the same dedupeKey or content. */
  dedupe?: boolean;
  /** Explicit deduplication key. Implies duplicate prevention when provided. */
  dedupeKey?: string;
  onDismiss?: (toast: ToastRecord) => void;
  onAutoClose?: (toast: ToastRecord) => void;
  customRender?: CustomToastRenderer;
}

export type ToastUpdateOptions = Partial<Omit<ToastOptions, "id">>;

export type VariantToastDefault = Partial<Omit<ToastOptions, "id" | "variant" | "title">>;

export interface ToastDefaultOptions extends VariantToastDefault {
  default?: VariantToastDefault;
  success?: VariantToastDefault;
  error?: VariantToastDefault;
  warning?: VariantToastDefault;
  info?: VariantToastDefault;
  loading?: VariantToastDefault;
  custom?: VariantToastDefault;
}

export interface ToastRecord {
  readonly id: string;
  readonly variant: ToastVariant;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly position?: ToastPosition;
  readonly duration: number;
  readonly remainingTime: number;
  readonly startedAt: number | null;
  readonly paused: boolean;
  readonly pauseReasons: ReadonlySet<PauseReason>;
  readonly status: ToastStatus;
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly dismissible: boolean;
  readonly showProgress: boolean;
  readonly progressPosition?: ToastProgressPosition;
  readonly progressHeight?: number;
  readonly pauseOnHover: boolean;
  readonly pauseOnFocus: boolean;
  readonly swipeToDismiss: boolean;
  readonly swipeDirections?: readonly SwipeDirection[];
  readonly icon?: ReactNode;
  readonly iconAnimation?: ToastIconAnimation;
  readonly glass?: ToastGlassPreset;
  readonly radius?: ToastRadiusPreset;
  readonly size?: ToastSize;
  readonly animation?: ToastAnimationPreset;
  readonly ambientGlow?: boolean;
  readonly closeButton?: boolean;
  readonly closeButtonPosition?: ToastCloseButtonPosition;
  readonly showCloseOnHover?: boolean;
  readonly sound?: boolean;
  readonly haptic?: boolean;
  readonly action?: ToastAction;
  readonly cancel?: ToastAction;
  readonly className?: string;
  readonly classNames?: ToastClassNames;
  readonly style?: CSSProperties;
  readonly ariaLabel?: string;
  readonly role: "status" | "alert";
  readonly dedupeKey?: string;
  readonly count: number;
  readonly timerRevision: number;
  readonly onDismiss?: (toast: ToastRecord) => void;
  readonly onAutoClose?: (toast: ToastRecord) => void;
  readonly customRender?: CustomToastRenderer;
}

export interface ToastStoreConfig {
  defaultDuration: number;
  visibleToasts: number;
  exitDuration: number;
  preventDuplicates: boolean;
  toastOptions?: ToastDefaultOptions;
}

export interface ToastStoreSnapshot {
  readonly toasts: readonly ToastRecord[];
  readonly queue: readonly ToastRecord[];
}

export interface ToastPromiseDescriptor {
  title: ReactNode;
  description?: ReactNode;
  duration?: number;
  icon?: ReactNode;
  action?: ToastAction;
  cancel?: ToastAction;
  showProgress?: boolean;
}

export type ToastPromiseMessage<TArg = undefined> =
  | ReactNode
  | ToastPromiseDescriptor
  | ((value: TArg) => ReactNode | ToastPromiseDescriptor);

export interface ToastPromiseMessages<TData, TError = unknown> {
  loading: ReactNode | ToastPromiseDescriptor;
  success: ToastPromiseMessage<TData>;
  error: ToastPromiseMessage<TError>;
  finally?: () => void;
}

export interface ToastPromiseResult<TData> {
  readonly id: string;
  unwrap: () => Promise<TData>;
}

export interface ToasterProps {
  position?: ToastPosition;
  theme?: ToastTheme;
  duration?: number;
  visibleToasts?: number;
  gap?: number;
  offset?: number | string;
  expand?: boolean;
  glass?: ToastGlassPreset;
  radius?: ToastRadiusPreset;
  size?: ToastSize;
  ambientGlow?: boolean;
  themeTokens?: VetraThemeTokens;
  animation?: ToastAnimationPreset;
  iconAnimation?: ToastIconAnimation;
  progressPosition?: ToastProgressPosition;
  progressHeight?: number;
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  swipeToDismiss?: boolean;
  swipeDirections?: readonly SwipeDirection[];
  showProgress?: boolean;
  closeButton?: boolean;
  closeButtonPosition?: ToastCloseButtonPosition;
  showCloseOnHover?: boolean;
  preventDuplicates?: boolean;
  richColors?: boolean;
  icons?: ToastIcons;
  classNames?: ToastClassNames;
  hotkey?: readonly string[];
  sound?: boolean;
  haptic?: boolean;
  onToastShow?: (toast: ToastRecord) => void;
  toastOptions?: ToastDefaultOptions;
  dir?: "ltr" | "rtl" | "auto";
  className?: string;
  toastClassName?: string;
  style?: CSSProperties;
  containerAriaLabel?: string;
  portalContainer?: HTMLElement | null;
  /** Animation exit duration in ms matching CSS exit keyframe duration. */
  exitDuration?: number;
}
