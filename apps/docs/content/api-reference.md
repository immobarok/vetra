# API Reference

## Imperative Functions

### `toast(title, options?)`
Creates a default toast notification and returns its string `id`.

### Variant Helpers
- `toast.success(title, options?)`
- `toast.error(title, options?)`
- `toast.warning(title, options?)`
- `toast.info(title, options?)`
- `toast.loading(title, options?)` (defaults to `duration: Infinity`)

### `toast.promise(promiseOrFactory, messages, options?)`
Returns `{ id: string, unwrap: () => Promise<T> }`. Automatically handles rejections internally to prevent unhandled promise rejections.

### `toast.update(id, patch)`
Updates an active visible or queued toast in place. Transitioning from `loading` to another variant automatically starts auto-dismiss using the configured default duration unless overridden.

### `toast.dismiss(id)` / `toast.dismissAll()`
Dismisses a single toast or all visible and queued toasts with exit animation cleanup.

### `toast.custom(render, options?)`
Renders custom React elements with `{ id, toast, dismiss, pause, resume }` render props.

## Framework-Agnostic Core (`vetra-toast/core`)

You can import `createToastStore`, `defaultToastStore`, `createToastApi`, and `PauseableTimer` directly from `vetra-toast/core` without pulling React into non-UI modules.
