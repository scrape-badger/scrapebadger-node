/**
 * Configuration management for the ScrapeBadger SDK.
 */

export interface ScrapeBadgerConfig {
  /** API key for authentication */
  apiKey: string;
  /** Base URL for the API (default: https://scrapebadger.com) */
  baseUrl?: string;
  /** Timeout per attempt in ms. Defaults to 120000 for Google AI Mode search and 30000 otherwise. */
  timeout?: number;
  /** Maximum number of retry attempts (default: 3) */
  maxRetries?: number;
  /** Initial retry delay in milliseconds (default: 1000) */
  retryDelay?: number;
}

export interface ResolvedConfig {
  apiKey: string;
  baseUrl: string;
  timeout: number;
  /** Google AI Mode search can take 90 seconds to return an answer or Retry-After. */
  aiModeTimeout?: number;
  maxRetries: number;
  retryDelay: number;
}

const DEFAULT_BASE_URL = "https://scrapebadger.com";
const DEFAULT_TIMEOUT = 30000;
const DEFAULT_AI_MODE_TIMEOUT = 120_000;
const DEFAULT_MAX_RETRIES = 10;
const DEFAULT_RETRY_DELAY = 1000;

/**
 * Resolve configuration with defaults.
 */
export function resolveConfig(config: ScrapeBadgerConfig): ResolvedConfig {
  if (!config.apiKey) {
    throw new Error("API key is required");
  }

  return {
    apiKey: config.apiKey,
    baseUrl: config.baseUrl ?? DEFAULT_BASE_URL,
    timeout: config.timeout ?? DEFAULT_TIMEOUT,
    aiModeTimeout: config.timeout ?? DEFAULT_AI_MODE_TIMEOUT,
    maxRetries: config.maxRetries ?? DEFAULT_MAX_RETRIES,
    retryDelay: config.retryDelay ?? DEFAULT_RETRY_DELAY,
  };
}

/**
 * Load API key from environment variable.
 */
export function getApiKeyFromEnv(): string | undefined {
  if (typeof process !== "undefined" && process.env) {
    return process.env.SCRAPEBADGER_API_KEY;
  }
  return undefined;
}
