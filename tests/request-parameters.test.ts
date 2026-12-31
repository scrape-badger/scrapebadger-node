/**
 * The options of a method must reach the request it sends.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrapeBadger } from "../src/client.js";

afterEach(() => vi.unstubAllGlobals());

const LEGS = [
  { departure_id: "JFK", arrival_id: "LHR", date: "2027-06-15" },
  { departure_id: "LHR", arrival_id: "CDG", date: "2027-06-18" },
];
const FLIGHT = { departure_id: "JFK", arrival_id: "LHR", outbound_date: "2027-06-15" };

type Call = (client: ScrapeBadger) => Promise<unknown>;

/** Run a call and return the request it sent, query values and JSON body together. */
async function sentBy(call: Call): Promise<{ request: string; values: Record<string, unknown> }> {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    headers: { get: () => "application/json" },
    json: () => Promise.resolve({}),
    text: () => Promise.resolve("{}"),
  });
  vi.stubGlobal("fetch", fetchMock);
  await call(new ScrapeBadger({ apiKey: "test-key", maxRetries: 0 }));
  const [target, init] = fetchMock.mock.calls[0] as [string, RequestInit];
  const url = new URL(target);
  const body = init.body ? (JSON.parse(init.body as string) as Record<string, unknown>) : {};
  return {
    request: `${init.method ?? "GET"} ${url.pathname}`,
    values: { ...Object.fromEntries(url.searchParams), ...body },
  };
}

