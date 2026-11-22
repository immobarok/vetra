export function cx(...values: Array<string | false | null | undefined>): string {
  let result = "";
  for (const value of values) {
    if (value) {
      result = result ? `${result} ${value}` : value;
    }
  }
  return result;
}

export function isFiniteDuration(duration: number): boolean {
  return Number.isFinite(duration) && duration > 0;
}
