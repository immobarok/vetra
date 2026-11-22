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
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  swipeToDismiss?: boolean;
  /** Custom icon element. Pass `null` to hide the default variant icon. */
  icon?: ReactNode;
  action?: ToastAction;
  cancel?: ToastAction;
  className?: string;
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
  readonly pauseOnHover: boolean;
  readonly pauseOnFocus: boolean;
  readonly swipeToDismiss: boolean;
  readonly icon?: ReactNode;
  readonly action?: ToastAction;
  readonly cancel?: ToastAction;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly ariaLabel?: string;
  readonly role: "status" | "alert";
  readonly dedupeKey?: string;
  readonly count: number;
  readonly onDismiss?: (toast: ToastRecord) => void;
  readonly onAutoClose?: (toast: ToastRecord) => void;
  readonly customRender?: CustomToastRenderer;
}

export interface ToastStoreConfig {
  defaultDuration: number;
  visibleToasts: number;
  exitDuration: number;
  preventDuplicates: boolean;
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
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  swipeToDismiss?: boolean;
  showProgress?: boolean;
  closeButton?: boolean;
  preventDuplicates?: boolean;
  richColors?: boolean;
  dir?: "ltr" | "rtl" | "auto";
  className?: string;
  toastClassName?: string;
  style?: CSSProperties;
  containerAriaLabel?: string;
  portalContainer?: HTMLElement | null;
  /** Animation exit duration in ms matching CSS exit keyframe duration. */
  exitDuration?: number;
}
