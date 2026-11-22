let sequence = 0;

export function generateToastId(prefix = "vt"): string {
  sequence += 1;
  const randomPart =
    typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${sequence}-${randomPart}`;
}

export function resetIdSequence(): void {
  sequence = 0;
}
