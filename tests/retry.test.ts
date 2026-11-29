import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { BaseClient } from "../src/internal/client.js";
import { resolveConfig } from "../src/internal/config.js";
import {
  AuthenticationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
  ServerError,
} from "../src/internal/exceptions.js";

/** Build a JSON Response the client's handleResponse understands. */
const jsonResponse = (
  status: number,
  body: unknown = {},
  headers: Record<string, string> = {}
): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });

/** Client with a near-zero backoff so tests don't actually wait. */
const makeClient = (maxRetries = 5): BaseClient =>
  new BaseClient(resolveConfig({ apiKey: "test-key", maxRetries, retryDelay: 1 }));

describe("retry behaviour", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    // The retry path logs a warning per attempt; keep test output readable.
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe("transient server errors", () => {
    // Regression: ServerError extends ScrapeBadgerError, and the retry loop
    // rethrew every ScrapeBadgerError except RateLimitError — so no 5xx was
    // ever retried and the ServerError warning branch was dead code.
    it.each([500, 502, 503, 504])(
      "retries a %i and returns the eventual success",
      async (status) => {
        fetchMock
          .mockResolvedValueOnce(jsonResponse(status, { detail: "upstream blip" }))
          .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

        const result = await makeClient().request<{ ok: boolean }>("/v1/test");

        expect(result).toEqual({ ok: true });
        expect(fetchMock).toHaveBeenCalledTimes(2);
      }
    );

    it("recovers from the real-world 502 then 500 sequence", async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(502, { detail: "Bad Gateway" }))
        .mockResolvedValueOnce(jsonResponse(500, { detail: "Internal Server Error" }))
        .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

      const result = await makeClient().request<{ ok: boolean }>("/v1/test");

      expect(result).toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it("gives up with a ServerError once retries are exhausted", async () => {
      // A fresh Response per call — a body can only be consumed once.
      fetchMock.mockImplementation(() =>
        Promise.resolve(jsonResponse(503, { detail: "still down" }))
      );

      await expect(makeClient(2).request("/v1/test")).rejects.toBeInstanceOf(ServerError);
      // initial attempt + 2 retries
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });
  });

  describe("Retry-After backpressure", () => {
    beforeEach(() => {
      vi.stubEnv("TZ", "America/New_York");
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-09-07T12:00:00Z"));
    });

    afterEach(() => vi.unstubAllEnvs());

    it.each([
      [503, "5", 5000],
      [503, "Mon, 07 Sep 2026 12:00:07 GMT", 7000],
      [503, "Monday, 07-Sep-26 12:00:07 GMT", 7000],
      [503, "Mon Sep  7 12:00:07 2026", 7000],
      [429, "5", 5000],
    ])("waits for a %i Retry-After %s before retrying", async (status, header, delay) => {
      fetchMock
        .mockResolvedValueOnce(
          jsonResponse(status, { error: "concurrency_limit_exceeded" }, { "Retry-After": header })
        )
        .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

      const result = makeClient().request("/v1/google/ai-mode/search");
      await vi.advanceTimersByTimeAsync(delay - 1);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it.each([
      "",
      "invalid",
      "-1",
      "-2",
      "1.5",
      "Infinity",
      "NaN",
      "999999999999999999999999",
      "2026-09-08",
      "9.8.2026",
      "08 Sep 2026",
      "Mon Sep 07 2026 12:00:07 GMT+0000",
      "Mon, 07 Sep 2026 11:59:00 GMT",
    ])("uses normal backoff for an unusable Retry-After %s", async (header) => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(503, {}, { "Retry-After": header }))
        .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

      const result = makeClient().request("/v1/test");
      await vi.advanceTimersByTimeAsync(0);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("does not shorten a longer configured backoff", async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(503, {}, { "Retry-After": "1" }))
        .mockResolvedValueOnce(jsonResponse(200, { ok: true }));
      const client = new BaseClient(resolveConfig({ apiKey: "test-key", retryDelay: 6000 }));

      const result = client.request("/v1/test");
      await vi.advanceTimersByTimeAsync(5999);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
    });

    it("does not carry a previous response's delay into a network retry", async () => {
      fetchMock
        .mockResolvedValueOnce(jsonResponse(503, {}, { "Retry-After": "5" }))
        .mockRejectedValueOnce(new TypeError("fetch failed"))
        .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

      const result = makeClient().request("/v1/test");
      await vi.advanceTimersByTimeAsync(5001);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });

    it("does not add retries when they are disabled", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(503, {}, { "Retry-After": "5" }));

      await expect(makeClient(0).request("/v1/test")).rejects.toBeInstanceOf(ServerError);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe("timeouts and network faults", () => {
    it("retries a request timeout", async () => {
      const abort = new Error("The operation was aborted");
      abort.name = "AbortError";
      fetchMock.mockRejectedValueOnce(abort).mockResolvedValueOnce(jsonResponse(200, { ok: true }));

      const result = await makeClient().request<{ ok: boolean }>("/v1/test");

      expect(result).toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("retries a raw network failure from fetch", async () => {
      fetchMock
        .mockRejectedValueOnce(new TypeError("fetch failed"))
        .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

      const result = await makeClient().request<{ ok: boolean }>("/v1/test");

      expect(result).toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
  });

  describe("429 concurrency limit", () => {
    const CONCURRENCY_BODY = {
      error: "concurrency_limit_exceeded",
      detail:
        "Too many concurrent requests: this account allows 5 at a time and 5 are already running.",
      max_concurrency: 5,
      concurrent_requests: 5,
    };

    it("throws a RateLimitError with the body's concurrency fields", async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse(429, CONCURRENCY_BODY, {
          "Retry-After": "1",
          "X-Concurrency-Limit": "5",
          "X-Concurrency-Remaining": "0",
        })
      );

      const error = await makeClient(0)
        .request("/v1/test")
        .catch((e: unknown) => e);

      expect(error).toBeInstanceOf(RateLimitError);
      const rateLimit = error as RateLimitError;
      expect(rateLimit.maxConcurrency).toBe(5);
      expect(rateLimit.concurrentRequests).toBe(5);
      expect(rateLimit.retryAfter).toBe(1);
      expect(rateLimit.message).toMatch(/^Too many concurrent requests: this account allows 5/);
      expect(rateLimit).not.toHaveProperty("limit");
      expect(rateLimit).not.toHaveProperty("remaining");
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("reads an agent trial key's trial_concurrency 429 as max concurrency 1", async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse(
          429,
          {
            error: "trial_concurrency",
            detail: "Trial keys run one call at a time. Wait for the previous call.",
          },
          { "Retry-After": "2" }
        )
      );

      const error = (await makeClient(0)
        .request("/v1/test")
        .catch((e: unknown) => e)) as RateLimitError;

      expect(error).toBeInstanceOf(RateLimitError);
      expect(error.maxConcurrency).toBe(1);
      expect(error.concurrentRequests).toBeUndefined();
      expect(error.retryAfter).toBe(2);
    });

    it.each([
      [{}, undefined],
      [{ error: "rate_limited", detail: "Too many reports from this key" }, undefined],
      [{ max_concurrency: "5", concurrent_requests: 1.5 }, "invalid"],
      [{ max_concurrency: true }, "-1"],
    ])(
      "leaves unusable fields undefined and defaults retryAfter to 1 (%j)",
      async (body, header) => {
        fetchMock.mockResolvedValueOnce(
          jsonResponse(429, body, header === undefined ? {} : { "Retry-After": header })
        );

        const error = (await makeClient(0)
          .request("/v1/test")
          .catch((e: unknown) => e)) as RateLimitError;

        expect(error).toBeInstanceOf(RateLimitError);
        expect(error.maxConcurrency).toBeUndefined();
        expect(error.concurrentRequests).toBeUndefined();
        expect(error.retryAfter).toBe(1);
      }
    );

    it("reads an HTTP-date Retry-After as seconds", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-09-07T12:00:00Z"));
      fetchMock.mockResolvedValueOnce(
        jsonResponse(429, CONCURRENCY_BODY, { "Retry-After": "Mon, 07 Sep 2026 12:00:07 GMT" })
      );

      const error = (await makeClient(0)
        .request("/v1/test")
        .catch((e: unknown) => e)) as RateLimitError;

      expect(error.retryAfter).toBe(7);
    });

    it("retries after at least 1 s when the 429 has no Retry-After", async () => {
      vi.useFakeTimers();
      fetchMock
        .mockResolvedValueOnce(jsonResponse(429, CONCURRENCY_BODY))
        .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

      // retryDelay is 1 ms: the 1 s floor comes from RateLimitError.retryAfter.
      const result = makeClient().request("/v1/test");
      await vi.advanceTimersByTimeAsync(999);
      expect(fetchMock).toHaveBeenCalledTimes(1);
      await vi.advanceTimersByTimeAsync(1);
      await expect(result).resolves.toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("warns about the concurrency limit on retry", async () => {
      vi.useFakeTimers();
      fetchMock
        .mockResolvedValueOnce(jsonResponse(429, CONCURRENCY_BODY, { "Retry-After": "1" }))
        .mockResolvedValueOnce(jsonResponse(200, { ok: true }));

      const result = makeClient().request("/v1/test");
      await vi.advanceTimersByTimeAsync(1000);
      await expect(result).resolves.toEqual({ ok: true });
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining("429 Concurrency limit — retrying in 1s (attempt 1/5)")
      );
    });

    it("throws RateLimitError once retries run out", async () => {
      vi.useFakeTimers();
      fetchMock.mockImplementation(() =>
        Promise.resolve(jsonResponse(429, CONCURRENCY_BODY, { "Retry-After": "1" }))
      );

      const result = makeClient(2)
        .request("/v1/test")
        .catch((e: unknown) => e);
      await vi.advanceTimersByTimeAsync(2000);
      expect(await result).toBeInstanceOf(RateLimitError);
      expect(fetchMock).toHaveBeenCalledTimes(3);
    });
  });

  describe("response headers", () => {
    it("returns the concurrency headers and no rate-limit object", async () => {
      fetchMock.mockResolvedValueOnce(
        jsonResponse(
          200,
          { ok: true },
          { "X-Concurrency-Limit": "5", "X-Concurrency-Remaining": "4" }
        )
      );

      const result = await makeClient().requestWithHeaders<{ ok: boolean }>("/v1/test");

      expect(result.data).toEqual({ ok: true });
      expect(result.headers?.get("X-Concurrency-Remaining")).toBe("4");
      expect(result).not.toHaveProperty("rateLimit");
    });
  });

  describe("client errors are final", () => {
    it.each([
      [401, AuthenticationError],
      [404, NotFoundError],
      [422, ValidationError],
    ])("does not retry a %i", async (status, expected) => {
      fetchMock.mockImplementation(() => Promise.resolve(jsonResponse(status, { detail: "nope" })));

      await expect(makeClient().request("/v1/test")).rejects.toBeInstanceOf(expected);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });
});
