export function parseEmotionScore(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new Error("score must be an integer.");
  }

  if (value < 0 || value > 10) {
    throw new Error("score must be between 0 and 10.");
  }

  return value;
}

export function parseRange(value: string | null): number {
  if (value === null) {
    return 30;
  }

  const range = Number(value);
  if (!Number.isInteger(range) || range < 1 || range > 366) {
    throw new Error("range must be an integer between 1 and 366.");
  }

  return range;
}

