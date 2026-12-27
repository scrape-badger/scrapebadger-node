# Google API

The ScrapeBadger Google API provides structured JSON access to **16 Google product APIs** across 29 endpoints: Search, Maps, News, Hotels, Trends, Jobs, Shopping, Patents, Scholar, Autocomplete, Images, Videos, Finance, AI Mode, Lens, and immersive Products. All methods are available under `client.google`.

The service handles SearchGuard, proxy rotation, cookie warmup, and IP rotation on 429s automatically — you just call the endpoint.

## Usage Examples

### Web Search (SERP)

```typescript
import { ScrapeBadger } from "scrapebadger";

const client = new ScrapeBadger({ apiKey: "your-api-key" });

// Basic search
const serp = await client.google.search.search({ q: "python 3.13" });
for (const result of serp.organic_results as any[]) {
  console.log(result.title, result.link);
}

// Search with advanced parameters (21 supported)
const advanced = await client.google.search.search({
  q: "best laptops 2026",
  gl: "gb",
  hl: "en",
  num: 20,
  start: 10,
  domain: "google.co.uk",  // any of 185 Google domains
  device: "mobile",
  tbs: "qdr:w",  // past week
  safe: "off",
});
// Structured sections:
//   organic_results (with date, sitelinks, rich_snippet, read_more_link, and
//   link_token + retry_after_seconds when link is a Google redirect),
//   knowledge_graph, ai_overview (text_blocks with reference_indexes, references with
//   domain, and link_token + retry_after_seconds when link is a Google redirect),
//   related_questions (question, rank, type), shopping_results, perspectives,
//   discussions_and_forums, short_videos, things_to_know, related_searches,
//   local_results, inline_videos, pagination
console.log(
  `About ${advanced.search_information.total_results.toLocaleString()} results ` +
  `in ${advanced.search_information.time_taken}s`
);
```

#### People Also Ask answers

Google loads a People Also Ask answer only when the question is clicked, so a
plain search returns the questions without answers. `expand_related_questions`
opens them during the same search (`true` = every question the page shows,
usually four; a number `N` = the first N):

```typescript
const paa = await client.google.search.search({
  q: "are noise cancelling headphones worth it",
  expand_related_questions: 2,
});
for (const q of paa.related_questions as any[]) {
  if (q.text_blocks === null) continue; // not opened, or the answer did not come back
  console.log(q.question);
  for (const block of q.text_blocks) console.log("  ", block.snippet);
  for (const ref of q.references) console.log("   source:", ref.title, ref.link);
}
```

