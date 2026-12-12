import { afterEach, expect, it, vi } from "vitest";
import { ScrapeBadger } from "../src/client.js";

afterEach(() => vi.unstubAllGlobals());

function stubJson(payload: unknown, credits = "10") {
  const fetchMock = vi.fn().mockImplementation(
    async () =>
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "Content-Type": "application/json", "X-Credits-Used": credits },
      })
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function sentUrl(fetchMock: ReturnType<typeof vi.fn>, call = 0): URL {
  return new URL(fetchMock.mock.calls[call]![0] as string);
}

function client() {
  return new ScrapeBadger({ apiKey: "offline-key", maxRetries: 0 });
}

it("getBusiness uses the domain path", async () => {
  const payload = { business: { domain: "www.amazon.com", trust_score: 1.7 }, ai_summary: null };
  const fetchMock = stubJson(payload);

  const result = await client().trustpilot.getBusiness("www.amazon.com");

  expect(result).toEqual(payload);
  const url = sentUrl(fetchMock);
  expect(url.pathname).toBe("/v1/trustpilot/businesses/www.amazon.com");
  expect([...url.searchParams]).toEqual([]);
});

it("getBusinessReviews sends every filter", async () => {
  const payload = { business: { domain: "www.booking.com" }, reviews: [], page: 2 };
  const fetchMock = stubJson(payload);

  const result = await client().trustpilot.getBusinessReviews("www.booking.com", {
    page: 2,
    stars: "1,2",
    languages: "en",
    sort: "recency",
    date: "last30days",
    verified: true,
    replies: true,
    search: "refund",
    topics: "delivery_service",
  });

  expect(result).toEqual(payload);
  const url = sentUrl(fetchMock);
  expect(url.pathname).toBe("/v1/trustpilot/businesses/www.booking.com/reviews");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    page: "2",
    stars: "1,2",
    languages: "en",
    sort: "recency",
    date: "last30days",
    verified: "true",
    replies: "true",
    search: "refund",
    topics: "delivery_service",
  });
});

it("getReview uses the review id path", async () => {
  const payload = { review: { id: "5a5f110e6116dd0f107886be" } };
  const fetchMock = stubJson(payload);

  const result = await client().trustpilot.getReview("5a5f110e6116dd0f107886be");

  expect(result).toEqual(payload);
  expect(sentUrl(fetchMock).pathname).toBe("/v1/trustpilot/reviews/5a5f110e6116dd0f107886be");
});

it("searchBusinesses sends query and country", async () => {
  const payload = { businesses: [{ domain: "monzo.com" }], page: 1 };
  const fetchMock = stubJson(payload, "5");

  const result = await client().trustpilot.searchBusinesses({
    query: "monzo",
    country: "GB",
    page_size: 5,
  });

  expect(result).toEqual(payload);
  const url = sentUrl(fetchMock);
  expect(url.pathname).toBe("/v1/trustpilot/search");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    query: "monzo",
    country: "GB",
    page_size: "5",
  });
});

it("listCategories and getCategoryBusinesses use the category paths", async () => {
  const fetchMock = stubJson({ categories: [] }, "2");
  const sb = client();

  await sb.trustpilot.listCategories();
  await sb.trustpilot.getCategoryBusinesses("bank", {
    country: "GB",
    min_stars: "4",
    claimed: true,
  });

  expect(sentUrl(fetchMock, 0).pathname).toBe("/v1/trustpilot/categories");
  const url = sentUrl(fetchMock, 1);
  expect(url.pathname).toBe("/v1/trustpilot/categories/bank");
  expect(Object.fromEntries(url.searchParams)).toEqual({
    country: "GB",
    min_stars: "4",
    claimed: "true",
  });
});
