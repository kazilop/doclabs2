const buckets = new Map<string, number[]>();

/**
 * Простое ограничение частоты запросов к ФГИС на пользователя (in-memory).
 */
export function assertFgisRateLimit(userId: string, maxPerWindow = 20, windowMs = 60_000): void {
  const now = Date.now();
  const prev = buckets.get(userId) ?? [];
  const fresh = prev.filter((t) => now - t < windowMs);
  if (fresh.length >= maxPerWindow) {
    throw new Error("Слишком много запросов к ФГИС. Подождите минуту и попробуйте снова.");
  }
  fresh.push(now);
  buckets.set(userId, fresh);
}
