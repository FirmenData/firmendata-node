/**
 * Retry policy. Mirrors the Python SDK exactly, so the two libraries behave
 * identically under failure.
 *
 * Three rules do the work:
 *
 * - **429 is always safe to retry, on any method.** The server rejects
 *   rate-limited calls before the handler runs — nothing happened, nothing
 *   was billed. Its `Retry-After` is authoritative: the client waits that
 *   long (plus up to a quarter second of jitter), and when it asks for longer
 *   than {@link MAX_RETRY_DELAY_SECONDS} the `RateLimitError` is raised at
 *   once instead of hanging the call. A 503's `Retry-After` is honoured the
 *   same way.
 *
 * - **5xx and connection failures are retried only for idempotent methods.**
 *   A `POST /v1/subscriptions` that fails with a 502 may already have created
 *   the subscription; replaying it would create a second one.
 *
 * - **Live calls are never replayed once they may have been billed.**
 *   `fetch_realtime=true` requests and document listings and downloads are
 *   billed when the server finishes them, whether or not the client is still
 *   waiting. A timeout, a gateway timeout, a connection that broke after the
 *   request went out, or a 5xx that is not the API's own problem document (a
 *   proxy's 502, Cloudflare's 520–524, an HTML error page) is therefore not
 *   retried — the call may have completed, and a retry could be billed a
 *   second time. Only a 5xx problem document from the API itself is retried:
 *   the API never bills a call whose handler failed.
 *
 * Backoff is exponential with **full jitter**. Without the jitter, every
 * client that trips the same limit together comes back at the same instant.
 */

export const IDEMPOTENT_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE']);

export const DEFAULT_MAX_RETRIES = 2;
/** The longest the client waits between two attempts, in seconds. */
export const MAX_RETRY_DELAY_SECONDS = 20;
const BASE_DELAY_MS = 500;
const MAX_DELAY_MS = MAX_RETRY_DELAY_SECONDS * 1000;
/**
 * Added on top of a server's `Retry-After`, so clients that were told the
 * same wait do not all come back in the same instant.
 */
const RETRY_AFTER_JITTER_MS = 250;

/**
 * Whether a live call answered with `statusCode` may still be billed.
 *
 * `fromApi` is `true` when the body is the API's own RFC 7807 problem
 * document (`application/problem+json` with a FirmenData `type`). The API
 * never bills a call whose handler failed, so such a 5xx is safe to replay.
 * Anything else — a timeout status, a proxy's 502, Cloudflare's 520–524 or an
 * HTML error page — may have come back after the server finished the call.
 */
export function liveCallMayHaveCompleted(statusCode: number, fromApi: boolean): boolean {
  if (statusCode === 408 || statusCode === 504) return true;
  return statusCode >= 500 && !fromApi;
}

export function shouldRetry(opts: {
  method: string;
  /** `undefined` for a transport failure — no response arrived. */
  statusCode?: number;
  attempt: number;
  maxRetries: number;
  /** The server's `Retry-After` on a 429 or 503, in seconds. */
  retryAfterSeconds?: number;
  /**
   * The request is billed when the server finishes it (`fetch_realtime=true`,
   * document listings and downloads). Such a request is only replayed when
   * it provably never reached the server, or the API itself answered with a
   * 5xx problem document.
   */
  live?: boolean;
  /** The error body is the API's own `application/problem+json` document. */
  fromApi?: boolean;
  /**
   * For a transport failure: `false` when the request provably never left
   * the client (DNS failure, connection refused). Defaults to `true`.
   */
  requestSent?: boolean;
}): boolean {
  const { method, statusCode, attempt, maxRetries, retryAfterSeconds } = opts;
  if (attempt >= maxRetries) return false;

  const idempotent = IDEMPOTENT_METHODS.has(method.toUpperCase());
  const live = opts.live === true;

  if (statusCode === undefined) {
    // Reset, timeout, DNS. A live call that may have arrived is not replayed.
    return idempotent && !(live && opts.requestSent !== false);
  }
  if (statusCode === 429) {
    // Never executed, so always replayable — unless the server asks for a
    // wait longer than we are prepared to block for.
    return retryAfterSeconds === undefined || retryAfterSeconds <= MAX_RETRY_DELAY_SECONDS;
  }
  if (
    statusCode === 503 &&
    retryAfterSeconds !== undefined &&
    retryAfterSeconds > MAX_RETRY_DELAY_SECONDS
  ) {
    return false; // busy for longer than we block for
  }
  if (statusCode === 408 || statusCode >= 500) {
    // A live call that may have finished could be billed twice.
    if (live && liveCallMayHaveCompleted(statusCode, opts.fromApi === true)) return false;
    return idempotent;
  }
  return false;
}

/**
 * Delay in milliseconds before the next attempt. `attempt` is 0-based. A
 * server `Retry-After` wins, plus up to 250 ms of jitter, within the 20 s cap.
 */
export function backoffMs(
  attempt: number,
  opts: { retryAfterSeconds?: number; random?: () => number } = {},
): number {
  const { retryAfterSeconds, random = Math.random } = opts;
  if (retryAfterSeconds !== undefined && retryAfterSeconds >= 0) {
    // The server knows when the window actually resets; guessing shorter
    // just burns another rejection.
    return Math.min(retryAfterSeconds * 1000 + random() * RETRY_AFTER_JITTER_MS, MAX_DELAY_MS);
  }
  const ceiling = Math.min(BASE_DELAY_MS * 2 ** attempt, MAX_DELAY_MS);
  return random() * ceiling;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
