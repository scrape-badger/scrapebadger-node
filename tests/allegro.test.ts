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

it("keeps the storefront across listings, detail, suggestions and both review paths", async () => {
  const request = vi.fn(
    async (_url: string) =>
      new Response('{"market":"cz"}', { headers: { "Content-Type": "application/json" } })
  );
  vi.stubGlobal("fetch", request);
  const api = new ScrapeBadger({ apiKey: "offline-key", maxRetries: 0 }).allegro;
  const market = "cz";
  const product = "3a7c61de-9af0-4d0d-b4b3-17c21650e362";
  await api.searchOffers({ market, query: "iphone" });
  await api.getSuggestions({ market, query: "iphone" });
  await api.browseCategory("telefony-165", { market, page: 2 });
  await api.getSellerOffers("Auto_Prima", { market });
  await api.getSellerSummary("Auto_Prima", { market });
  await api.getProductOffers(`bosch-${product}`, { market });
  await api.getOffer("18553287646", { market });
  await api.getProductReviews("18553287646", { market });
  await api.listProductReviews(product, {
    market,
    rating: 4,
    sort: "newest",
    feature_id: "123",
    sentiment: "positive",
  });
  await api.getRepresentativeOffer(product, { market });
  const urls = request.mock.calls.map(([url]) => new URL(url));
  expect(urls.map((url) => url.pathname)).toEqual(
    [
      "search",
      "suggestions",
      "categories/telefony-165",
      "sellers/Auto_Prima/offers",
      "sellers/Auto_Prima/summary",
      `products/bosch-${product}/offers`,
      "offers/18553287646",
      "offers/18553287646/reviews",
      `products/${product}/reviews`,
      `products/${product}/representative-offer`,
    ].map((path) => `/v1/allegro/${path}`)
  );
  for (const url of urls) expect(url.searchParams.get("market")).toBe(market);
  expect(urls[8]!.searchParams.get("feature_id")).toBe("123");
  expect(urls[8]!.searchParams.get("rating")).toBe("4");
});
