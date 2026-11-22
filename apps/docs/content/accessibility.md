# Accessibility Guide

Vetra Toast is engineered with accessibility as a primary requirement:

1. **Semantic ARIA Roles**:
   - `error` and `warning` notifications use `role="alert"` and `aria-live="assertive"`.
   - `success`, `info`, `loading`, and `default` notifications use `role="status"` and `aria-live="polite"`.
2. **Focus & Keyboard Interaction**:
   - Every toast card is focusable (`tabIndex={0}`) with a high-visibility `:focus-visible` outline.
   - Focusing a toast or any action/close button inside it pauses the auto-dismiss timer (`pauseReasons` tracks `"focus"` independently of `"hover"`).
   - Pressing `Escape` while focus is inside a dismissible toast closes it immediately.
3. **Tab Visibility Awareness**:
   - Timers automatically pause when the browser tab becomes hidden (`document.visibilitychange`) so users never miss time-sensitive notifications while switching tabs.
4. **Motion & Transparency Preferences**:
   - Honors both `prefers-reduced-motion: reduce` and `prefers-reduced-transparency: reduce`.
