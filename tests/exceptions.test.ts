import { describe, it, expect, vi } from "vitest";
import {
  ScrapeBadgerError,
  AuthenticationError,
  RateLimitError,
  NotFoundError,
  ValidationError,
  ServerError,
  TimeoutError,
  InsufficientCreditsError,
  AccountRestrictedError,
  ConflictError,
} from "../src/internal/exceptions.js";

describe("Exceptions", () => {
  describe("ScrapeBadgerError", () => {
    it("creates error with message", () => {
      const error = new ScrapeBadgerError("Test error");
      expect(error.message).toBe("Test error");
      expect(error.name).toBe("ScrapeBadgerError");
    });

    it("is instance of Error", () => {
      const error = new ScrapeBadgerError("Test error");
      expect(error).toBeInstanceOf(Error);
    });
  });

  describe("AuthenticationError", () => {
    it("creates error with default message", () => {
      const error = new AuthenticationError();
      expect(error.message).toBe("Authentication failed. Check your API key.");
      expect(error.name).toBe("AuthenticationError");
    });

    it("creates error with custom message", () => {
      const error = new AuthenticationError("Invalid key");
      expect(error.message).toBe("Invalid key");
    });

    it("is instance of ScrapeBadgerError", () => {
      const error = new AuthenticationError();
      expect(error).toBeInstanceOf(ScrapeBadgerError);
    });
  });

  describe("RateLimitError", () => {
    it("creates error with default message", () => {
      const error = new RateLimitError();
      expect(error.message).toBe("Too many concurrent requests.");
      expect(error.name).toBe("RateLimitError");
      expect(error).toBeInstanceOf(ScrapeBadgerError);
      expect(error.maxConcurrency).toBeUndefined();
      expect(error.concurrentRequests).toBeUndefined();
      expect(error.retryAfter).toBe(1);
    });

    it("stores concurrency information", () => {
      const error = new RateLimitError("Too many concurrent requests", {
        maxConcurrency: 5,
        concurrentRequests: 5,
        retryAfter: 2,
      });
      expect(error.maxConcurrency).toBe(5);
      expect(error.concurrentRequests).toBe(5);
      expect(error.retryAfter).toBe(2);
      expect(error).not.toHaveProperty("limit");
      expect(error).not.toHaveProperty("remaining");
    });
  });

  describe("NotFoundError", () => {
    it("creates error with resource info", () => {
      const error = new NotFoundError("Tweet not found", "tweet", "123");
      expect(error.message).toBe("Tweet not found");
      expect(error.resourceType).toBe("tweet");
      expect(error.resourceId).toBe("123");
    });
  });

  describe("ValidationError", () => {
    it("stores validation errors", () => {
      const errors = { username: ["Required"] };
      const error = new ValidationError("Validation failed", errors);
      expect(error.errors).toEqual(errors);
    });
  });

  describe("ServerError", () => {
    it("stores status code", () => {
      const error = new ServerError("Server error", 503);
      expect(error.statusCode).toBe(503);
    });

    it("defaults to 500", () => {
      const error = new ServerError();
      expect(error.statusCode).toBe(500);
    });
  });

  describe("TimeoutError", () => {
    it("stores timeout duration", () => {
      const error = new TimeoutError("Timeout", 30000);
      expect(error.timeout).toBe(30000);
    });
  });

  describe("InsufficientCreditsError", () => {
    it("stores credits balance", () => {
      const error = new InsufficientCreditsError("No credits", 0);
      expect(error.creditsBalance).toBe(0);
    });
  });

  describe("AccountRestrictedError", () => {
    it("stores restriction reason", () => {
      const error = new AccountRestrictedError("Restricted", "TOS violation");
      expect(error.reason).toBe("TOS violation");
    });
  });

  describe("ConflictError", () => {
    it("should be instance of ScrapeBadgerError", () => {
      const err = new ConflictError("Monitor already exists");
      expect(err).toBeInstanceOf(ScrapeBadgerError);
      expect(err).toBeInstanceOf(ConflictError);
      expect(err.name).toBe("ConflictError");
    });

    it("should have the correct message", () => {
      const err = new ConflictError("Monitor already exists");
      expect(err.message).toBe("Monitor already exists");
    });

    it("should use default message when none provided", () => {
      const err = new ConflictError();
      expect(err.message).toBe("Resource conflict.");
    });

    it("should be instance of Error", () => {
      const err = new ConflictError("conflict");
      expect(err).toBeInstanceOf(Error);
    });

    it("should be thrown on HTTP 409", async () => {
      const { BaseClient } = await import("../src/internal/client.js");
      const { resolveConfig } = await import("../src/internal/config.js");

      const config = resolveConfig({ apiKey: "test-key" });
      const client = new BaseClient(config);

      // Mock fetch to return 409
      const mockFetch = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: "Monitor name already exists" }), {
          status: 409,
          headers: { "Content-Type": "application/json" },
        })
      );
      vi.stubGlobal("fetch", mockFetch);

      try {
        await client.request("/v1/twitter/stream/monitors", {
          method: "POST",
          body: { name: "Existing Monitor" },
        });
        expect.fail("Should have thrown ConflictError");
      } catch (err) {
        expect(err).toBeInstanceOf(ConflictError);
        expect((err as ConflictError).message).toBe("Monitor name already exists");
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe("PermissionDeniedError", () => {
    it("is thrown on 403 insufficient_scope with the scopes attached", async () => {
      const { BaseClient } = await import("../src/internal/client.js");
      const { resolveConfig } = await import("../src/internal/config.js");
      const { PermissionDeniedError, AuthenticationError } =
        await import("../src/internal/exceptions.js");

      const client = new BaseClient(resolveConfig({ apiKey: "test-key", maxRetries: 0 }));
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          new Response(
            JSON.stringify({
              detail: "This API key does not have permission to use the Twitter / X API.",
              error: "insufficient_scope",
              required_scope: "twitter",
              allowed_scopes: ["google", "amazon"],
            }),
            { status: 403, headers: { "Content-Type": "application/json" } }
          )
        )
      );

      try {
        await client.request("/v1/twitter/users/x/by_username");
        expect.fail("Should have thrown PermissionDeniedError");
      } catch (err) {
        expect(err).toBeInstanceOf(PermissionDeniedError);
        expect(err).toBeInstanceOf(AuthenticationError); // pre-0.52 handlers still match
        const e = err as InstanceType<typeof PermissionDeniedError>;
        expect(e.requiredScope).toBe("twitter");
        expect(e.allowedScopes).toEqual(["google", "amazon"]);
        expect(e.message).toContain("Twitter / X");
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe("IPNotAllowedError", () => {
    it("is thrown on 403 ip_not_allowed with the client IP", async () => {
      const { BaseClient } = await import("../src/internal/client.js");
      const { resolveConfig } = await import("../src/internal/config.js");
      const { IPNotAllowedError, PermissionDeniedError } =
        await import("../src/internal/exceptions.js");
      const client = new BaseClient(resolveConfig({ apiKey: "test-key", maxRetries: 0 }));
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(
          new Response(
            JSON.stringify({
              detail: "This request came from 203.0.113.9, which is not on its allowlist.",
              error: "ip_not_allowed",
              client_ip: "203.0.113.9",
            }),
            { status: 403, headers: { "Content-Type": "application/json" } }
          )
        )
      );
      try {
        await client.request("/v1/google/search");
        expect.fail("Should have thrown IPNotAllowedError");
      } catch (err) {
        expect(err).toBeInstanceOf(IPNotAllowedError);
        expect(err).toBeInstanceOf(PermissionDeniedError);
        expect((err as InstanceType<typeof IPNotAllowedError>).clientIp).toBe("203.0.113.9");
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });
});

describe("BlockedError", () => {
  async function raise(body: Record<string, unknown>): Promise<unknown> {
    const { BaseClient } = await import("../src/internal/client.js");
    const { resolveConfig } = await import("../src/internal/config.js");
    const client = new BaseClient(resolveConfig({ apiKey: "test-key", maxRetries: 0 }));
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify(body), {
          status: 422,
          headers: { "Content-Type": "application/json" },
        })
      )
    );
    try {
      await client.request("/v1/web/scrape", {
        method: "POST",
        body: { url: "https://example.com" },
      });
      return undefined;
    } catch (err) {
      return err;
    } finally {
      vi.unstubAllGlobals();
    }
  }

  it("is thrown on a blocking_page_detected 422 with kind, vendor and captcha", async () => {
    const { BlockedError, ValidationError } = await import("../src/internal/exceptions.js");
    const captcha = {
      system: "recaptcha_v2",
      confidence: 0.9,
      version: "v2_checkbox",
      gate: true,
      params: { sitekey: "6Lc" },
    };
    const err = await raise({
      error: "blocking_page_detected",
      detail: "blocked",
      block_kind: "captcha",
      vendor: "google",
      captcha,
      data: { status_code: 403 },
    });
    expect(err).toBeInstanceOf(BlockedError);
    expect(err).toBeInstanceOf(ValidationError); // pre-0.61 handlers still match
    const e = err as InstanceType<typeof BlockedError>;
    expect(e.blockKind).toBe("captcha");
    expect(e.vendor).toBe("google");
    expect(e.captcha).toEqual(captcha);
    expect(e.data).toEqual({ status_code: 403 });
  });

  it("leaves fields undefined on an older blocking body", async () => {
    const { BlockedError } = await import("../src/internal/exceptions.js");
    const err = await raise({ error: "blocking_page_detected", detail: "blocked" });
    expect(err).toBeInstanceOf(BlockedError);
    const e = err as InstanceType<typeof BlockedError>;
    expect(e.blockKind).toBeUndefined();
    expect(e.vendor).toBeUndefined();
    expect(e.captcha).toBeUndefined();
  });

  it("keeps other 422s as ValidationError", async () => {
    const { BlockedError, ValidationError } = await import("../src/internal/exceptions.js");
    const err = await raise({ detail: "bad url" });
    expect(err).toBeInstanceOf(ValidationError);
    expect(err).not.toBeInstanceOf(BlockedError);
  });
});

describe("DedicatedAPIRequiredError mapping", () => {
  async function raise(status: number, body: Record<string, unknown>) {
    const { BaseClient } = await import("../src/internal/client.js");
    const { resolveConfig } = await import("../src/internal/config.js");
    const client = new BaseClient(resolveConfig({ apiKey: "test-key" }));
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);
    try {
      await client.request("/v1/web/scrape", {
        method: "POST",
        body: { url: "https://x.com/someone" },
      });
      return { err: undefined, calls: fetchMock.mock.calls.length };
    } catch (err) {
      return { err, calls: fetchMock.mock.calls.length };
    } finally {
      vi.unstubAllGlobals();
    }
  }

  it("is thrown on a use_dedicated_api 406, with the API and its docs, and not retried", async () => {
    const { DedicatedAPIRequiredError, ScrapeBadgerError } = await import(
      "../src/internal/exceptions.js"
    );
    const docs = "https://docs.scrapebadger.com/api-reference/introduction";
    const { err, calls } = await raise(406, {
      error: "use_dedicated_api",
      detail: `Use the Twitter API instead: ${docs}. This request was not charged.`,
      dedicated_api: "twitter",
      docs_url: docs,
      url: "https://x.com/someone",
    });
    expect(calls).toBe(1);
    expect(err).toBeInstanceOf(DedicatedAPIRequiredError);
    expect(err).toBeInstanceOf(ScrapeBadgerError);
    const e = err as InstanceType<typeof DedicatedAPIRequiredError>;
    expect(e.statusCode).toBe(406);
    expect(e.dedicatedApi).toBe("twitter");
    expect(e.docsUrl).toBe(docs);
    expect(e.url).toBe("https://x.com/someone");
    expect(e.message).toContain("Twitter API");
  });

  it("leaves any other 406 a plain ScrapeBadgerError", async () => {
    const { DedicatedAPIRequiredError, ScrapeBadgerError } = await import(
      "../src/internal/exceptions.js"
    );
    const { err } = await raise(406, { detail: "Not Acceptable" });
    expect(err).toBeInstanceOf(ScrapeBadgerError);
    expect(err).not.toBeInstanceOf(DedicatedAPIRequiredError);
  });
});
