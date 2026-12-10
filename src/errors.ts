/**
 * Typed errors mapped from the API's RFC 7807 problem responses.
 *
 * Every non-2xx body looks like:
 *
 * ```json
 * {
 *   "type":   "https://api.firmendata.com/problems/insufficient-credits",
 *   "title":  "Insufficient credits.",
 *   "status": 402,
 *   "detail": "Your credit balance is too low for this request.",
 *   "message": "Your credit balance is too low for this request.",
 *   "instance": "/v1/companies/DEF1103R.HRB279792B/ubo",
 *   "request_id": "8e510d86-..."
 * }
 * ```
 *
 * A 422 adds `errors: [{ param, message }]`, one entry per offending
 * parameter.
 *
 * The subclass is chosen by the `type` slug rather than the status code: the
 * slug is the stable part of the contract, and one status can cover several
 * distinct failures. `requestId` survives on every error — quote it to
 * support and it identifies the exact call in our logs.
 *
 * Kept deliberately in step with the Python SDK's hierarchy so the two
 * libraries fail the same way.
 */

/** One offending parameter of a 422. */
export interface ValidationIssue {
  param: string;
  message: string;
}

/** A canonical company matching an incomplete German id. */
export interface CompanyIdCandidate {
  eu_id: string;
  name: string;
  is_deleted: boolean;
}

export interface Problem {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  /** Same text as `detail`, for HTTP clients that read a `message` field. */
  message?: string;
  instance?: string;
  request_id?: string;
  errors?: ValidationIssue[];
  candidates?: CompanyIdCandidate[];
}

export class FirmenDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
    // Required for `instanceof` to work when the package is compiled to ES5
    // by a consumer's bundler.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** The request never produced a response (DNS, TLS, socket reset). */
export class APIConnectionError extends FirmenDataError {}

/** The request exceeded the configured timeout. */
export class APITimeoutError extends APIConnectionError {}

/** A structured error response from the API. */
export class APIError extends FirmenDataError {
  readonly statusCode: number;
  readonly problemType?: string;
  readonly title?: string;
  readonly detail?: string;
  readonly instance?: string;
  readonly requestId?: string;
  /** Per-parameter validation failures. Only populated on 422. */
  readonly errors: ValidationIssue[];
  readonly headers: Record<string, string>;
  /**
   * The server's `Retry-After`, in seconds, on a 429 or 503 that sent one;
   * `undefined` otherwise. Wait at least this long before trying again.
   */
  readonly retryAfter?: number;

  constructor(
    message: string,
    init: {
      statusCode: number;
      problem?: Problem;
      headers?: Record<string, string>;
      retryAfter?: number;
    },
  ) {
    super(message);
    const p = init.problem ?? {};
    this.statusCode = init.statusCode;
    this.problemType = p.type;
    this.title = p.title;
    this.detail = p.detail;
    this.instance = p.instance;
    this.requestId = p.request_id ?? init.headers?.['x-request-id'];
    this.errors = p.errors ?? [];
    this.headers = init.headers ?? {};
    this.retryAfter = init.retryAfter;
  }

  /** `Name: message (request_id=...)`, like the Python SDK's `str(error)`. */
  override toString(): string {
    const base = `${this.name}: ${this.message}`;
    return this.requestId ? `${base} (request_id=${this.requestId})` : base;
  }
}

/** No valid API key — also raised when a keyless call uses a paid feature. */
export class AuthenticationError extends APIError {}
/** The key was valid but has expired. */
export class TokenExpiredError extends AuthenticationError {}
/** Not enough credits for this call. */
export class InsufficientCreditsError extends APIError {}
/** No such company, subscription or event. */
export class NotFoundError extends APIError {}
/** Conflicts with existing state. */
export class ConflictError extends APIError {}
/**
 * An incomplete German id matched several companies; retry with one of `candidates[].eu_id`.
 */
export class AmbiguousCompanyIdError extends ConflictError {
  readonly candidates: CompanyIdCandidate[];

