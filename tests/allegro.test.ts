import { afterEach, expect, it, vi } from "vitest";
import { ScrapeBadger } from "../src/client.js";

afterEach(() => vi.unstubAllGlobals());

it("preserves the seller ID and negative recommendation filter", async () => {
  const request = vi.fn(
    async (_url: string) =>
      new Response('{"ratings":[]}', {
        headers: { "Content-Type": "application/json" },
      })
  );
  vi.stubGlobal("fetch", request);
  const api = new ScrapeBadger({ apiKey: "offline-key", maxRetries: 0 });
  expect(await api.allegro.listSellerRatings("123", { recommend: false })).toEqual({ ratings: [] });
  const url = new URL(request.mock.calls[0]![0]);
  expect(url.pathname).toBe("/v1/allegro/sellers/123/ratings");
  expect(url.searchParams.get("recommend")).toBe("false");
});

it("requests localized shop tabs", async () => {
  const request = vi.fn(
    async (_url: string) =>
      new Response('{"tabs":[]}', { headers: { "Content-Type": "application/json" } })
  );
  vi.stubGlobal("fetch", request);
  const api = new ScrapeBadger({ apiKey: "offline-key", maxRetries: 0 });
  await api.allegro.getSellerShop("Auto_Prima", { market: "hu" });
  const url = new URL(request.mock.calls[0]![0]);
  expect(url.pathname).toBe("/v1/allegro/sellers/Auto_Prima/shop");
  expect(url.searchParams.get("market")).toBe("hu");
});
