const TRANSIENT_CODES = new Set(["P1001", "P1002", "P1017", "P2024"]);

const isTransientDbError = (err: unknown): boolean => {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; message?: string };
  if (e.code && TRANSIENT_CODES.has(e.code)) return true;
  const msg = (e.message ?? "").toLowerCase();
  return (
    msg.includes("server has closed the connection") ||
    msg.includes("connection terminated") ||
    msg.includes("timed out fetching a new connection") ||
    msg.includes("prepared statement") ||
    msg.includes("max clients") ||
    msg.includes("maxclientsinsessionmode") ||
    msg.includes("econnreset") ||
    msg.includes("can't reach database server")
  );
};

/**
 * Retries transient Postgres / pooler errors (cold TCP drops, brief pool
 * contention) up to `maxRetries` times with short jittered backoff.
 */
export async function withDbRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 2,
): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await operation();
    } catch (err) {
      if (attempt >= maxRetries || !isTransientDbError(err)) {
        throw err;
      }
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, attempt * 140));
    }
  }
}
