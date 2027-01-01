import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ScrapeBadger } from "../src/client.js";
import { TimeoutError } from "../src/internal/exceptions.js";

const client = (timeout?: number, maxRetries = 0) =>
  new ScrapeBadger({ apiKey: "test-key", timeout, maxRetries });

function delayed(ms: number, status = 200) {
  return (_url: string, { signal }: RequestInit) =>
    new Promise<Response>((resolve, reject) => {
      const timer = setTimeout(() => {
        resolve(
          new Response(JSON.stringify(status === 200 ? { markdown: "done" } : { detail: "busy" }), {
            status,
            headers: {
              "Content-Type": "application/json",
              ...(status === 503 && { "Retry-After": "300" }),
            },
          })
        );
      }, ms);
      signal?.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      });
    });
}

describe("Google AI Mode search timeout", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("keeps a slow answer without sending another request", async () => {
    const fetch = vi.fn(delayed(56_000));
    vi.stubGlobal("fetch", fetch);
    const result = client(undefined, 1).google.aiMode.search({ q: "test" });
    await vi.advanceTimersByTimeAsync(56_000);
    expect(fetch).toHaveBeenCalledTimes(1);
    await expect(result).resolves.toEqual({ markdown: "done" });
  });

  it("receives Retry-After on a slow 503 before starting the retry timer", async () => {
    const fetch = vi.fn(delayed(1)).mockImplementationOnce(delayed(42_000, 503));
    vi.stubGlobal("fetch", fetch);
    const result = client(undefined, 1).google.aiMode.search({ q: "test" });
    await vi.advanceTimersByTimeAsync(42_000 + 300_000 - 1);
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2);
    expect(fetch).toHaveBeenCalledTimes(2);
    await expect(result).resolves.toEqual({ markdown: "done" });
  });

  it.each([
    [undefined, 120_000],
    [5_000, 5_000],
    [30_000, 30_000],
    [150_000, 150_000],
  ] as const)("bounds a stalled request with client timeout %s", async (timeout, expected) => {
    const fetch = vi.fn(delayed(180_000));
    vi.stubGlobal("fetch", fetch);
    const request = client(timeout).google.aiMode.search({ q: "test" });
    const error = request.catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(expected - 1);
    expect(fetch.mock.calls[0]?.[1].signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetch.mock.calls[0]?.[1].signal?.aborted).toBe(true);
    expect(await error).toBeInstanceOf(TimeoutError);
    expect(await error).toMatchObject({ timeout: expected });
  });

  it("keeps the normal 30 second timeout on Google Search on the same client", async () => {
    const fetch = vi.fn(delayed(42_000));
    vi.stubGlobal("fetch", fetch);
    const sb = client();
    const [aiMode, search] = [
      sb.google.aiMode.search({ q: "test" }),
      sb.google.search.search({ q: "test" }),
    ];
    const results = Promise.allSettled([aiMode, search]);
    await vi.advanceTimersByTimeAsync(42_000);
    expect(await results).toMatchObject([
      { status: "fulfilled", value: { markdown: "done" } },
      { status: "rejected", reason: { timeout: 30_000 } },
    ]);
  });
});