Each answered question bills as one more Search request (credits = 20 x (1 +
answered) at today's price); a question that does not come back is not billed.
It adds about a second per question and upgrades `mode: "fast"` to full. Light
Search does not accept it.

#### Resolving result links

Google can return a result's `link` as a redirect
(`https://www.google.com/goto?url=...`) instead of the result's own URL. It
also limits how fast the links of one result page can be followed. In
`search()` responses, each `organic_results` item has two fields for this
(`light()` results always have the result's own URL in `link`, so they need no
resolving):

| Field | Type | Description |
|---|---|---|
| `link_token` | `string \| null` | Token that resolves this result's link. `null` when `link` is already the result's own URL. |
| `retry_after_seconds` | `number \| null` | Seconds until the token can be resolved. `0` means right away. `null` when `link` is already the result's own URL. |

`resolveAll()` takes the `organic_results` list, polls until every link is
known and returns the rows in the same order:

```typescript
import { ScrapeBadger } from "scrapebadger";

const client = new ScrapeBadger({ apiKey: "your-api-key" });

const serp = await client.google.search.search({ q: "python 3.13" });
const results = await client.google.search.resolveAll(
  serp.organic_results as Record<string, unknown>[]
);
for (const r of results) {
  if (r.error) console.log("failed:", r.title, r.error);
  else if (r.link_token) console.log("not ready yet:", r.title);
  else console.log(r.title, r.link);
}
```

Each returned row is one of:

| Row | Fields | What to do |
|---|---|---|
| Resolved | `link` is the result's own URL. No `link_token`, `retry_after_seconds` or `error`. | Use `link`. |
| Not ready | `link_token` and `retry_after_seconds` (1 or more). `link` is as sent. | Wait that many seconds, then send the row again. The `link_token` can differ from the one sent, so always keep the latest. |
| Failed | `link_token` as sent, and `error`. | Do not send it again. |

How `resolveAll(results, { maxWaitMs })` works:

- Rows without a `link_token` are returned as they are and never sent.
- It sends at most 25 rows per request. Between rounds it waits the
  `retry_after_seconds` the API returned, at least one second.
- It stops when no row is waiting, or when `maxWaitMs` (default `240000`) has
  passed. It does not throw for rows that are still not ready. They are
  returned with their latest `link_token` and `retry_after_seconds`, and you
  can pass them to `resolveAll()` again.
- It returns a new array. The input array and its objects are not changed.

Polling this way, all ten links of a result page are usually known 45 to 70
seconds after the search. Once the result page is about 160 seconds old, every
remaining link resolves in one call.

To run the loop yourself, call `resolve()`. It makes one
`POST /v1/google/resolve` request with 1 to 25 results, each with a
`link_token`. Every other field of an item is returned unchanged on its row, so
`organic_results` items can be sent as they are:

```typescript
const pending = (serp.organic_results as any[]).filter((r) => r.link_token);
const { results: rows, retry_after_seconds } = await client.google.search.resolve({
  results: pending.slice(0, 25),
});
// rows: one row per result sent, in the order sent.
// retry_after_seconds: the smallest wait among the rows that are not ready,
// or null when no row is waiting.
```

- A token sent before its wait is over is not an error. Its row comes back not
  ready with the wait that is left.
- An invalid body (no results, more than 25, or an item without a
  `link_token`) throws `ValidationError` (422).
- When links cannot be resolved right now, the API answers 503 with
  `Retry-After`. The SDK retries it like any other 503 and then throws
  `ServerError`. Try again later.
- Resolving costs 0 credits.

### Light Search

`light()` calls `GET /v1/google/light/search`: web results only, each with its
own URL in `link`. It costs 10 credits per successful request (full Search
costs 20) and typically answers in about a second. It takes the same params as
`search()`, without `mode` and `expand_related_questions`, and returns a typed
`GoogleLightResponse`.

```typescript
import { ScrapeBadger, type GoogleLightResponse } from "scrapebadger";

const client = new ScrapeBadger({ apiKey: "your-api-key" });

const serp: GoogleLightResponse = await client.google.search.light({
  q: "python 3.13",
  num: 20,
});
for (const r of serp.organic_results) {
  console.log(r.position, r.title, r.link);
}
```

The response is small. Fields without a value are left out (there are no
`null`s):

```json
{
  "search_parameters": {
    "gl_requested": "us",
    "domain_requested": "google.com",
    "google_parameters": {"q": "python 3.13", "gl": "us", "hl": "en", "num": "10"}
  },
  "search_metadata": {
    "requested_device": "desktop",
    "custom_user_agent": false,
    "serp_quality": "ok",
    "organic_results_source": "lightweight"
  },
  "search_information": {
    "query_displayed": "python 3.13",
    "url": "https://www.google.com/search?q=python+3.13&gl=us&hl=en&num=10"
  },
  "organic_results": [
    {
      "position": 1,
      "title": "What's New In Python 3.13",
      "link": "https://docs.python.org/3/whatsnew/3.13.html",
      "displayed_link": "https://docs.python.org › whatsnew",
      "snippet": "This article explains the new features in Python 3.13, compared to 3.12.",
      "rank": 1,
      "page_rank": 1
    }
  ],
  "pagination": {"current": "1"}
}
```

| Field | Notes |
|---|---|
| `search_parameters` | `gl_requested` (when the request has `gl`), `domain_requested` and `google_parameters` (always `q`, `gl`, `hl`, `num`; `start`, `safe`, `tbs`, `lr`, `cr`, `nfpr`, `filter`, `uule` and the `as_*` params when given). `location_requested`, `location_resolved`, `uule_requested`, `lat`, `lon` and `radius` only when the request has them. |
| `search_metadata` | `requested_device` (the `device` you sent, default `"desktop"`), `custom_user_agent` (whether `user_agent` was sent), `serp_quality` (`"ok"`), `organic_results_source` (`"lightweight"`). |
| `search_information` | `query_displayed`, and `url`: the Google search URL for the query. |
| `organic_results` | `position`, `title`, `link`, `displayed_link`, `snippet`, `rank`, `page_rank`. `rank` and `page_rank` equal `position`. `displayed_link` and `snippet` can be missing on a result. `[]` when Google has no results for the query. |
| `pagination` | `current`: the page number, as a string. |

- `num` can be 1 to 100. `site:` and `inurl:` work in `q`. `location`, `uule`,
  `lat`/`lon`/`radius`, `gl`, `hl`, `start`, `safe`, `tbs`, `lr`, `cr`, `nfpr`,
  `filter` and the `as_*` params all apply.
- `device` and `user_agent` are accepted and echoed in `search_metadata`, but
  they do not change Light results.
- `output: "html"` returns Google's results page HTML as a string.
- Ads, Knowledge Graph, AI Overview, People Also Ask, local pack, news, videos
  and related searches are not on Light. Use `search()` for them. `tbm`, a
  `udm` other than `"14"`/`"web"`, `ludocid`, `lsig`, `kgmid`, `ibp` and `uds`
  throw `ValidationError` (422) on Light.
- When results could not be fetched this time, the API answers 503 with
  `Retry-After: 1`. It is not billed. The SDK retries it, then throws
  `ServerError`.

### Maps (Search, Place, Reviews, Photos, Posts)

```typescript
// Search for places
const places = await client.google.maps.search({
  q: "coffee shops in san francisco",
  ll: "@37.7749,-122.4194,14z",
});
for (const place of places.results as any[]) {
  console.log(`${place.title} — ${place.rating}★ (${place.reviews_count} reviews)`);
}

// Place details (either place_id or data_id)
const detail = await client.google.maps.place({ data_id: "0x808580a2:0x123abc" });

// Reviews (sorted + paginated)
const reviews = await client.google.maps.reviews({
  data_id: "0x808580a2:0x123abc",
  sort_by: "newestFirst",
  results: 20,
});

// Photos + business posts
const photos = await client.google.maps.photos({ data_id: "0x808580a2:0x123abc" });
const posts = await client.google.maps.posts({ data_id: "0x808580a2:0x123abc" });
```

### News (Search, Topics, Trending)

```typescript
// Article search
const articles = await client.google.news.search({
  q: "openai gpt-5",
  max_results: 20,
});
for (const a of articles.articles as any[]) {
  console.log(`[${a.source.name}] ${a.title} (${a.published_at})`);
}

// News by predefined topic
const tech = await client.google.news.topics({ topic: "TECHNOLOGY" });

// Trending stories (real-time)
const trending = await client.google.news.trending({ gl: "US" });
```

### Hotels

```typescript
const hotels = await client.google.hotels.search({
  q: "Paris",
  check_in: "2026-05-01",
  check_out: "2026-05-05",
  adults: 2,
  currency: "EUR",
});
for (const prop of hotels.properties as any[]) {
  const rate = prop.rate_per_night?.extracted;
  console.log(`${prop.name} — ${rate} EUR`);
}

// Detailed property info using property_token from search
const propertyToken = (hotels.properties as any[])[0].property_token;
const detail = await client.google.hotels.details({
  property_token: propertyToken,
  check_in: "2026-05-01",
  check_out: "2026-05-05",
});
```

### Trends (Interest, Regions, Related, Trending)

```typescript
// Interest over time — up to 5 comma-separated terms
const interest = await client.google.trends.interest({
  q: "python,javascript,rust,go,java",
  geo: "US",
  date: "today 12-m",
});
for (const point of interest.timeline as any[]) {
  console.log(point.date, point.values);
}

// Interest by region
const regions = await client.google.trends.regions({ q: "python" });

// Related topics + queries
const related = await client.google.trends.related({ q: "python" });
console.log(
  "Rising queries:",
  (related.related_queries as any).rising.map((q: any) => q.query)
);

// Real-time trending
const trendingSearches = await client.google.trends.trending({ geo: "US" });
```

### Jobs

```typescript
const jobs = await client.google.jobs.search({
  q: "software engineer",
  location: "San Francisco, CA",
  job_type: "FULLTIME",
  date_posted: "week",
});
for (const job of jobs.jobs as any[]) {
  console.log(`${job.title} @ ${job.company_name} — ${job.location}`);
}
```

### Shopping (Search + Seller Offers + Product Detail)

```typescript
// Step 1: search
const products = await client.google.shopping.search({
  q: "laptop",
  min_price: 500,
  max_price: 2000,
  sort_by: "price_low",
});
for (const p of products.results as any[]) {
  console.log(
    `${p.title} — ${p.price.extracted} from ${p.source} ` +
    `(${p.rating}★, ${p.reviews})`
  );
}

// Step 2: full product detail with merchant offers. Pass the tile's
// gpcid plus the query that surfaced it.
const first = (products.results as any[])[0];
const detail = await client.google.products.detail({
  product_id: first.gpcid,
  q: "laptop",
  include_offers: true,
});

// Multi-seller prices by the tile's catalog_id.
const byCatalog = await client.google.shopping.offers({
  catalog_id: first.catalog_id,
  gl: "us",
});

// Resolve a product by barcode (GTIN-8/UPC-A/EAN-13/GTIN-14) and return
// its multi-seller Google Shopping offers. 422 for an invalid/checksum-
// failing barcode, 404 when the barcode can't be resolved.
const byBarcode = await client.google.shopping.offers({
  barcode: "0190198001751",
  gl: "us",
});
console.log(byBarcode.product_title, byBarcode.resolved_query);
for (const o of byBarcode.offers as any[]) {
  console.log(`${o.source} — ${o.price.extracted}`);
}
```

### Patents

```typescript
const results = await client.google.patents.search({
  q: "distributed lock manager",
  assignee: "Google",
  sort: "new",
});
for (const patent of results.results as any[]) {
  console.log(`${patent.patent_id}: ${patent.title}`);
}

// Full patent detail (abstract, claims, citations, classifications)
const detail = await client.google.patents.detail({ patent_id: "US10123456B2" });
console.log(detail.abstract);
console.log("Claims:", (detail.claims as any[]).length);
```

### Scholar, Autocomplete, Images, Videos

```typescript
// Scholarly articles
const papers = await client.google.scholar.search({
  q: "transformer attention mechanism",
  as_ylo: 2020,
  as_yhi: 2024,
  num: 20,
});

// Search suggestions
const suggestions = await client.google.autocomplete.get({ q: "pyth" });

// Image search with size + color + type filters
const images = await client.google.images.search({
  q: "golden retriever",
  imgsz: "l",          // large
  imgcolor: "color",
  imgtype: "photo",
});

// Video search
const videos = await client.google.videos.search({
  q: "python async tutorial",
  tbs: "qdr:w",
});
```

### Finance, AI Mode, Lens, Products

```typescript
// Stock / index / crypto quotes
const quote = await client.google.finance.quote({ q: "AAPL:NASDAQ" });
console.log(`${quote.symbol}: ${quote.price} (${quote.change}%)`);

// AI-generated answers (udm=50)
const answer = await client.google.aiMode.search({ q: "what is kubernetes?" });
for (const block of answer.text_blocks as any[]) {
  console.log(block.snippet);
}
for (const ref of answer.references as any[]) {
  console.log("Source:", ref.title, ref.link);
}

// Localise "near me" answers: one of location, uule, or lat + lon.
// With location and no gl, gl becomes the location's country ("kr").
const local = await client.google.aiMode.search({
  q: "best coffee near me",
  location: "Wonju-si,Gangwon-do,South Korea",
  hl: "ko",
});
console.log(local.location?.resolved, local.country);
const busan = await client.google.aiMode.search({ q: "맛집 추천", lat: 35.1763, lon: 129.0798, gl: "kr" });
console.log(busan.markdown);

// Visual image search by URL
const lens = await client.google.lens.search({
  url: "https://example.com/photo.jpg",
});

// Immersive product detail (by product_id)
const product = await client.google.products.detail({ product_id: "1234567890" });
```

### Ads Transparency Center

```typescript
// Free-text ad search is domain-based: resolve a brand name to IDs first.
const found = await client.google.ads.searchAdvertisers({ query: "rufwear", fuzzy: true });
for (const row of found.advertisers) {
  console.log(row.name, row.advertiser_id, row.similarity, row.matched_query);
}

const advertiserId = found.advertisers[0]?.advertiser_id ?? "";
const ads = await client.google.ads.search({ advertiser_id: advertiserId, format: "VIDEO" });
const creative = await client.google.ads.creative({
  advertiser_id: advertiserId,
  creative_id: ads.creatives[0]?.creative_id ?? "",
});

// Disclosed spend, ad-format mix and per-day spend for one region
const spend = await client.google.ads.advertiser({ advertiser_id: advertiserId, region: "US" });
```

`searchAdvertisers` returns up to `num: 3000` advertisers in one call (they do
not page) plus up to `num_domains: 100` domain rows, which page with
`next_page_token` → `cursor`. `fuzzy: true` also finds misspellings and
look-alikes and lists the `variants` it searched. The ads methods return typed
responses (`GoogleAdsSearchResponse`, `GoogleAdsAdvertisersResponse`, …).

## API Reference

### Google Sub-clients

| Sub-client | Description |
|---|---|
| `client.google.search` | Google web search (SERP) |
| `client.google.maps` | Maps: search, place, reviews, photos, posts |
| `client.google.news` | News: search, topics, trending |
| `client.google.hotels` | Hotels: search, details |
| `client.google.trends` | Trends: interest, regions, related, trending |
| `client.google.jobs` | Job listings search |
| `client.google.shopping` | Shopping: search, seller offers by barcode or catalog id |
| `client.google.patents` | Patents: search, detail |
| `client.google.scholar` | Academic paper search |
| `client.google.autocomplete` | Search suggestion lookup |
| `client.google.images` | Image search |
| `client.google.videos` | Video search |
| `client.google.finance` | Stock / index / crypto quotes |
| `client.google.aiMode` | Generative AI answers (udm=50) |
| `client.google.lens` | Visual image search by URL |
| `client.google.products` | Immersive product detail |
| `client.google.ads` | Ads Transparency Center: creatives, advertisers, spend |

### Methods

| Sub-client | Method | Description |
|---|---|---|
| `search` | `search(params)` | Web search with 21 parameters |
| `search` | `light(params)` | Light Search: web results only, each with its own URL (returns `GoogleLightResponse`) |
| `search` | `resolve(params)` | Resolve 1 to 25 result links in one call (returns `GoogleResolveResponse`) |
| `search` | `resolveAll(results, options?)` | Resolve every link in a result list, polling until done or `maxWaitMs` (returns the rows) |
| `maps` | `search(params)` | Place search by query |
| `maps` | `place(params)` | Place detail (place_id or data_id) |
| `maps` | `reviews(params)` | Paginated reviews |
| `maps` | `photos(params)` | Place photos |
| `maps` | `posts(params)` | Business posts |
| `news` | `search(params)` | News article search |
| `news` | `topics(params)` | News by topic |
| `news` | `trending(params?)` | Trending stories |
| `hotels` | `search(params)` | Hotel search |
| `hotels` | `details(params)` | Property details |
| `trends` | `interest(params)` | Interest over time |
| `trends` | `regions(params)` | Interest by region |
| `trends` | `related(params)` | Related topics + queries |
| `trends` | `trending(params?)` | Real-time trending |
| `jobs` | `search(params)` | Job listings |
| `shopping` | `search(params)` | Product search |
| `shopping` | `offers(params)` | Barcode or catalog id → multi-seller offers |
| `patents` | `search(params)` | Patent search |
| `patents` | `detail(params)` | Patent document |
| `scholar` | `search(params)` | Academic papers |
| `autocomplete` | `get(params)` | Search suggestions |
| `images` | `search(params)` | Image search |
| `videos` | `search(params)` | Video search |
| `finance` | `quote(params)` | Stock / index / crypto quote |
| `aiMode` | `search(params)` | AI-generated answer, optionally localised (`location`, `uule`, `lat`/`lon`) |
| `lens` | `search(params)` | Visual search by URL |
| `products` | `detail(params)` | Immersive product |
| `ads` | `search(params)` | Ad creatives by advertiser ID or domain |
| `ads` | `searchAdvertisers(params)` | Advertiser IDs by name or domain (`fuzzy` for typos) |
| `ads` | `advertiser(params)` | Disclosed spend and ad mix |
| `ads` | `creative(params)` | One creative with variations |

All methods are async and return `Promise<GoogleResponse>` (aliased as `Record<string, unknown>`), except where the table names a typed response (`search.light()` returns `GoogleLightResponse`). Cast to your own types as needed.

## Types

All parameter types are strictly typed via TypeScript interfaces. The full list is exported from the `scrapebadger` package:

```typescript
import type {
  GoogleSearchParams,
  GoogleLightResponse,
  GoogleLightSearchParameters,
  GoogleLightSearchMetadata,
  GoogleLightSearchInformation,
  GoogleLightOrganicResult,
  GoogleLightPagination,
  GoogleResolveParams,
  GoogleResolveItem,
  GoogleResolvedItem,
  GoogleResolveResponse,
  GoogleResolveAllOptions,
  MapsSearchParams,
  MapsPlaceParams,
  MapsReviewsParams,
  MapsPhotosParams,
  MapsPostsParams,
  NewsSearchParams,
  NewsTopicsParams,
  NewsTrendingParams,
  HotelsSearchParams,
  HotelsDetailsParams,
  TrendsInterestParams,
  TrendsRegionsParams,
  TrendsRelatedParams,
  TrendsTrendingParams,
  JobsSearchParams,
  ShoppingSearchParams,
  ShoppingOffersParams,
  PatentsSearchParams,
  PatentsDetailParams,
  ScholarSearchParams,
  AutocompleteParams,
  ImagesSearchParams,
  VideosSearchParams,
  FinanceQuoteParams,
  AiModeSearchParams,
  AiModeLocation,
  LensSearchParams,
  ProductsDetailParams,
  GoogleResponse,
} from "scrapebadger";
```

### ShoppingSearchParams

| Field | Type | Description |
|---|---|---|
| `q` | `string` | Product search query (required) |
| `gl` | `string` | Country code (default `"us"`) |
| `min_price` | `number` | Minimum price filter |
| `max_price` | `number` | Maximum price filter |
| `sort_by` | `"price_low" \| "price_high" \| "rating" \| "reviews"` | Sort order |

### GoogleSearchParams

| Field | Type | Description |
|---|---|---|
| `q` | `string` | Search query (required, supports Google operators) |
| `gl` | `string?` | Country code |
| `hl` | `string?` | Language code |
| `num` | `number?` | Results per page (1-100) |
| `start` | `number?` | Page offset (0, 10, 20, ...) |
| `domain` | `string?` | Google domain (e.g. `"google.co.uk"`) |
| `device` | `"desktop" \| "mobile"?` | Device type |
| `location` | `string?` | City-level geo-targeting |
| `lr` | `string?` | Language restrict (e.g. `"lang_en"`) |
| `tbs` | `string?` | Time/filter string (e.g. `"qdr:d"` past day) |
| `safe` | `"off" \| "medium" \| "high"?` | Safe search |
| `uule` | `string?` | UULE encoded location |
| `filter` | `number?` | Set to 0 to show omitted results |
| `nfpr` | `number?` | Set to 1 to disable auto-correction |
| `cr` | `string?` | Country restrict |
| `ludocid` | `string?` | Google Place CID |
| `lsig` | `string?` | Knowledge Graph map ID |
| `kgmid` | `string?` | Knowledge Graph entity ID |
| `si` | `string?` | Cached search params token |
| `ibp` | `string?` | Layout control |
| `uds` | `string?` | Google filter string |

## Credit Costs

| Endpoint | Credits |
|---|---|
| `light` (`/v1/google/light/search`) | **10** |
| `search`, `images`, `videos`, `shorts`, `local`, `ai-mode/search`, `ai-overview`, `lens/search`, `autocomplete`, `maps/*`, `news/*`, `trends/*`, `jobs/search`, `scholar/*`, `patents/*`, `finance/quote`, `hotels/*`, `flights/*`, `shopping/search`, `products/detail` | **20** |
| `shopping/offers` | **25** |
| `ads/advertisers`, `ads/advertiser`, `ads/creative` | **15** |
| `ads/search` | **25** |
| `ads/advertisers` with `fuzzy=true` (billed as 3 lookups) | **45** |
| `resolve` (`POST /v1/google/resolve`) | **0** |
| Failed requests | **0** |

Prices change; `GET /api/public/pricing` (or the [pricing page](https://scrapebadger.com/pricing)) always has the live per-endpoint cost.

## Anti-Bot Handling

Google deployed **SearchGuard** in January 2025 — a JavaScript challenge that blocks raw HTTP. The ScrapeBadger Google scraper handles it automatically:

1. First request attempts `curl_cffi` with cached cookies (~0.2s fast path)
2. On SearchGuard detection, a `patchright` browser warmup solves the challenge
3. Subsequent requests reuse the warm cookies for speed
4. On 429 or CAPTCHA, the cached residential proxy session is invalidated to rotate the exit IP (up to 3 rotations per request)

See the [full API documentation](https://docs.scrapebadger.com) for complete details on every endpoint and parameter.

---

[Back to main README](../README.md)