const CASES: [name: string, call: Call, request: string, sent: Record<string, unknown>][] = [
  [
    "google.search.search require_resolved_links",
    (c) => c.google.search.search({ q: "a", require_resolved_links: true }),
    "GET /v1/google/search",
    { q: "a", require_resolved_links: "true" },
  ],
  [
    "google.search.search pages",
    (c) => c.google.search.search({ q: "a", output: "html", pages: 2 }),
    "GET /v1/google/search",
    { output: "html", pages: "2" },
  ],
  [
    "google.hotels.search",
    (c) =>
      c.google.hotels.search({
        q: "Rome",
        check_in: "2027-06-15",
        check_out: "2027-06-17",
        hl: "it",
        children: 2,
        sort_by: "price_low",
        min_price: 50,
        max_price: 200,
        hotel_class: "4,5",
      }),
    "GET /v1/google/hotels/search",
    {
      hl: "it",
      children: "2",
      sort_by: "price_low",
      min_price: "50",
      max_price: "200",
      hotel_class: "4,5",
    },
  ],
  [
    "google.maps.reviews",
    (c) => c.google.maps.reviews({ data_id: "0x1:0x2", gl: "de", offset: 20 }),
    "GET /v1/google/maps/reviews",
    { gl: "de", offset: "20" },
  ],
  [
    "google.flights.search legs",
    (c) => c.google.flights.search({ ...FLIGHT, trip_type: "multi_city", legs: LEGS }),
    "GET /v1/google/flights/search",
    { trip_type: "multi_city", legs: JSON.stringify(LEGS) },
  ],
  [
    "google.flights.search departure_token",
    (c) => c.google.flights.search({ ...FLIGHT, departure_token: "tok" }),
    "GET /v1/google/flights/search",
    { departure_id: "JFK", departure_token: "tok" },
  ],
  [
    "google.flights.bookingOptions",
    (c) => c.google.flights.bookingOptions({ selection_token: "tok", currency: "EUR" }),
    "GET /v1/google/flights/booking_options",
    { selection_token: "tok", currency: "EUR" },
  ],
  [
    "google.products.detail page_token",
    (c) => c.google.products.detail({ page_token: "tok" }),
    "GET /v1/google/products/detail",
    { page_token: "tok" },
  ],
  [
    "reddit.posts.trending",
    (c) => c.reddit.posts.trending({ sort: "top", time: "week", limit: 5 }),
    "GET /v1/reddit/posts/trending",
    { sort: "top", t: "week", limit: "5" },
  ],
  [
    "reddit.posts.trending of one subreddit",
    (c) => c.reddit.posts.trending({ subreddit: "python", time: "day" }),
    "GET /v1/reddit/subreddits/python/posts",
    { t: "day" },
  ],
  [
    "reddit.search.domainPosts",
    (c) => c.reddit.search.domainPosts({ domain: "github.com", sort: "new" }),
    "GET /v1/reddit/domains/github.com/posts",
    { sort: "new" },
  ],
  [
    "reddit.subreddits.posts",
    (c) => c.reddit.subreddits.posts("python", { sort: "top", time: "year" }),
    "GET /v1/reddit/subreddits/python/posts",
    { sort: "top", t: "year" },
  ],
  [
    "reddit.users.posts",
    (c) => c.reddit.users.posts("spez", { sort: "top", time: "all" }),
    "GET /v1/reddit/users/spez/posts",
    { sort: "top", t: "all" },
  ],
  [
    "reddit.users.comments",
    (c) => c.reddit.users.comments("spez", { sort: "top", time: "month" }),
    "GET /v1/reddit/users/spez/comments",
    { sort: "top", t: "month" },
  ],
  [
    "instagram.search.users",
    (c) => c.instagram.search.users("cats", { amount: 50 }),
    "GET /v1/instagram/search/users",
    { query: "cats", amount: "50" },
  ],
  [
    "instagram.search.top",
    (c) => c.instagram.search.top("cats", { cursor: "next" }),
    "GET /v1/instagram/search/top",
    { query: "cats", cursor: "next" },
  ],
  [
    "instagram.search.reels",
    (c) => c.instagram.search.reels("cats", { cursor: "next" }),
    "GET /v1/instagram/search/reels",
    { query: "cats", cursor: "next" },
  ],
  [
    "instagram.locations.search near a point",
    (c) => c.instagram.locations.search({ lat: 40.7, lng: -74 }),
    "GET /v1/instagram/locations/search",
    { lat: "40.7", lng: "-74" },
  ],
  [
    "instagram.locations.search by name",
    (c) => c.instagram.locations.search("paris"),
    "GET /v1/instagram/locations/search",
    { query: "paris" },
  ],
  [
    "instagram.audio.trending",
    (c) => c.instagram.audio.trending({ product: "music_in_feed" }),
    "GET /v1/instagram/audio/trending",
    { product: "music_in_feed" },
  ],
  [
    "instagram.users.highlight",
    (c) => c.instagram.users.highlight("1"),
    "GET /v1/instagram/highlights/1",
    {},
  ],
  [
    "instagram.users.story",
    (c) => c.instagram.users.story("1"),
    "GET /v1/instagram/stories/1",
    {},
  ],
  [
    "twitter.tweets.getById",
    (c) => c.twitter.tweets.getById("1", { cursor: "next" }),
    "GET /v1/twitter/tweets/tweet/1",
    { cursor: "next" },
  ],
  [
    "twitter.stream.createMonitor",
    (c) =>
      c.twitter.stream.createMonitor({
        name: "m",
        usernames: ["nasa"],
        pollIntervalSeconds: 60,
        filterTypes: ["original", "quote"],
      }),
    "POST /v1/twitter/stream/monitors",
    { filter_types: ["original", "quote"] },
  ],
  [
    "twitter.stream.updateMonitor",
    (c) => c.twitter.stream.updateMonitor("m1", { filterTypes: ["reply"] }),
    "PATCH /v1/twitter/stream/monitors/m1",
    { filter_types: ["reply"] },
  ],
  [
    "amazon.products.offers",
    (c) => c.amazon.products.offers("B0", { page: 2 }),
    "GET /v1/amazon/products/B0/offers",
    { page: "2" },
  ],
  [
    "amazon.products.reviews",
    (c) => c.amazon.products.reviews("B0", { mode: "public" }),
    "GET /v1/amazon/products/B0/reviews",
    { mode: "public" },
  ],
  [
    "amazon.reference.categories",
    (c) => c.amazon.reference.categories({ domain: "de" }),
    "GET /v1/amazon/categories",
    { domain: "de" },
  ],
  [
    "ebay.search.search",
    (c) =>
      c.ebay.search.search({
        query: "a",
        location: "domestic",
        language: "english",
        postal_code: "10001",
      }),
    "GET /v1/ebay/search",
    { location: "domestic", language: "english", postal_code: "10001" },
  ],
  [
    "ebay.search.completed",
    (c) => c.ebay.search.completed({ query: "a", location: "worldwide", language: "japanese" }),
    "GET /v1/ebay/completed",
    { location: "worldwide", language: "japanese" },
  ],
  [
    "ebay.items.get",
    (c) => c.ebay.items.get("1", { postal_code: "10001" }),
    "GET /v1/ebay/items/1",
    { postal_code: "10001" },
  ],
  [
    "naver.products.get",
    (c) => c.naver.products.get("123", { include_detail: true }),
    "GET /v1/naver/products/123",
    { include_detail: "true" },
  ],
  [
    "immobiliare.getAgencyListings",
    (c) => c.immobiliare.getAgencyListings(1, { contract: "rent" }),
    "GET /v1/immobiliare/agencies/1/listings",
    { contract: "rent" },
  ],
  [
    "depop.search",
    (c) => c.depop.search("a", { cursor: "next" }),
    "GET /v1/depop/search",
    { cursor: "next" },
  ],
  [
    "depop.getUserProducts",
    (c) => c.depop.getUserProducts("bob", { cursor: "next" }),
    "GET /v1/depop/users/bob/products",
    { cursor: "next" },
  ],
  [
    "chatgpt.ask.ask with an image file",
    (c) =>
      c.chatgpt.ask.ask({
        prompt: "What is this?",
        image_base64: "aGk=",
        country: "DE",
        web_search: "force",
      }),
    "POST /v1/chatgpt/ask",
    { prompt: "What is this?", image_base64: "aGk=", country: "DE", web_search: "force" },
  ],
  [
    "tiktok.videos.comments",
    (c) => c.tiktok.videos.comments("7", { username: "u" }),
    "GET /v1/tiktok/videos/7/comments",
    { username: "u" },
  ],
  [
    "tiktok.videos.commentReplies",
    (c) => c.tiktok.videos.commentReplies("9", { videoId: "7", username: "u" }),
    "GET /v1/tiktok/comments/9/replies",
    { video_id: "7", username: "u" },
  ],
  [
    "tiktok.videos.related",
    (c) => c.tiktok.videos.related("7", { username: "u" }),
    "GET /v1/tiktok/videos/7/related",
    { username: "u" },
  ],
  [
    "tiktok.videos.transcript",
    (c) => c.tiktok.videos.transcript("7", { username: "u" }),
    "GET /v1/tiktok/videos/7/transcript",
    { username: "u" },
  ],
  [
    "linkedin.geoSuggest",
    (c) => c.linkedin.geoSuggest("London", "geo", { country: "gb" }),
    "GET /v1/linkedin/geo/suggest",
    { query: "London", type: "geo", country: "gb" },
  ],
  [
    "youtube.channels.shorts",
    (c) => c.youtube.channels.shorts("@mkbhd", { include_published_at: true }),
    "GET /v1/youtube/channels/@mkbhd/shorts",
    { include_published_at: "true" },
  ],
  [
    "web.scrape",
    (c) =>
      c.web.scrape("https://example.com", {
        method: "POST",
        requestBody: "a=1",
        contentType: "application/x-www-form-urlencoded",
        proxyTier: "premium",
        evalJs: "document.title",
      }),
    "POST /v1/web/scrape",
    {
      method: "POST",
      request_body: "a=1",
      content_type: "application/x-www-form-urlencoded",
      proxy_tier: "premium",
      eval_js: "document.title",
    },
  ],
];

describe("request parameters", () => {
  it.each(CASES)("%s", async (_name, call, request, sent) => {
    const got = await sentBy(call);
    expect(got.request).toBe(request);
    expect(got.values).toMatchObject(sent);
  });

  it("keeps pages out of Light Search", async () => {
    const params = { q: "a", output: "html" as const, pages: 2 };
    const got = await sentBy((c) => c.google.search.light(params));
    expect(got.values).toEqual({ q: "a", output: "html" });
  });

  it("chatgpt.ask.ask takes one image", async () => {
    await expect(
      sentBy((c) =>
        c.chatgpt.ask.ask({ prompt: "a", image_url: "https://x/a.png", image_base64: "aGk=" })
      )
    ).rejects.toThrow("at most one");
  });
});
