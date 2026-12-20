/**
 * Custom exceptions for the ScrapeBadger SDK.
 */

/**
 * Base error class for all ScrapeBadger errors.
 */
export class ScrapeBadgerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ScrapeBadgerError";
    Object.setPrototypeOf(this, ScrapeBadgerError.prototype);
  }
}

/**
 * Raised when authentication fails (invalid or missing API key).
 */
export class AuthenticationError extends ScrapeBadgerError {
  constructor(message = "Authentication failed. Check your API key.") {
    super(message);
    this.name = "AuthenticationError";
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Raised when the API key is not permitted to call this API (HTTP 403,
 * `error: "insufficient_scope"`). Keys can be restricted to specific APIs in
 * the dashboard; a refused call is not charged.
 *
 * Extends `AuthenticationError`, which is what a 403 threw before 0.52.0.
 */
export class PermissionDeniedError extends AuthenticationError {
  /** The API the request needed, e.g. `"twitter"` */
  readonly requiredScope: string | undefined;
  /** The APIs this key may call */
  readonly allowedScopes: string[];

  constructor(
    message = "This API key is not permitted to call this API.",
    requiredScope?: string,
    allowedScopes: string[] = []
  ) {
    super(message);
    this.name = "PermissionDeniedError";
    this.requiredScope = requiredScope;
    this.allowedScopes = allowedScopes;
    Object.setPrototypeOf(this, PermissionDeniedError.prototype);
  }
}

/**
 * Raised when the API key is restricted to IP addresses and this request came
 * from another one (HTTP 403, `error: "ip_not_allowed"`). Not charged.
 */
export class IPNotAllowedError extends PermissionDeniedError {
  /** The address ScrapeBadger saw (null when relayed, e.g. via the hosted MCP server) */
  readonly clientIp: string | null;

  constructor(
    message = "This API key may not be used from this IP address.",
    clientIp: string | null = null
  ) {
    super(message);
    this.name = "IPNotAllowedError";
    this.clientIp = clientIp;
    Object.setPrototypeOf(this, IPNotAllowedError.prototype);
  }
}

/**
 * Raised for a 429: usually the account is already at its max concurrency.
 *
 * Every account has a max concurrency: how many requests it may have in
 * flight at the same time, across all of its API keys. A request over that
 * number is refused with 429 (`error: "concurrency_limit_exceeded"`) before it
 * runs, so it is not charged; retry it as soon as one of your running requests
 * finishes. Agent trial keys run one call at a time and answer 429
 * (`error: "trial_concurrency"`) the same way. Other 429s (e.g.
 * `error: "rate_limited"` from an endpoint's own cap) throw this too, without
 * `maxConcurrency`.
 *
 * With the default `retry` mode the client retries a 429, waiting at least
 * `retryAfter` seconds; this is thrown once retries run out.
 */
export class RateLimitError extends ScrapeBadgerError {
  /** How many requests the account may run at once (1 for an agent trial key), if the response said. */
  readonly maxConcurrency: number | undefined;
  /** How many of its requests were running when this one was refused, if the response said. */
  readonly concurrentRequests: number | undefined;
  /** Seconds to wait before retrying, from the `Retry-After` header (default 1). */
  readonly retryAfter: number;

  constructor(
    message = "Too many concurrent requests.",
    options?: { maxConcurrency?: number; concurrentRequests?: number; retryAfter?: number }
  ) {
    super(message);
    this.name = "RateLimitError";
    this.maxConcurrency = options?.maxConcurrency;
    this.concurrentRequests = options?.concurrentRequests;
    this.retryAfter = options?.retryAfter ?? 1;
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

/**
 * Raised when the requested resource is not found.
 */
export class NotFoundError extends ScrapeBadgerError {
  /** The resource type that was not found */
  readonly resourceType: string | undefined;
  /** The resource ID that was not found */
  readonly resourceId: string | undefined;

  constructor(message = "Resource not found.", resourceType?: string, resourceId?: string) {
    super(message);
    this.name = "NotFoundError";
    this.resourceType = resourceType;
    this.resourceId = resourceId;
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Raised when the request is invalid.
 */
export class ValidationError extends ScrapeBadgerError {
  /** Validation errors by field */
  readonly errors: Record<string, string[]> | undefined;

  constructor(message = "Validation error.", errors?: Record<string, string[]>) {
    super(message);
    this.name = "ValidationError";
    this.errors = errors;
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/** Why the Web Scraping API reported a target as blocked (SCR-306). */
export type BlockKind =
  "antibot" | "captcha" | "rate_limit" | "ip_ban" | "geo_block" | "auth_wall" | "empty" | "other";

/** The CAPTCHA gating a blocked page. */
export interface BlockingCaptcha {
  system: string;
  confidence: number;
  details?: string | null;
  version?: string | null;
  gate?: boolean;
  solvable?: boolean;
  params?: Record<string, unknown>;
}

/**
 * Raised when a web scrape hit an anti-bot wall on every attempt (HTTP 422,
 * `error: "blocking_page_detected"`). Extends `ValidationError`, which is
 * what this threw before 0.61.0, so existing handlers still match. Blocked
 * requests are not charged.
 *
 * @example
 * ```ts
 * try {
 *   await client.web.scrape({ url: "https://example.com" });
 * } catch (err) {
 *   if (err instanceof BlockedError) {
 *     console.log(err.blockKind, err.vendor, err.captcha?.params);
 *   }
 * }
 * ```
 */
export class BlockedError extends ValidationError {
  /** The wall's class; undefined on older responses */
  readonly blockKind: BlockKind | undefined;
  /** The protection vendor that served it, e.g. "cloudflare", "datadome", "aws_waf" */
  readonly vendor: string | undefined;
  /** The CAPTCHA gating the page when blockKind is "captcha" */
  readonly captcha: BlockingCaptcha | undefined;
  /** The scrape result the API returned with the block */
  readonly data: Record<string, unknown> | undefined;

  constructor(
    message = "Blocking page detected.",
    details: {
      blockKind?: BlockKind | null;
      vendor?: string | null;
      captcha?: BlockingCaptcha | null;
      data?: Record<string, unknown> | null;
    } = {}
  ) {
    super(message);
    this.name = "BlockedError";
    this.blockKind = details.blockKind ?? undefined;
    this.vendor = details.vendor ?? undefined;
    this.captcha = details.captcha ?? undefined;
    this.data = details.data ?? undefined;
    Object.setPrototypeOf(this, BlockedError.prototype);
  }
}

/**
 * Raised when the Web Scraping API refers a page to a dedicated API (HTTP 406,
 * `error: "use_dedicated_api"`): the page is on a site whose own ScrapeBadger
 * API reads the site's data (for example X, TikTok or Instagram), so the Web
 * Scraping API does not fetch it. Call that API instead. The request was not
 * charged, and retrying it gives the same answer.
 *
 * @example
 * ```ts
 * try {
 *   await client.web.scrape({ url: "https://x.com/someone" });
 * } catch (err) {
 *   if (err instanceof DedicatedAPIRequiredError) {
 *     console.log(`Use the ${err.dedicatedApi} API: ${err.docsUrl}`);
 *   }
 * }
 * ```
 */
export class DedicatedAPIRequiredError extends ScrapeBadgerError {
  /** HTTP status code (406) */
  readonly statusCode = 406;
  /** The API to use: "twitter", "tiktok" or "instagram" */
  readonly dedicatedApi: string | undefined;
  /** The API's documentation */
  readonly docsUrl: string | undefined;
  /** The page that was requested */
  readonly url: string | undefined;

  constructor(
    message = "Use the dedicated API for this site.",
    details: { dedicatedApi?: string | null; docsUrl?: string | null; url?: string | null } = {}
  ) {
    super(message);
    this.name = "DedicatedAPIRequiredError";
    this.dedicatedApi = details.dedicatedApi ?? undefined;
    this.docsUrl = details.docsUrl ?? undefined;
    this.url = details.url ?? undefined;
    Object.setPrototypeOf(this, DedicatedAPIRequiredError.prototype);
  }
}

/**
 * Raised when an internal server error occurs.
 */
export class ServerError extends ScrapeBadgerError {
  /** HTTP status code */
  readonly statusCode: number;

  constructor(message = "Internal server error.", statusCode = 500) {
    super(message);
    this.name = "ServerError";
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}

/**
 * Raised when the request times out.
 */
export class TimeoutError extends ScrapeBadgerError {
  /** Timeout duration in milliseconds */
  readonly timeout: number;

  constructor(message = "Request timed out.", timeout: number) {
    super(message);
    this.name = "TimeoutError";
    this.timeout = timeout;
    Object.setPrototypeOf(this, TimeoutError.prototype);
  }
}

/**
 * Raised when the account has insufficient credits.
 */
export class InsufficientCreditsError extends ScrapeBadgerError {
  /** Current credit balance */
  readonly creditsBalance: number | undefined;

  constructor(message = "Insufficient credits.", creditsBalance?: number) {
    super(message);
    this.name = "InsufficientCreditsError";
    this.creditsBalance = creditsBalance;
    Object.setPrototypeOf(this, InsufficientCreditsError.prototype);
  }
}

/**
 * Raised when the account is restricted.
 */
export class AccountRestrictedError extends ScrapeBadgerError {
  /** Reason for the restriction */
  readonly reason: string | undefined;

  constructor(message = "Account restricted.", reason?: string) {
    super(message);
    this.name = "AccountRestrictedError";
    this.reason = reason;
    Object.setPrototypeOf(this, AccountRestrictedError.prototype);
  }
}

/**
 * Raised when a resource conflict occurs (e.g. duplicate monitor name).
 *
 * Maps to HTTP 409 Conflict.
 *
 * @example
 * ```typescript
 * import { ConflictError } from "scrapebadger";
 *
 * try {
 *   await client.twitter.stream.createMonitor({
 *     name: "Existing Monitor",
 *     usernames: ["elonmusk"],
 *     pollIntervalSeconds: 10,
 *   });
 * } catch (err) {
 *   if (err instanceof ConflictError) {
 *     console.error("Monitor name already exists:", err.message);
 *   }
 * }
 * ```
 */
export class ConflictError extends ScrapeBadgerError {
  constructor(message = "Resource conflict.") {
    super(message);
    this.name = "ConflictError";
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

/**
 * Raised when the WebSocket stream connection fails or is terminated.
 *
 * Common codes:
 * - 4001 -- Invalid or missing API key (auth failure)
 * - 4003 -- Connection limit exceeded (max 5 per API key)
 * - 1001 -- Server closed due to pong timeout
 * - 0    -- Unknown/parse error
 *
 * @example
 * ```typescript
 * import { WebSocketStreamError } from "scrapebadger";
 *
 * try {
 *   for await (const event of client.twitter.stream.connectIter()) {
 *     // ...
 *   }
 * } catch (err) {
 *   if (err instanceof WebSocketStreamError && err.code === 4001) {
 *     console.error("API key rejected -- check your key");
 *   }
 * }
 * ```
 */
export class WebSocketStreamError extends ScrapeBadgerError {
  /** WebSocket close code or server error code */
  readonly code: number | undefined;

  constructor(message = "WebSocket stream error", code?: number) {
    super(message);
    this.name = "WebSocketStreamError";
    this.code = code;
    Object.setPrototypeOf(this, WebSocketStreamError.prototype);
  }
}