  constructor(
    message: string,
    init: {
      statusCode: number;
      problem?: Problem;
      headers?: Record<string, string>;
    },
  ) {
    super(message, init);
    this.candidates = init.problem?.candidates ?? [];
  }
}
/** Bad parameters — see `.errors`. */
export class ValidationError extends APIError {}
/**
 * 5xx. Retried automatically for idempotent requests (live calls: see the
 * README). A 503 carries the server's `Retry-After` in `retryAfter`.
 */
export class ServerError extends APIError {}

/**
 * Rate limit exceeded. Raised once the retry budget is exhausted, or at once
 * when the server's `Retry-After` is longer than the client is prepared to
 * wait between attempts (20 seconds) — the keyless daily cap, for example.
 * `retryAfter` is the server's `Retry-After` in seconds; wait this long.
 */
export class RateLimitError extends APIError {}

const BY_SLUG: Record<string, new (m: string, i: never) => APIError> = {
  unauthenticated: AuthenticationError as never,
  'token-expired': TokenExpiredError as never,
  'insufficient-credits': InsufficientCreditsError as never,
  'not-found': NotFoundError as never,
  conflict: ConflictError as never,
  'ambiguous-company-id': AmbiguousCompanyIdError as never,
  'validation-error': ValidationError as never,
  'rate-limit-exceeded': RateLimitError as never,
};

const BY_STATUS: Record<number, new (m: string, i: never) => APIError> = {
  401: AuthenticationError as never,
  402: InsufficientCreditsError as never,
  404: NotFoundError as never,
  409: ConflictError as never,
  422: ValidationError as never,
  429: RateLimitError as never,
};

function retryAfterSeconds(headers: Record<string, string>): number | undefined {
  const raw = headers['retry-after'];
  if (!raw) return undefined;
  const n = Number(raw);
  // The HTTP-date form is legal but this API always sends seconds. Rather
  // than guess at a date parse, fall through to the caller's own backoff.
  return Number.isFinite(n) ? n : undefined;
}

/** The API's own RFC 7807 problem documents carry a `type` under this URI. */
const PROBLEM_TYPE_PREFIX = 'https://api.firmendata.com/problems/';

/**
 * Whether an error body is the API's own RFC 7807 problem document. A proxy's
 * 502, Cloudflare's 520–524 or an HTML error page is not.
 */
export function isApiProblem(headers: Record<string, string>, body: unknown): boolean {
  const contentType = (headers['content-type'] ?? '').split(';', 1)[0]!.trim().toLowerCase();
  if (contentType !== 'application/problem+json') return false;
  if (body === null || typeof body !== 'object') return false;
  const type = (body as { type?: unknown }).type;
  return typeof type === 'string' && type.startsWith(PROBLEM_TYPE_PREFIX);
}

/**
 * Turn a non-2xx response into the most specific error available. `note` is
 * appended to the message (the client uses it to say a live call may have
 * been billed).
 */
export function buildError(
  statusCode: number,
  body: unknown,
  headers: Record<string, string>,
  note?: string,
): APIError {
  const problem: Problem = body !== null && typeof body === 'object' ? (body as Problem) : {};

  const slug =
    typeof problem.type === 'string'
      ? problem.type.replace(/\/$/, '').split('/').pop()
      : undefined;

  const Cls =
    (slug ? BY_SLUG[slug] : undefined) ??
    BY_STATUS[statusCode] ??
    (statusCode >= 500 ? ServerError : APIError);

  let message = problem.detail ?? problem.message ?? problem.title ?? `HTTP ${statusCode}`;
  if (note) message = `${message}${message.endsWith('.') ? '' : '.'} ${note}`;
  const init = {
    statusCode,
    problem,
    headers,
    ...(statusCode === 429 || statusCode === 503 || Cls === (RateLimitError as never)
      ? { retryAfter: retryAfterSeconds(headers) }
      : {}),
  };
  return new Cls(message, init as never);
}
