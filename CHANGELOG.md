# Changelog

## [0.106.0] - 2027-01-02

### Added
- Amazon `sellers.products`: `min_price` and `max_price`, to the cent. Pages go up to 170 now (20 before), which is as far as Amazon shows one storefront; read a larger one in price ranges. New type `AmazonSellerProductsParams`. (SCR-903)

## [0.105.1] - 2027-01-01

### Fixed
- Google AI Mode search now waits up to 120 seconds per attempt by default. This gives slower answers and `Retry-After` responses time to arrive before the SDK retries. Explicit timeouts and the default for other endpoints are unchanged. (SCR-824)

## [0.105.0] - 2027-01-01

### Added
- eBay item detail (`ebay.items.get`): `is_sold`, true when a closed listing carries eBay's "Sold" label rather than "Ended", and `best_offer_accepted`, true when it closed on an accepted Best Offer. Then `price` is the accepted amount and `original_price` the listed price; when `original_price` is `null`, eBay did not publish the amount and `price` is the listed price. (SB-001247)

## [0.104.0] - 2027-01-01

### Changed
- Instagram: `locations.search` takes `{ lat, lng }` only. Instagram no longer finds places by name.

### Removed
- Instagram: `search.places`. Its endpoint answers 410 now, because it takes only a name. Use `locations.search({ lat, lng })`.
- Instagram: `media.commentLikers`. The endpoint behind it is gone. `media.likers` still gives the users who liked a post.

## [0.103.0] - 2027-01-01

### Added
- Instagram: `users.story(storyPk)` reads one live story, `users.highlight(highlightPk)` one highlight with its stories.
- Instagram: `locations.search({ lat, lng })` gives the places near a point. `product` on `audio.trending` says where the audio is used.

### Fixed
- Instagram: `search.reels` was typed as a page with `items`, which the answer does not have. The reels are under `reels_serp_modules[].clips[].media`, and `cursor` gives the next page.

### Removed
- Twitter: `communities.getTimeline`. The endpoint behind it is gone. Use `communities.getTweets` for the posts of a community.

## [0.102.0] - 2026-12-30

### Added
- Google Lens: `image_only_fallback` on `google.lens.search`. Google does not answer some texts, whatever the image. With this on, such a search returns the matches for the image alone instead of an error. `query_applied` in the response says whether `query` was used.

## [0.101.0] - 2026-12-30

### Added
- Twitter: `user_protected` on every tweet says whether its author's posts are protected (private). It is `null` when X does not say.

## [0.100.0] - 2026-12-29

### Added
- Google Shopping: `include_ads` on `google.shopping.search`. When the results page has no sponsored products, they are read from Google's ad preview for the same search and country. `ads_status` says `present`, `absent` or `unavailable`.

## [0.99.0] - 2026-12-30

### Added
- `web.preset(host)`: the settings recommended for a site, their price, and which of them are fixed there. Free.
- `web.scrape` and `web.extract`: `preset` ("auto", "prefer" or "off"), `waitUntil`, `followRedirects` and `blockDetection`.
- `ScrapeResult`: `preset` (what the site's preset did to the request), `requested_url`, `initial_status_code` and `redirects`.

## [0.98.0] - 2026-12-29

### Added
- Google Search: `include_ads` on `google.search.search`. When the results page has no text ads, they are read from Google's ad preview for the same search, country and location. `search_metadata.ads_status` says `present`, `absent` or `unavailable`.

## [0.97.1] - 2026-12-29

### Fixed
- Twitter: `users.getFollowerIds` and `users.getFollowingIds` always returned an empty list, because the SDK looked for the ids under the wrong key. They return the ids now, as strings, and the cursor for the next page.

## [0.97.0] - 2026-12-29

### Added
- `google.aiMode.search()`: each reference is typed with `domain`, `link_token` and `retry_after_seconds`. A source whose `link` is still a Google redirect has a token; `google.search.resolveAll(references)` returns its own URL.
- `google.flights.bookingOptions({ selection_token })`: the sellers and prices for one flight offer.
- Google: `require_resolved_links` and `pages` (2 or 3 pages in one call, with `output: "html"`) on `search.search`; `departure_token` and `legs` (multi-city trips) on `flights.search`; `children`, `hl`, `sort_by`, `min_price`, `max_price` and `hotel_class` on `hotels.search`; `adults`, `currency`, `gl` and `hl` on `hotels.details`; `page_token` on `products.detail`, which then needs no `product_id`; `start` on `shopping.search`; `domain` on `shopping.offers`; `gl` and `offset` on `maps.reviews`; `gl` on `maps.photos`.
- `web.scrape` and `web.extract`: `method`, `requestBody`, `contentType`, `proxyTier` and `evalJs`.
- Amazon: `page` on `products.offers`, `mode` on `products.reviews`, `domain` on `reference.categories`. `products.reviews` also takes `max_pages`, `per_star` and `limit`, which the API accepts but ignores.
- eBay: `location` and `language` on `search.search` and `search.completed`; `postal_code` on `search.search` and `items.get`.
- Twitter: `cursor` on `tweets.getById`; `filterTypes` on `stream.createMonitor` and `stream.updateMonitor`; `page` and `pageSize` on `stream.listFilterRules`.
- TikTok: `username` on `videos.comments`, `videos.commentReplies`, `videos.related` and `videos.transcript`.
- `instagram.search.top`: `cursor`; `instagram.search.users`: `amount`.
- `youtube.channels.shorts`: `include_published_at`.
- `chatgpt.ask.ask`: `image_base64`.
- `naver.products.get`: `include_detail`.
- `depop.search` and `depop.getUserProducts`: `cursor`, and `next_cursor` in the response `meta`.
- `immobiliare.getAgencyListings`: `contract`.
- `linkedin.geoSuggest`: `country`.

### Fixed
- `reddit.posts.trending` and `reddit.search.domainPosts` called paths that do not exist. They now call `/v1/reddit/posts/trending` (or the subreddit's posts, when `subreddit` is given) and `/v1/reddit/domains/{domain}/posts`.
- The Reddit `time` option had no effect on `posts.trending`, `subreddits.posts`, `users.posts` and `users.comments`.
- `twitter.stream.listFilterRules`: `limit` and `offset` had no effect. They now select the page that holds the offset.

## [0.96.0] - 2026-12-28

### Added
- `client.linkedin.companyPeople(universalName)`: people who work at a company, 10 per page, with optional `title`, `location` and `page`. LinkedIn shows at most 1,000 people (100 pages) per search and keeps no fixed order: remove duplicates by `id`, and split a big company by title or location. (SCR-893)

## [0.95.0] - 2026-12-28

### Added
- `client.tiktok.videos.byUrl(url)`: full metadata for a video from its link; short share links (`https://vm.tiktok.com/...`) work too. (SCR-890)
- `client.tiktok.hashtags.newVideos(name)`: poll a hashtag for new videos. Each answer has a `next_cursor`; send it with the next poll to get only the videos you have not seen. (SCR-890)

### Changed
- TikTok no longer sends a video's title and author through oEmbed, so `oembed` returns them as `null` for videos. Use the video's detail for them.

## [0.94.0] - 2026-12-20

### Added
- `DedicatedAPIRequiredError` (a `ScrapeBadgerError`): the Web Scraping API answers `406` with `error: "use_dedicated_api"` for a page on a site whose own ScrapeBadger API reads the site's data (X, TikTok, Instagram). Its `dedicatedApi`, `docsUrl` and `url` say which API to call instead. The request was not charged, and the SDK does not retry it.

### Removed
- Removed the Amazon Rufus API (`client.rufus` and all its methods). The Amazon Rufus API has been deleted; `/v1/rufus/*` answers HTTP 410. (SCR-865)

## [0.93.0] - 2026-12-15

### Added
- `client.tiktok.hashtags.videos(...)` and `client.tiktok.music.videos(...)` accept `source` (`"auto"` default, or `"web"`). `source: "web"` serves the web feed, which carries `anchors` (e.g. the CapCut "Try this template" anchor) and `text_language` and a broader ranked page; the default app feed has cookie-free downloadable media but omits those fields. (SCR-833)


## [0.92.0] - 2026-12-14

### Removed
- Removed the Perplexity API (`client.perplexity` and all its methods). The Perplexity Scraper API has been retired. (SCR-808)

## [0.91.0] - 2026-12-13

### Added
- Added `client.allegro` with twelve methods for representative offers, search, suggestions, categories, competing offers, seller inventory, offer details, review samples, product reviews, seller ratings, feedback summaries and shop tabs. Pass `market` as `pl`, `cz`, `sk` or `hu` for Poland, Czechia, Slovakia or Hungary. The default is Poland. (SCR-800)

## [0.90.0] - 2026-12-12

### Removed
- **Removed `linkedin.getFullProfile()`: ScrapeBadger serves public LinkedIn data only (SB-001285).** `GET /v1/linkedin/profiles/{public_id}/full` needed a signed-in LinkedIn session that was never available, so the method could only fail (503), and the endpoint is now removed from the API (404). Use `linkedin.getProfile(publicId)` for the public profile. The `Profile` type is unchanged.

## [0.89.0] - 2026-12-12

### Added
- **`client.trustpilot`, a client for the new Trustpilot API (SCR-797).** It has six methods, each returning the raw response object:
  - `getBusiness(domain)`: a business profile with its TrustScore, star distribution, review count, Trustpilot's AI summary and topic summaries. 10 credits.
  - `getBusinessReviews(domain, { page, stars, languages, sort, date, verified, replies, search, topics })`: one page of reviews with Trustpilot's own filters. 10 credits, 0 for an empty page.
  - `getReview(reviewId)`: one review. 10 credits.
  - `searchBusinesses({ query, country, page, page_size })`: find businesses by name or domain. 5 credits.
  - `listCategories()`: Trustpilot's category tree. 2 credits.
  - `getCategoryBusinesses(categoryId, { country, page, sort, min_stars, claimed })`: a category's business ranking. 10 credits.

  `domain` is the business's Trustpilot name, such as `"www.amazon.com"`. A review page address without `https://` also works, such as `"www.trustpilot.com/review/www.amazon.com"`.
- `client.naver` also has generated methods for 44 more Naver endpoints (search verticals, Place photos, product reviews and Q&A, Shopping, Shopping Live and stores), each returning the raw response object. The typed sub-clients (`client.naver.search`, `.places`, `.shopping`, `.stores`, `.content`, `.reviews`, `.products`, `.live`) are unchanged.

## [0.88.0] - 2026-12-03

### Changed
- **`google.search.light()` returns each result's own URL and a smaller response.** This follows the Light Search API change (SCR-774). Every `organic_results` item's `link` is the result's own URL. Light no longer returns Google redirect links, so Light results have no `link_token` or `retry_after_seconds`, and there is nothing to pass to `resolve()` or `resolveAll()`. Fields without a value are left out of the response, so there are no `null`s. A typical answer takes about a second. The price is unchanged: 10 credits per successful request.
- **`light()` now returns the typed `GoogleLightResponse`** (`string` with `output: "html"`, `GoogleLightResponse | string` when `output` is not known), instead of the untyped `GoogleResponse`. Its params are unchanged. Code that read fields Light no longer returns, such as `related_searches`, now fails to compile; the API no longer returns those fields.
- The Light response has `search_parameters` (`gl_requested`, `domain_requested`, `google_parameters`, and the location fields when the request has them), `search_metadata` (`requested_device`, `custom_user_agent`, `serp_quality`, `organic_results_source`), `search_information` (`query_displayed`, `url`), `organic_results` (`position`, `title`, `link`, `displayed_link`, `snippet`, `rank`, `page_rank`) and `pagination` (`current`, a string). `displayed_link` and `snippet` can be missing on a result, and `gl_requested` is left out when the request has no `gl`.
- Removed from the Light response:
  - `related_searches`.
  - `search_information`: `total_results`, `time_taken`, `organic_results_state`.
  - On each organic result: `highlighted_keywords`, `source`, `favicon`, `sitelinks`, `inline_sitelinks`, `date`, `rich_snippet`, `read_more_link`, `link_token`, `retry_after_seconds`.
  - `pagination`: `next`, `total_results`, `total_pages`, `page_no`.
  - The diagnostic fields in `search_metadata`, such as `fetch_source`.

  `google.search.search()` still has all of these, and its results still carry `link_token`.
- `light()`'s JSDoc and the Google guide (new "Light Search" section) describe the new response, the 422 for `tbm`, a `udm` other than `"14"`/`"web"`, `ludocid`, `lsig`, `kgmid`, `ibp` and `uds`, and the 503 with `Retry-After: 1` (not billed) when results could not be fetched. `device` and `user_agent` are accepted but do not change Light results.

### Added
- Exported types `GoogleLightResponse`, `GoogleLightSearchParameters`, `GoogleLightSearchMetadata`, `GoogleLightSearchInformation`, `GoogleLightOrganicResult` and `GoogleLightPagination`.

## [0.87.0] - 2026-12-01

### Removed
- **Removed `google.shopping.product()` and `google.shopping.click()`: the endpoints were retired; use `google.shopping.offers()` / `google.products.detail()`.** `GET /v1/google/shopping/product` and `GET /v1/google/shopping/product/click` answer 404, so both methods could only fail. Their param types `ShoppingProductParams` and `ShoppingClickParams` are removed too. Seller offers for a product come from `google.shopping.offers({ barcode } | { catalog_id })`; full product detail with merchant offers comes from `google.products.detail({ product_id: gpcid, q, include_offers: true })`. Shopping search tiles carry no `click_link` field. (SCR-764)

## [0.86.0] - 2026-12-01

### Added
- **`baidu.search()` returns Baidu's own cards in `BaiduSearchResponse.cards`.** Baidu mixes its own cards (Baike, its AI answer, images, goods, notes, a map, latest news ...) with the organic results, and for a popular term they can fill the whole first page, which used to come back as an empty `results`. Each `BaiduCard` has `position`, `type`, `title`, `url`, `baidu_url` and `snippet`; every field can be `null`.
- **`BaiduCard.position` is Baidu's number for the place on the page.** Organic results and cards share that numbering (1-10 on page 1, 11-20 on page 2). `BaiduOrganicResult.position` is unchanged, the rank among the organic results, so the two are not the same sequence.
- **`BaiduCard.type`** is Baidu's template name as it is in the page, e.g. `bk_polysemy` (Baike), `new_baikan_index` (the AI answer), `image_grid_san` (images).
- `results` and every other field are unchanged. `cards` is always an array: empty on an answer that has none.

## [0.85.0] - 2026-11-30

### Added
- **`twitter.communities.searchTweetsAcrossCommunities(query, { tweetType, count, cursor })`**: search tweets posted in communities, across every community (`GET /v1/twitter/communities/search_tweets`, the Top and Latest tabs of X's community search page). Returns `PaginatedResponse<CommunityTweet>`. `tweetType` is `"Top"` (default) or `"Latest"`. (SCR-756)
- **`twitter.communities.searchTweetsAcrossCommunitiesAll(query, { tweetType, count, maxItems })`**: the same search with automatic pagination.
- **`CommunityTweet`**: a `Tweet` with `community_id` and `community_name`, the community the tweet was posted in. Pass the id to `communities.getDetail()` or `communities.getTweets()`. Both are `null` for the rare result X returns without a community.
- **`CommunitySearchTweetType`**: `"Top" | "Latest"`.
- `communities.search()` finds communities by name and `communities.searchTweets(communityId, query)` searches inside one community; both are unchanged.

## [0.84.0] - 2026-11-29

ScrapeBadger replaced rate-limit tiers and per-minute limits with one number per account: **max concurrency**, how many requests the account may run at the same time across all of its API keys. There is no per-minute limit any more. (SCR-736)

### Breaking
- **`RateLimitError` describes the concurrency limit.** The class name and export are unchanged, and every 429 still throws it. New fields: `maxConcurrency` and `concurrentRequests` (from the 429 body, `undefined` when the body has none; `maxConcurrency` is 1 for an agent trial key's `trial_concurrency` 429). **`retryAfter` changed meaning:** it used to be a unix timestamp taken from the body's `reset_at` (often `undefined`); it is now a number of seconds from the `Retry-After` header, 1 when the header is missing or unusable. Code that did `retryAfter - Date.now() / 1000` must use `retryAfter * 1000` as the delay in ms. Removed: `limit` and `remaining`. The constructor options changed the same way.
- **Pagination no longer throttles.** The `*All` iterators read `X-RateLimit-*` headers and slowed down near the limit; the API no longer sends those headers, so the throttling and its "Rate limit: ... throttling pagination" warning are gone. Pages are still fetched one at a time, with the same cursor and `maxItems` handling.
- **`account.getAccountInfo()`** (raw object) no longer has `tier` or `rate_limit_per_minute`. It has `max_concurrency` (the account's limit) and `concurrent_requests` (its requests running right now, not counting this one).

### Changed
- The API's 429 for the limit is `{"error": "concurrency_limit_exceeded", "detail": ..., "max_concurrency": N, "concurrent_requests": N}` with `Retry-After: 1`. Successful responses carry `X-Concurrency-Limit` and `X-Concurrency-Remaining` instead of `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` and `X-Api-Tier`.
- 429 retries (default `retry: "all"`) keep the exponential backoff and now wait at least `retryAfter` seconds; they used to wait until `reset_at`. The warning reads "429 Concurrency limit — retrying in Ns". Async submits without an `idempotencyKey` still never retry a 429.
- Internal: the client no longer parses `X-RateLimit-*` headers; the internal `RateLimit` type and `ResponseWithHeaders.rateLimit` are gone (neither was exported from the package).
- README: "Rate Limit Aware Pagination" is replaced by a "Concurrency" section (checking the limit, staying under it with a promise pool, the 429).

## [0.83.1] - 2026-11-26

### Changed
- **Wallapop filters docs.** `wallapop.listFilters()` and `wallapop.listFilterOptions()` need `categoryId` whenever `subcategoryIds` is set: Wallapop rejects subcategories on its filter endpoints without their category, and the API answers 422 for that. The 0.83.0 example `listFilterOptions("brand", { subcategoryIds: [9447] })` is corrected to `listFilterOptions("brand", { categoryId: 24200, subcategoryIds: [9447] })`. `search()` still accepts `subcategoryIds` alone. No code or signature changes.

## [0.83.0] - 2026-11-26

### Added
- **Wallapop subcategories.** `wallapop.search(query, { subcategoryIds })` narrows a search to Wallapop subcategories: the `subcategories` ids of `wallapop.listCategories()`, at any depth (e.g. `24200` Technology & electronics → `24201` Phones → `9447` Smartphones). Pass an array (`[9447, 10310]`) or a comma-separated string (`"9447,10310"`); a listing matching any of them is returned. Works with or without `categoryId`, and on its own is enough to search (no query needed). A `nextPage` cursor keeps the subcategories.
- `wallapop.listFilters()` and `wallapop.listFilterOptions()` take the same `subcategoryIds`, so filters and option lists match the subcategory (e.g. `listFilterOptions("brand", { categoryId: 24200, subcategoryIds: [9447] })` returns phone brands only; the filters need `categoryId`, see 0.83.1).
- New optional fields on the existing options objects, so existing calls are unchanged.

## [0.82.1] - 2026-11-25

### Changed
- **Google Maps docs (SCR-711).** `google.maps.place()` and `google.maps.photos()` now describe what the API returns. Place details carry opening hours (`open_state`, `hours`, `operating_hours`), `price_level` (Google's price per person), and `thumbnail`/`image`; `service_options` is null. Photos are one page, usually the first 8 that Google exposes, and `pagination.total_results` is the place's total photo count on Google. The old text promised photo categories, `category_id` and `page_size`, which the API never supported. No code or signature changes.

## [0.82.0] - 2026-11-23

### Added
- **Google Search: resolve result links.** Google can return a result's `link` as a redirect (`https://www.google.com/goto?url=...`) and limits how fast the links of one result page can be followed.
  - `google.search.search()` and `google.search.light()`: an `organic_results` item whose `link` is still a Google redirect now also has `link_token` (string) and `retry_after_seconds` (number, `0` = can be resolved right away). Both are `null` when `link` is already the result's own URL. The responses are untyped, so no signature changes.
  - `google.search.resolve({ results })`: one `POST /v1/google/resolve` call, 0 credits. It takes 1 to 25 results, each with a `link_token`; other fields are returned unchanged on their row. The response is `{ results, retry_after_seconds }`, with the rows in the order sent. A row is resolved (`link` is the result's own URL; no `link_token`, `retry_after_seconds` or `error`), not ready (`link_token` and `retry_after_seconds`; the token can differ from the one sent, so keep the latest) or failed (`link_token` and `error`; do not send it again). The top-level `retry_after_seconds` is the smallest wait among the rows that are not ready, or `null`.
  - `google.search.resolveAll(results, { maxWaitMs })`: polls `resolve` for a list of results, normally `organic_results`. It sends the rows that have a `link_token` and no `error`, at most 25 per request, and waits the returned `retry_after_seconds` between rounds (at least one second). It stops when no row is waiting or after `maxWaitMs` (default 240000). Rows that are still not ready are returned with their latest `link_token` and `retry_after_seconds`; it does not throw for them. Rows without a `link_token` are returned as they are. The input is not changed.
  - New types: `GoogleResolveItem`, `GoogleResolveParams`, `GoogleResolvedItem`, `GoogleResolveResponse`, `GoogleResolveAllOptions`.

## [0.81.0] - 2026-11-18

### Added
- `perplexity.askPerplexityAQuestion({ ..., html: true })` adds `answer_html`: the answer rendered as an HTML fragment, each `[n]` citation linked to its source.
- `perplexity.askPerplexityAQuestion({ ..., raw: true })` adds `raw`: Perplexity's own final answer object as it sent it.
- Both are sent only when true, so existing calls are unchanged. The POST form takes `"html": true` / `"raw": true` in the body.

## [0.80.0] - 2026-11-18

- **Async requests and webhooks.** Any API call can now run asynchronously. (SCR-652)
  - `requests.submit(path, { method, params, body, callbackUrl, wait, idempotencyKey })` sends the call with `Prefer: respond-async[, wait=N]`, plus `X-Callback-URL` and `Idempotency-Key` when given. It returns an `AsyncRequest`: `status: "running"` on a 202, or `"completed"` when the call finished within `wait`. A `callbackUrl` without a `wait` answers 202 at once (`wait=0`).
  - Resubmitting with the same `idempotencyKey` within 15 minutes runs and bills nothing: it answers the stored state with `replayed: true`. The same key on a different call throws `ConflictError` (409 `idempotency_key_reused`).
  - Without an `idempotencyKey`, a submit is retried only when the connection failed before anything was sent. A timeout, a network fault, a 429 or a 5xx is thrown, because the call may already be running: a second submit would run and bill it again. With a key, the usual retries are safe, since a retry answers the existing call. A replayed error is never retried. The submit's HTTP timeout is raised to cover `wait`.
  - `requests.wait(id, { timeoutMs })` polls until the call completes. It pauses as long as `Retry-After` says between polls.
    - A finished call's error status is thrown at once, as the mapped SDK error. It is not retried, because a stored result answers the same every time.
    - When the call is still running at the deadline (default ten minutes), it throws `WaitTimeoutError`, a `TimeoutError` that carries `requestId`.
  - `requests.callbackStatus(id)` returns the webhook delivery state (`GET /v1/requests/{id}/callback`).
  - `account.webhookSecret()`, `account.rotateWebhookSecret()` and `account.webhookDeliveries({ limit })` are typed. The generated `getTheWebhookSigningSecret` and `rotateTheWebhookSigningSecret` are unchanged.
  - A 403 `full_access_required` (a key limited to some APIs, on the webhook endpoints) now throws `PermissionDeniedError`. That is a subclass of `AuthenticationError`, which it threw before.
  - New root exports:
    - `verifyWebhookSignature(secret, rawBody, signature, { sentAt, toleranceS })`: constant-time HMAC-SHA256 over the raw body. With `sentAt`, it rejects a delivery more than `toleranceS` (default 300) seconds from now. It is the same function `scrapebadger/twitter` exports; the 3-argument form is unchanged.
    - `parseWebhookEvent(rawBody)`: parses a `request.completed` payload into a typed `WebhookEvent`.
- **Breaking: `AsyncRequest.status` is now `"running" | "completed"`.** The HTTP status moved to `statusCode`. `AsyncRequest` also gains `headers`, `body` and `replayed`. `running` still works, and `data` stays as a deprecated alias of `body`. `requests.get()` keeps its signature. It now returns a non-JSON completed body as text, where it used to return `{ detail }`.
- `RequestsClient` moved to `src/requests/` and is still exported from the package root. This lets the SDK codegen add spec operations to it.

## [0.79.0] - 2026-11-14

- **Grok API.** Adds the generated `grok` client for real Grok answers with web citations, X post references, multi-turn conversations, assistant modes, and brand-visibility analysis. Includes GET and POST ask/brand methods, conversation history, and models. (SCR-623)

## [0.78.0] - 2026-11-12

- **LinkedIn profile verticals and authenticated full profile.** `linkedin.getProfile()` now returns positional job titles plus public DOM/JSON-LD fields when exposed: detailed roles and education, badges, language proficiency, awards, volunteering, recommendations, instructor courses, recent posts and articles, similar profiles, websites and cover images. `linkedin.getFullProfile()` calls the separately labelled `/full` route using the server-owned authenticated projection, with paginated position groups, skills, certifications, honors, publications, projects, courses, organizations, patents, test scores and section counts. Responses add `access_scope` (`public` or `authenticated`) and `partial_sections`; existing fields are unchanged. (SCR-613)

## [0.77.1] - 2026-11-11

- **`idealista.getListingEngagementStats` is deprecated.** Idealista withdrew public per-ad stats on 2026-11-10 (the `allowsAdStats` flag flipped platform-wide; 0/50 live ES ads eligible; the route answers "stats not found" — the data is advertiser-login-only now). The method carries a JSDoc `@deprecated` tag and still calls the endpoint, which answers an error; it will be removed in a future release. No other changes.

## [0.77.0] - 2026-11-10

- **Google AI Mode: location targeting.** `google.aiMode.search()` params gain `location`, `uule`, `lat` and `lon` (all optional), and AI Mode answers "near me" and other local questions as if the user were in that place, down to the city or district, wherever the request exits from. `location` is a Google canonical location name (`"Wonju-si,Gangwon-do,South Korea"`), a Google criteria ID (`"1009889"`) or an unambiguous short name within `gl`; `uule` is a Google UULE in its `w+` or `j+` form; `lat` and `lon` go together. Use only one of the three. With `location` and no `gl`, the API uses the location's country as `gl` (the SDK only sends `gl` when you set it). `gl` is Google's market parameter; it does not choose the exit country. `AiModeResponse` gains an optional `location` (`AiModeLocation`: `requested`, `resolved`, `latitude`, `longitude`, `uule`) on located answers, and `country` is the effective `gl`. The API answers 422 (`ValidationError`) for more than one targeting method, `lat` without `lon`, an unknown or ambiguous location (the error lists candidate names), or a `uule` that is not `w+`/`j+`. A located request that cannot be answered right now fails with an unbilled 503; retry it. Requests without these params are unchanged. No existing signature changes. (SCR-610)

## [0.76.3] - 2026-11-09

- Deprecate `twitter.stream.listDeliveryLogs()` and `twitter.stream.listFilterRuleLogs()`. ScrapeBadger no longer stores delivered tweets: `GET /v1/twitter/stream/logs` and `GET /v1/twitter/stream/filter-rules/{id}/logs` answer 410 Gone (`delivery_logs_removed`). Both methods keep their signatures, are marked `@deprecated`, warn once per process and throw the API's 410 as `ScrapeBadgerError`. Keep your own log at your webhook receiver. Monitors, filter rules, webhooks and billing logs are unchanged. (SCR-396)

## [0.76.2] - 2026-11-09

- Deprecate `results.get()`. ScrapeBadger no longer caches or stores responses: `GET /v1/results/{id}` answers 410 Gone, responses carry no `X-Result-ID`, and identical calls are always fetched fresh and billed. The method is marked `@deprecated`, warns once per process, and throws the API's 410 as `ScrapeBadgerError`; re-run the call with `jq`/`fields`/`maxItems` instead. `AsyncRequest.resultId` is always `null`. Google `no_cache` is kept for compatibility but has no effect. Async polling (`requests.get`) and batches are unchanged. (SCR-396)

## [0.76.1] - 2026-11-08

- Add verified account-free Facebook Marketplace filters, public continuations and detail enrichment.

## 0.76.0 — 2026-11-07

- Expose Google Search `oq`, `sourceid` and `ie` request fields, including explicit empty values. Backend defaults are `oq=q`, `sourceid=chrome`, `ie=UTF-8`.

## 0.75.0 — 2026-11-07

- Add Google Search and Light location, coordinates, radius, color scheme, advanced query filters, and cache bypass controls.
- Support raw Google HTML without JSON decoding; preserve existing JSON calls.


## 0.74.0

- **Yelp Search API.** New `yelp` namespace: `yelp.searchBusinesses({ location, query, market, category, sort_by, price, features, page })` returns ranked Yelp businesses for a location, and `yelp.listMarkets()` lists the Yelp sites it searches (`us`, `ca`). The API requires `location`: what you would type into Yelp (city, neighbourhood, address or postcode). `query` (what to search for) and `category` (a Yelp category alias such as `pizza`) are both optional; with neither, the search browses the location. The API defaults `market` to `"us"`, `sort_by` to `"recommended"` (or `"rating"`, `"review_count"`) and `page` to 1 (1-11, ten businesses each); `price` takes comma-separated levels 1-4 and `features` comma-separated refinements (`delivery`, `takeout`, `reservations`, `outdoor_seating`, `good_for_kids`, `dogs_allowed`, `free_wifi`, `wheelchair_accessible`). Params are a plain record of snake_case query keys, sent as given with `undefined` values omitted, so a missing `location`, an unknown key such as `sortBy`, an unknown feature or a repeated price level is an unbilled 422 (`ValidationError`) from the API, not a compile error. Ads come back in `ads`, separate from ranked `results`. The response is the raw object and keeps `false`, `0`, empty and `null` values unchanged. A page costs 15 credits; an empty result and `listMarkets()` are free. Business detail and reviews are not part of this API. (SCR-569)
- **AutoScout24: listing detail.** `autoscout24.getListing({ url })` or `autoscout24.getListing({ listing_id, market })` returns one vehicle listing from search results with its full specifications, equipment, photos, price and seller. Pass exactly one of `url` (the full HTTPS listing URL) or `listing_id` (the listing UUID, no SEO slug); the API enforces this, not the SDK. `market` (`de`, `at`, `be`, `es`, `fr`, `it`, `lu`, `nl`) is inferred from the URL, otherwise `de`; an explicit `market` must match the URL host. The response is the raw object (`market`, `source_url`, `listing`, `latency_ms`), and native vehicle and equipment groups pass through unchanged, including `false`, `0` and empty values. A successful detail costs 10 credits. A removed or missing listing rejects with `NotFoundError` from an unbilled 404 and invalid input with `ValidationError` (422); a source failure (503) is retried like other 5xx before `ServerError`. (SCR-564)
- **GitHub: repository detail.** `github.getRepository(owner, repo)` returns public default-branch repository detail: identity and owner, fork parent/source and fork comparison, archived/template/mirror flags, license, topics and counts, the latest commit and its checks, the native README, root files, languages, latest release, contributors, dependents, funding, community files and `metadata_available`. Root file, contributor and dependent previews are not exhaustive (`contributors_truncated`, `dependents_truncated`). A call costs 10 credits. Each path segment is encoded with `encodeURIComponent`, `.` and `..` reject with a `TypeError` without a request, and no query options are accepted. The method shipped unannounced in 0.73.0, ahead of the API; this release documents it. (SCR-567)
- No existing signature changes.

## 0.73.0 — 2026-11-07

- Add live `endpoints()` discovery, reflecting admin availability and omitting hidden endpoints. Lifecycle errors retain HTTP 404/410/423 and are not retried.

## 0.72.0 — 2026-11-07

- **AutoScout24 Search API.** New `autoscout24` namespace: `searchVehicles`, `listSearchFilters` and `listMarkets`. Search vehicle listings across Germany, Austria, Belgium, Spain, France, Italy, Luxembourg and the Netherlands with make/model, price, mileage, registration year, power, fuel, body, transmission, seller, condition and postcode/radius filters. Responses preserve vehicle, seller and location data plus page totals and next-page metadata.
- **Brave Search API.** New `brave` namespace: `webSearch`, `imageSearch`, `newsSearch`, `videoSearch`, `autocomplete` and `listSupportedLocales`. Responses preserve the API's result fields and pagination.
- **GitHub Public Profile API.** New `github.getProfile(username, params)` for public profile sections, repositories, contributions and pagination cursors.
- Preserve the existing Copilot and Perplexity `strictCountry` adapters and typed parameters during future facade generation, including Perplexity `location`. Existing Vinted public types and methods are unchanged.
- Fix package exports for ESM, CommonJS and TypeScript NodeNext consumers, including the `scrapebadger/twitter` subpath. CommonJS bundles now use `.cjs`; declaration exports point to the files produced by the build.

## 0.71.0 — 2026-11-03

- **Perplexity: `location`.** `perplexity.askPerplexityAQuestion({ prompt, location: "tokyo" })` and `perplexity.measureABrandSVisibilityInAPerplexityAnswer({ ..., location: "tokyo" })` say where the asker is, so Perplexity answers a local-sounding question ("best dentist", "popular cafes") for that place instead of the residential exit's city. It takes a city slug (`tokyo`, `osaka`, `seoul`, `new-york`, `london`, ...; case-insensitive, spaces and underscores fold to hyphens, so `"New York"` works) or `"lat,lng"` in decimal degrees (`"35.6812,139.7671"`). It does not change the exit: `country` still picks the exit and language. Any other value fails with HTTP 400; the SDK sends it as given and leaves validation to the API. The response gains `location`, the canonical form that was sent (`"tokyo"`, `"35.6812,139.7671"`), or `null` when unset. On the POST forms put `location: "tokyo"` in the body. Sent only when set. `PerplexityParams` gains a typed `location?: string`. No existing signature changes. (SB-001181)

## 0.70.0 — 2026-11-03

- **Google Search: People Also Ask answers.** `google.search.search({ q, expand_related_questions: true })` opens every People Also Ask question the page shows (usually four); a number `N` opens the first N (0-99, validated by the API). Each answered question in `related_questions` then carries `text_blocks` and `references`, in the same shape as `ai_overview`; a question whose answer did not come back keeps them `null`. The answers are fetched on the session that served the SERP, so a question can't be expanded later. Each answered question bills as one more Search request (credits = 20 x (1 + answered) at today's price). It upgrades `mode: "fast"` to full; `/v1/google/light/search` does not accept it. `GoogleSearchParams` also gains the `mode` field the API already took; `light()` takes the params without `mode` and `expand_related_questions`.
- **Google Search response (server-side, already passed through as `Record<string, unknown>`; JSDoc and `docs/google.md` updated).** `related_questions[].type` (`"ai_overview"` or `null`). `ai_overview.text_blocks` now include `list` blocks with `list_items`; paragraph blocks and list items carry `reference_indexes` (0-based into `ai_overview.references`), and references can carry `logo`. `organic_results[]` gain `read_more_link`, `rich_snippet` and `date`. `shopping_results[]` gain `position`, `category`, `extracted_price`, `original_price`, `extracted_original_price`, `delivery`, `extensions`, `product_id`, `catalog_id`, `product_link` and `scrapebadger_product_detail_link`. New blocks: `perspectives`, `discussions_and_forums`, `short_videos`, `things_to_know`. `search_information.organic_results_state` can be `"Results for relaxed query"`, and an explicit Google no-results answer returns `"no_results"` with empty `organic_results`. A full-mode `site:` query returns Web-tab organic results without rich blocks.
- **`light()` now uses `/v1/google/light/search`: 10 credits instead of 20.** It used to call `/v1/google/search?mode=fast`, which returns the same Light content but bills at the full Search rate. The response is the same `{ search_information, organic_results, related_searches, pagination }`, and every Light parameter (`q`, `gl`, `hl`, `num`, `start`, `domain`, `device`, `location`, `lr`, `tbs`, `safe`, `uule`, `filter`, `nfpr`, `cr`, `ludocid`, `lsig`, `kgmid`, `si`, `ibp`, `uds`) is passed through. `ai_overview` is no longer sent from `light()`: on the old route it silently turned the call into a billed full search, and the Light endpoint does not take it.
- `mode: "fast"` and Light Search have a 12-second processing budget (was documented as 8). No existing signature changes.

## 0.69.1 — 2026-11-01

- **eBay completed: `ended_at`.** `SearchResult.ended_at` is when eBay last closed a sold listing out, in UTC to the minute ("2026-11-01T16:05:00Z"): the listing's end, or the latest sale on a multi-quantity listing that is still live. `search.completed()` results are ordered by it, newest first. eBay ignores the time sorts on sold listings, so `best_match`, `ending_soonest` and `newly_listed` all return that order; only the price sorts reorder. `sold_date_at` is eBay's "Sold" label day, which on a multi-quantity listing can be months older than `ended_at`, so bucket sales by day on `ended_at`. `per_page` above 200 returns 200, the most eBay puts on one page. No signature changes. (SB-001196)

## 0.69.0 — 2026-10-30

- **Copilot API.** New `copilot` namespace: `copilot.askCopilotAQuestion({ prompt, country, market, strictCountry })` asks Microsoft Copilot (Copilot Search in Bing) and returns the answer with the sources it cites, `copilot.measureABrandSVisibilityInACopilotAnswer({ prompt, brand, ... })` scores a brand in that answer, and `copilot.listCopilotMarkets()` lists the markets. POST forms take a body. `strictCountry: true` answers only from an exit in `country` and fails with HTTP 503 `country_unavailable` (not billed) when none answers; it is sent as `strict_country=true` only when true. Also fixes the `User-Agent` version, which still said 0.67.0. No existing signature changes. (SCR-479)

## 0.68.0 — 2026-10-28

- **Batch submit and webhooks.** `requests.batch(items, { callbackUrl })` submits up to 100 GET reads (`{ path: "/v1/...", query: {...} }`) as async requests in one free call and returns a `BatchSubmission` with one `BatchItemResult` per item: `accepted`, `status`, `request_id`, `poll_url`, or `error` when the item was refused (not billed). With `callbackUrl`, every item POSTs a signed webhook when it completes. Verify it with the existing `verifyWebhookSignature(secret, rawBody, header)` and the secret from `GET /v1/account/webhook-secret`. It is the same `X-ScrapeBadger-Signature: sha256=` scheme stream monitors use. No existing signature changes. (SCR-470)

## 0.67.0 — 2026-10-27

- **Perplexity: `strictCountry`.** `perplexity.askPerplexityAQuestion({ prompt, country: "DE", strictCountry: true })` and `perplexity.measureABrandSVisibilityInAPerplexityAnswer({ ..., strictCountry: true })` answer only from an exit in `country`, never another one. When no exit there answers in time the call fails with HTTP 503 `country_unavailable` and is not billed. Requires `country` (400 otherwise). Without it `country` stays best-effort: when that market has no exit left, another one answers and the response `country` says which. On the POST forms put `strict_country: true` in the body. Sent as `strict_country=true` only when true. (SCR-464)

## 0.65.0 — 2026-10-23

- **Agent platform endpoints (all free, never billed).** `agent.quote(method, path, { params, body })` returns a typed `Quote` — credits (`min`/`max`/`base`/`per_item`), USD at list and best plan rates, parameter validation (`valid`, `errors`) and p50/p95/p99 latency. `agent.feedback(summary, { type, details, requestId, endpoint, contact })` and `agent.reportBug(summary, ...)` file feedback or a bug report. `results.get(resultId, { jq, fields, maxItems, summary })` re-reads a billed result (`X-Result-ID`) for ~15 minutes, optionally reshaped. `requests.get(requestId)` polls a call made with `Prefer: respond-async` and returns an `AsyncRequest` with `running`, `status`, `resultId`, `creditsUsed` and `data`. New `AgentTrial` type for the `agent_trial` block of `account.getAccountInfo()` on trial keys. No existing signature changes. (SCR-443)

## 0.64.1 — 2026-10-21

- **Instagram: every method is available again.** The authenticated Instagram tier is back on, so the `@deprecated Temporarily unavailable` tag is gone from every Instagram method (`users.about`, `related`, `videos`, `reels`, `tagged`, `pinned`, `followers`, `following`, `searchFollowers`, `stories`, `highlights`; `media.oembed`, `likers`, `replies`, `commentLikers`; all `hashtags`, `locations`, `audio` and `search` methods), so editors stop striking them through. `users.related` returns the standard paginated envelope; `users.videos` may return slightly more than `amount` items and `next_cursor` continues the feed; `search.places` ranks globally. When the account pool is momentarily saturated these calls can return `503 pool_unavailable` (not billed, retry after 10 s); a single API key over its fair share of the pool gets `429 rate_limited`. No signature changes. (SCR-431)

## 0.64.0 — 2026-10-21

- **Vinted brand ID list.** `vinted.reference.popular_brands(letter, market=...)` (Node: `popularBrands({ letter, market })`) returns Vinted's A–Z brand directory: about 240 of the most popular brands per letter with ID, slug and item count. Loop A–Z and `"0"` for about 6,000 brand IDs; `brands()` stops at 10 matches per keyword.

## 0.63.0 — 2026-10-20

- **Sold listings by seller.** `ebay.search.completed({ seller: "musicmagpie", domain: "co.uk" })` returns one seller's sold listings, page by page, with no keyword needed. `query` is now optional; pass `query`, `seller` or both (neither throws).
- `pagination.has_more` on completed searches is now correct at `per_page` 120 and 240 (server-side fix; it used to read `false` on every page at those sizes).

## 0.62.0 — 2026-10-17

- Add 44 dedicated ecommerce API methods across Etsy (8), AliExpress (8), Target (11), ASOS (7), and Best Buy (10), including discovery, product details, reviews, navigation and availability where supported.
- Expose the gateway query parameters with their defaults, including market and locale options where supported. See the endpoint docs for verified filters, pagination and current pricing.

## 0.61.1 — 2026-10-15

- **Removed per-endpoint credit prices from JSDoc and docs again.** Baidu, ChatGPT, Depop, LoopNet and Wallapop comments and `docs/ebay.md` had picked up hard-coded "Costs N credits" lines, which the 2026-10-14 repricing made wrong. Prices are configured per endpoint by ScrapeBadger and served live from `GET /public/pricing`; see the per-endpoint docs at docs.scrapebadger.com. Free reference endpoints still say they are free.
- `ScrapeOptions.video`: no longer claims "+3 credits". Video recording is not billed on top; it forces the browser engine.

## 0.61.0 — 2026-10-14

- **`BlockedError` — why a web scrape was blocked.** A `web.scrape` whose every attempt hit an anti-bot wall (`422`, `error: "blocking_page_detected"`) now throws `BlockedError`, which extends `ValidationError`, so existing `instanceof ValidationError` checks still match. It carries `blockKind` (`"antibot"`, `"captcha"`, `"rate_limit"`, `"ip_ban"`, `"geo_block"`, `"auth_wall"`, `"empty"` or `"other"`), `vendor` (the protection that served the wall, e.g. `"cloudflare"`, `"datadome"`, `"akamai"`, `"aws_waf"`), `captcha` (the CAPTCHA gating the page when `blockKind === "captcha"`: `system`, `version`, `gate`, `solvable`, `params` such as `sitekey`) and `data` (the scrape result returned with the block). `BlockKind` and `BlockingCaptcha` are exported types. Blocked requests are not charged.
- `captcha_systems` entries on web results may now carry `version`, `gate`, `solvable` and `params`, and `blocking_details` may carry `vendor`, `kind` and `signals` (server-side; already passed through as records).

## 0.60.1 — 2026-10-13

- **Gumtree South Africa ids are refs.** gumtree.co.za re-platformed on 2026-10-12 and the API now serves `market: "za"` from the new site: category, location and listing ids are refs such as `"p6dnh"` (Cars & Bakkies), `"dkp8y"` (Gauteng) and `"ls26bvmcpnsqmz7l9jz"` (a listing), e.g. `search({ market: "za", category: "p6dnh", location: "dkp8y", filters: "make:toyota" })`. The id types follow: `GumtreeTreeNode.id`, `GumtreeTreeResponse.id`, `GumtreeCategoryRef.id`, `GumtreeCategoryFacet.id`, `GumtreeLocationSuggestion.id`, `category_id` and `category_ids` are `number | string` (uk/au still return numbers), and `listCategories` / `listLocations` take a bare `number | string` parent id or `{ parent_id: number | string }` — a bare string ref was previously dropped. za filter keys are the site's own (`make`, `model`, `fuelType`, `year`, `mileageKm` …), and za search pages through the first 375 matches.

## 0.60.0 — 2026-10-12

- **Gumtree Australia + South Africa.** Every `client.gumtree` method takes an optional `market`: `"uk"` (gumtree.com, GBP — the default when unset, so existing calls are unchanged), `"au"` (gumtree.com.au, AUD) or `"za"` (gumtree.co.za, ZAR). uk takes slugs for `category`/`location`; au and za take the numeric ids (as strings) from `listCategories`, `listLocations` and `locationAutocomplete` of the same market, e.g. `search({ market: "za", category: "9077", location: "3100003" })`. `search` `distance` is miles (uk) or km (au) and not offered by za; `urgent_only`/`with_photos` are uk only; `seller_type` is uk and za. za listing ids are the full 26-digit ad id.
- **Market on the positional methods:** `getListing(id, { market })`, `autocomplete(query, { market })`, `locationAutocomplete(query, { market })`; `getSellerListings(id, { page, market })` and `listLocations` / `listCategories({ parent_id, market })` also still accept the bare page / parent id they took before.
- **`gumtree.listMarkets()`** returns each market's domain, country, currency, distance unit, page size and id format (`GumtreeMarketsResponse` / `GumtreeMarketInfo`). `GumtreeMarket` is the `"uk" | "au" | "za"` type.
- `searchFilters` also takes `filters` (za: filters already applied, e.g. `"ma:toyota"` to list Toyota models). Its `location` default is now the whole country of the chosen market (it was documented as `"uk"`).
- **New response fields:** `market` on every top-level response; `currency` on `GumtreeSearchResponse`; `short_id`, `price_type` and `seller_name` on listings; `id` on category facets (the au/za category id); `price_type`, `status`, `view_count` and `reply_count` on `GumtreeListingDetail`; `member_since_year`, `last_active_text`, `lifetime_listings` and `total_views` on `GumtreeSeller`.
- Australian `search` and `searchFilters` cost 10 credits and Australian `listLocations` 5 credits (browser-rendered); everything else is priced as before.

## 0.59.0 — 2026-10-12

- **Gumtree API — 8 endpoints via `client.gumtree`, with typed responses.** UK classifieds (gumtree.com): `search` (`query`, `category` slug, `location` slug/town/postcode with a `distance` radius in miles, `min_price`/`max_price` in GBP, `sort`, `seller_type`, `urgent_only`, `with_photos`, category-specific `filters: "key:value,..."`, `page` 1–50), `searchFilters` (a category's filters, sort orders and radius options with live counts), `getListing` (description, every attribute incl. full vehicle spec and history-check flags, images, location, seller with rating, verification and masked phone, similar listings), `getSellerListings`, `autocomplete`, `locationAutocomplete`, `listLocations` and `listCategories`. Dates come as both Unix `*_utc` and ISO 8601 `*_at`. Types are exported with a `Gumtree` prefix (e.g. `GumtreeListingDetail`).

## 0.58.0 — 2026-10-11

- **Wallapop API via `client.wallapop`, with typed responses** — Spain, Italy and Portugal (`market`: es, it, pt). `search` (listing search with Wallapop's own filters: location/radius, category, price, condition, brand/model/colour, listing age, shippable/warranty/refurbished, and the cars vertical — year, km, gearbox, horsepower; 40 per page, cursor via `nextPage`), `getItem`, `getUser`, `getUserItems`, `getUserReviews`, `autocomplete`, `listCategories`, `listFilters`, `listFilterOptions` and `listMarkets`. Item and user ids are URL-encoded; boolean filters are sent only when `true`.

## 0.57.0 — 2026-10-12

- **`facebook.getGroupPosts(groupId, { sort })`.** `"newest"` (the API default) returns a group's feed newest first by post time, and each page continues with older posts. `"relevance"` keeps Facebook's top-posts ranking, which moves older posts with fresh comments up. Facebook serves 3 posts per page to logged-out clients on every plan; keep the same `sort` while following `end_cursor`.
- Album, sale and listing posts now list each photo once in `attachments`, with `uri`, `width` and `height` (server-side fix, no SDK change needed).

## 0.56.0 — 2026-10-10

- **`web.screenshot()` — a PNG of any page.** `POST /v1/web/screenshot` renders the URL in the browser engine and returns the PNG base64-encoded in `screenshot`, plus the decoded bytes in `png` (write it straight to a file). Options: `fullPage`, `width` (320–3840), `height` (240–4320), `waitFor`, `country`, `proxyTier`. A page that loads without a screenshot is a `502` and costs nothing.
- **`web.extractData()` — CSS/XPath selectors and AI extraction by field.** `POST /v1/web/extract` takes `extractRules` (field → selector, or `{ selector, type, all, output }`), `aiExtractRules` (field → description) and `aiQuery`, and returns `ExtractResult` with selector results in `data` and the AI answer in `ai_extraction`. Broken selectors are a free `422`. The existing `web.extract(url, prompt)` is unchanged.
- **`web.scrape()` viewport options:** `screenshotFullPage` (with `screenshot: true`, capture the whole scrollable page instead of the viewport), `windowWidth` and `windowHeight`.
- **Google Ads Transparency Center via `client.google.ads`, with typed responses:** `search` (creatives by advertiser ID or domain, with format and date filters), `searchAdvertisers` (name or domain → advertiser IDs; up to `num: 3000` advertisers and `num_domains: 100` domain rows; `fuzzy: true` also finds misspelled and look-alike advertisers and adds per-row `similarity` / `matched_query`, plus `variants` / `variants_failed`), `advertiser` (disclosed spend, ad mix, per-day spend) and `creative` (one creative with every variation and optional political disclosure).
- **Naver API via `client.naver`** — search, places, shopping (incl. Shopping Live), stores, products and reviews. Merged after 0.54.0; first published in this release.
- **Deprecated: `web.submitBatchScrapingJob()` and `web.getBatchJobStatus()`.** Batch jobs were never available — the API answers `501` (not billed). Both now emit a `DeprecationWarning`; send concurrent `scrape()` calls instead.
- The `User-Agent` reports the real SDK version again (it was stuck at `0.47.1`).

## 0.54.0 — 2026-10-05

- **Reddit posts carry a full-resolution `preview_image`.** `thumbnail` is a signed ~140px crop that cannot be resized (changing `width`/`height` breaks the signature). Posts now also return `preview_image`, `preview_image_width` and `preview_image_height`: Reddit's original-size preview. For link posts it is the only full-size image; for native video it is the poster frame. `None`/`null` when Reddit has no preview (most text posts).

## 0.53.0 — 2026-10-05

- **`IPNotAllowedError` for keys restricted to IP addresses.** API keys can now be limited to IP addresses and CIDR ranges in the dashboard; a request from anywhere else answers `403` with `error: "ip_not_allowed"` (not charged). The SDK throws `IPNotAllowedError` with `clientIp` — the address ScrapeBadger saw. It extends `PermissionDeniedError` (and so `AuthenticationError`), so existing handlers still match.

## 0.52.0 — 2026-10-05

- **`PermissionDeniedError` for keys restricted to specific APIs.** API keys can now be limited to chosen APIs in the dashboard; calling any other API answers `403` with `error: "insufficient_scope"` (and charges nothing). The SDK throws `PermissionDeniedError` for it, with `requiredScope` and `allowedScopes`. It extends `AuthenticationError` — what every non-restriction `403` threw before — so existing `catch` handlers still match.

## 0.49.0 — 2026-09-19

- **Vinted image search results carry `similarity_score`.** Visual similarity to the query image on a 0–1 scale, where the query image's own listing scores `1.0`. Populated only by `searchByImage`, and only on the calls where Vinted returns a ranking; `null` otherwise. A `null` is not a weak match — the result set is identical either way — so treat it as "no score available", not as a low score.

## 0.48.0 — 2026-09-18

- **`vinted.reference.brands` now requires `keyword`.** `GET /v1/vinted/brands` answers `422` without one, so the parameter was never optional — a call that omitted it type-checked and then failed at runtime. Calls that pass a keyword are unaffected.

## 0.47.1 — 2026-09-15

- **Retried HTTP errors honor `Retry-After`.** The shared retry loop now waits for the server's `Retry-After` — delay-seconds or any of the three HTTP-date forms (the obsolete asctime form read as UTC) — and never below the existing exponential backoff; retry limits, network retries and the server delay floor are unchanged. Malformed, expired or timer-overflowing values fall back to the previous behaviour. This is what keeps a client from re-hitting the AI Mode and SERP capacity `503` early.

## 0.47.0 — 2026-09-15

- Search Vinted by image URL or base64 photo, with market, category, brand and price filters.

## 0.46.0 — 2026-09-15

- Discover and call 76 public Vinted mobile reads, including pricing and sold comparables.
- Add size/material filters, pagination continuation and display labels to Vinted types.


All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.45.0] - 2026-09-10

### Added

- **`url` on the Facebook post methods is now documented and covered by the
  generated surface.** `getPostDetail(postId, { url })` and
  `getPostComments(postId, { url })` take a full permalink/reel URL, which
  overrides `postId` — Facebook post URLs come in several shapes (`/reel/`,
  `permalink.php`, `{page}/posts/{pfbid}`). These methods already accepted an
  arbitrary params object, so this worked before; it was absent from the spec
  and therefore from the docs. Reported in SB-001096.
- **`facebook.searchMarketplace({ radius })`** — search radius around the
  location, in km (miles in the US). Honoured on search; ignored on category
  browse.
- **`zillow.getMultifamilyBuilding({ url })`** — the untyped facade twin of
  `zillow.properties.getBuilding` added in 0.44.0.
- **TikTok Shop** — `tiktok.tiktokShopRootCategories`,
  `tiktokShopCategorySubcategoriesTopProducts`, `tiktokShopProductDetail`,
  `tiktokShopProductReviews`, `searchTiktokShopProducts` and
  `tiktokShopStoreProducts`.

### Fixed

- Nothing in the SDK, but worth knowing if you use the Facebook endpoints: the
  page/profile feed served **one post per call** with an empty page 2, post
  detail 404'd every URL shape, and comment threads always came back empty.
  All four are fixed on the API side (SB-001096) — no SDK change was needed.

## [0.44.0] - 2026-09-09

### Added

- **`zillow.properties.getBuilding(url)`** — Zillow's for-rent inventory is
  mostly apartment communities served on `/apartments/...` and `/b/...` pages,
  which `getProperty` cannot read (the API now returns a clear 400 pointing
  here). Returns floor plans and every available unit with rent, base rent,
  required monthly fees, sqft, beds/baths and move-in date, plus amenities,
  unit features, policies, special offers, office hours, pet policy, schools,
  photos and walk/transit/bike scores. Requested in SB-001087.
- **`ZillowBuilding`, `ZillowBuildingFloorPlan`, `ZillowBuildingUnit`,
  `ZillowBuildingResponse`, `ZillowUnitSummary`** types.
- **Building fields on `ZillowListing`** — `is_building`, `building_name`,
  `lot_id`, `units_available`, `unit_summaries[]`. Building search cards now
  also carry a `price`/`price_raw`: only paid cards expose a base-rent range,
  so the rest fall back to the per-bedroom rollup (they were previously
  priceless).

## [0.43.0] - 2026-09-04

### Added

- **Image input on `chatgpt.ask.ask` and `gemini.ask.ask`** — pass `image_url`
  and the model looks at the picture and answers about it (JPEG, PNG, GIF,
  WEBP, BMP; up to 5 MB). An image ask is slower than a text one — allow
  90-150 s. Requested in SB-001078.
- **`images` on both ask responses** (`MediaItem[]`) — the pictures the answer
  itself displayed, with favicon-sized assets excluded.

### Note

Neither endpoint will GENERATE an image. Anonymous `chatgpt.com` and
`gemini.google.com` both gate image generation behind a login, so `images` is
only ever what the answer showed, never something the model drew.

## [0.42.0] - 2026-09-04

### Added
- **`ebay.search.searchByImage()` — eBay's own visual search**, what the camera
  icon in eBay's search bar does. `POST /v1/ebay/search/by-image`, 10 credits.
  Supply the picture as `image_url` (a public http(s) URL the API downloads) or
  as `image_base64` (a bare JPEG/PNG payload or a `data:image/jpeg;base64,...`
  URL, at most 10 MB decoded) — exactly one of the two, enforced client-side so
  the wrong shape costs no round trip. Returns the same `SearchResponse` as
  `search()` with `query: null`. Deliberately no `sort_by`: eBay ignores sorting
  on a visual results page. Takes `domain`, `category_id`, `page`, `per_page`,
  `condition`, `buying_format`, `min_price`, `max_price`, `free_shipping`, plus
  two filters the keyword endpoints do not expose — `location`
  (`domestic`/`worldwide`) and `language` (`english`/`japanese`/`chinese`/
  `korean`). New types `EbaySearchByImageParams`, `EbayLocation`,
  `EbayLanguage`. (SB-001070)

### Fixed
- **`EbayCondition` gains `graded` and `ungraded`** — eBay's trading-card
  conditions (slabbed vs raw). The API has accepted them on `search`,
  `completed` and search-by-image alike; the union here was stale, so every eBay
  method picks up the fix.

## [0.41.0] - 2026-09-02

### Added
- **`wait_for_found` and `js_scenario_report` on `ScrapeResult`** — whether the
  `wait_for` selector appeared, and a per-step trace of the `js_scenario`
  (`step`, `action`, `selector`, `ok`, `error`, `url`) so a flow that does not
  end where you expected can be read step by step.

### Changed
- `web.scrape()`: a `js_scenario` now runs **before** `wait_for`, and a missed
  `wait_for` or a failed scenario step is a free `422` (`wait_for_timeout` /
  `js_scenario_failed`) instead of a billed copy of the page you started on.
  Scenario steps use `action` (`click`, `fill`, `scroll`, `wait`, `evaluate`).

## [0.40.1] - 2026-09-02

### Changed
- **Instagram: seven more methods flagged temporarily unavailable** —
  `users.related`, `media.oembed`, `media.commentLikers`, `hashtags.get`,
  `hashtags.recent`, `search.hashtags` and `search.top` need the authenticated
  Instagram tier, which is offline; they return `503 temporarily_unavailable`
  (not billed) until it is back. They now carry the same `@deprecated
  Temporarily unavailable` JSDoc as the rest of the gated set. No signature
  changes. (SCR-42, support SB-001065)

## [0.40.0] - 2026-09-02

### Added
- **`catalog_id` on `google.shopping.offers`** — look up multi-seller Google
  Shopping offers by Google's own Shopping catalog id (the `catalog_id` on every
  `shopping.search` tile, or `prds=catalogid:<id>` in a Google Shopping URL) as
  an alternative to `barcode`. The response carries `catalog_id` and
  `total_offers`; `barcode` is now optional (exactly one of the two is required).

## [0.39.0] - 2026-08-23

### Added
- **`gallery_images` on `RedditPost`** — multi-image gallery posts now expose
  every image at full source resolution, in the order the poster arranged them.
  Previously a gallery returned only `is_gallery: true`, a ~140px `thumbnail`,
  and a `url` pointing at `reddit.com/gallery/<id>` — the images themselves were
  unreachable. Populated on every post-returning endpoint: `posts.get`,
  `search.posts`, subreddit/user/domain listings, trending and duplicates.
- New `RedditGalleryImage` type — `media_id`, `url`, `width`, `height`,
  `mime_type`, and `mp4_url` for animated items (whose `url` is the `.gif`).
  Re-exported from the package entry point.

## [0.38.0] - 2026-08-19

### Added
- **New `booking` namespace — the Booking.com API.** Five operations on
  `client.booking`: `searchProperties`, `searchDestinations`,
  `getPropertyDetail`, `getPropertyReviews` and `getRoomTypesAndLiveRates`.
  Global coverage, any Booking-supported currency and locale, no upstream
  Booking account or key required.
- `getRoomTypesAndLiveRates` returns the **full per-room rate table** for a
  property and dates — every room type with every rate bookable on it (price,
  price before discount, price per night, discounts, badges, occupancy, meal
  plan), plus per-room facilities, alternative bed layouts, photos and a priced
  child/crib/extra-bed policy. `searchProperties` returns only the single
  cheapest rate per property.

## [0.37.0] - 2026-08-14

### Added
- Spec-generated additions on the v1 surface (zero breaking changes): Facebook Ad Library advertiser page search (`facebook.searchAdvertiserPages`) and page info/transparency (`facebook.getAdvertiserPageInfo`), the `appStore` and `googlePlay` namespaces, Google ads-transparency operations, TikTok Ad Library detail/advertiser search, and other newly added API operations. Generated methods return raw objects until typed models land.

## [0.36.0] - 2026-08-11

### Added
- Spec-generated additions on the v1 surface (zero breaking changes): new `facebook`, `idealista`, `perplexity` and `account` namespaces, plus previously missing operations (Twitter stream/filter-rule management, ChatGPT/Gemini POST variants, apartments/depop/redfin/zillow detail routes and more). Generated methods return raw dicts/objects until typed models land.
- SDK is now regenerated automatically from the ScrapeBadger OpenAPI spec on every API change; a surface-lock CI check guarantees existing methods never change.

## [0.24.2] - 2026-08-03

### Fixed

- **No server error was ever retried.** The retry loop rethrew every `ScrapeBadgerError` except `RateLimitError` — and `ServerError` and `TimeoutError` both extend it, so a 500/502/503/504 or a request timeout failed on the first attempt regardless of `maxRetries`. The `ServerError` and `TimeoutError` warning branches inside the loop were unreachable as a result. Transient server failures (500, 502, 503, 504), timeouts, rate limits and raw network faults now retry with the documented exponential backoff; client errors (auth, validation, not-found, conflict) still fail fast.

## [0.24.1] - 2026-08-02

### Added

- **Google Lens `price`** — each visual match now carries `price` as `{value, currency, extracted}` alongside the raw `tag` chip it is parsed from, so a shoppable match gives you a number to compute on instead of a `"$115"` string. `currency` is the symbol Google printed, not an ISO code (`$` is ambiguous between USD/CAD/AUD). `tag` is unchanged. (SCR-150)

## [0.24.0] - 2026-08-02

### Added

- **Vinted `catalog_ids` search filter** — `client.vinted.search.search({ query: "nike", catalog_ids: "221" })` restricts a search to one or more Vinted categories. Vinted applies it _before_ the search runs (sub-categories included), so you get whole pages of in-category results instead of filtering them out client-side. A catalog ID is the `catalog[]` value in a Vinted category URL (`vinted.fr/catalog?catalog[]=221`); IDs are per market. (SCR-159)
- **Vinted item fields missing from the types** — `VintedItemSummary` now declares `path`, `service_fee`, `total_item_price`, `is_visible`, `promoted` and `content_source`; `VintedItemDetail` adds `color2`, `can_bundle`, `can_reserve` and `is_favourite`. The API had always returned these. (SCR-159)

### Changed

- **Vinted `service_fee` / `total_item_price` are plain decimal strings** — on search results they used to come back as a stringified dict (`"{'amount': '0.75', 'currency_code': 'EUR'}"`) that no client could parse; the item endpoint already returned `"0.75"`. Both now return the amount alone, in `price.currency_code`. (SCR-159)
- **`VintedItemDetail.category` is `string[]`, not `string`** — it is the category breadcrumb, root first, localized to the market. `upload_date` is Vinted's relative "listed" label, not an ISO timestamp. (SCR-159)
- **Corrected Vinted search billing docs** — a search is a flat 5 credits whatever filters you pass. `seller_country` seller lookups were never billed on top, despite the old "1 credit + 1 per uncached seller" note. (SCR-159)

## [0.23.0] - 2026-07-25

### Added

- **eBay `pagination.has_more`** — the stop signal for paging through completed/sold listings. `total_pages`/`total_results` are `null` on eBay's sold grid, and past the last page eBay re-serves that page instead of returning empty, so looping "until the results are empty" never terminated. Loop `while (r.pagination.has_more)` instead; the API now also returns an empty page once you page past the end. The `page` ceiling is raised to 1000 (a broad sold search runs ~133 pages deep at `per_page: 240`, ~26k listings). (SCR-124)

### Changed

- **eBay `is_sponsored` is now `boolean | null` and always `null`** — previously typed `boolean` and reported `true` for 100% of results. eBay renders its "Sponsored" badge into every result card as anti-scraping bait, so promoted placements cannot be distinguished from organic ones in the response. The field reports `null` (unknown) rather than a value that was wrong on every row. (SCR-124)

## [0.22.0] - 2026-07-23

### Added

- **Google Flights `sort_by`** — `client.google.flights.search({ ..., sort_by: "price" })` now returns the FULL price-sorted inventory (every carrier, the cheap long-layover fares) plus Google's own price floor, typical range, and price history, instead of only the ~6-8 "best" preview. Default `sort_by: "top"` keeps the fast best-picks behaviour. (SCR-123)

## [0.21.0] - 2026-07-17

### Added

- **eBay** — new `sold_date` / `sold_date_at` fields on `SearchResult` cards (search, seller items, category, completed). `sold_date` is the sale date text as rendered by eBay (e.g. `"2 Jul 2026"`, localized on non-English markets, always set on completed/sold cards); `sold_date_at` is a best-effort ISO date (e.g. `"2026-07-02"`, `null` when the market's format isn't English). (SCR-122)
- **eBay** — new `is_ended` field on `Item` (`true` when the listing has closed — sold or ended — any buying format). `end_time_utc` / `end_time_at` broaden from auction-only to the listing end: auction close or sold time for ended listings of any format; still `null` for active fixed-price listings. (SCR-122)

## [0.20.0] - 2026-07-13

### Added

- **LinkedIn client** (`client.linkedin`) — LinkedIn's public, logged-out surface across 11 no-auth endpoints: `jobsSearch()`, `getJob()`, `companyJobs()`, `getCompany()`, `getSchool()`, `getProfile()`, `getPost()`, `getArticle()`, `getCourse()`, `geoSuggest()`, `health()`. Covers guest job search + detail, public company/school/profile pages, posts/articles, LinkedIn Learning courses, and geo/company typeahead, with fully-typed `LinkedIn*`-prefixed types (`LinkedInJobsSearchResponse`, `LinkedInJobDetail`, `LinkedInCompany`, `LinkedInSchool`, `LinkedInProfile`, `LinkedInPost`, `LinkedInLearningCourse`, `LinkedInGeoSuggestResponse`, etc.). Requests are localised by a `country` residential-proxy param.

## [0.18.0] - 2026-07-12

### Added

- **Redfin client** (`client.redfin`) — Redfin (redfin.com, US) for-sale search, property detail, agent profiles, autocomplete, and markets. Methods: `search()`, `getProperty()`, `getAgent()`, `autocomplete()`, `listMarkets()`, mirroring the Immobiliare flat-client pattern, with fully-typed maximal-coverage `Redfin*`-prefixed types (`RedfinSearchResponse`, `RedfinProperty` incl. nested `address`/`price_history`/`tax_history`/`schools`/`amenities`, `RedfinAgent`, etc.). Single market: redfin.com (US, USD, en-US). (SCR-116)

## [0.17.0] - 2026-07-08

### Added

- **LoopNet client** (`client.loopnet`) — commercial-real-estate (CoStar) listings, brokers, and reference data across loopnet.com/.ca/.co.uk/.fr/.es (US/CA/UK/FR/ES). Sub-clients: `search.search()` (for-lease / for-sale / auctions, all property types, filters, pagination), `listings.get()`, `brokers.get()`, `reference.markets()`, `reference.propertyTypes()`, with fully-typed maximal-coverage `LoopNet*`-prefixed types (`LoopNetSearchResponse`, `LoopNetListingDetail`, `LoopNetBrokerProfile`, `LoopNetListingCard`, etc.). LoopNet is behind Akamai Bot Manager (browser-farm-only) — served via the ScrapeBadger farm. (SCR-102)

## [0.15.6] - 2026-07-07

### Added

- **Zillow client** (`client.zillow`) — real-estate coverage over zillow.com (US + Canadian inventory). Five endpoints across four sub-clients: `search.search()`, `search.autocomplete()`, `properties.getProperty()`, `agent.getAgent()`, `reference.listMarkets()`, with `Zillow*`-prefixed exported types (`ZillowSearchResponse`, `ZillowProperty`, `ZillowAgent`, …). (SCR-99)

## [0.15.5] - 2026-07-07

### Added

- Add Leboncoin Scraper API client (France) — 10 endpoints.

## [0.15.4] - 2026-07-02

### Added

- **Realtor client** (`client.realtor`) — real-estate listings across realtor.com (US) and realtor.ca (Canada) behind a single `market` param. Four endpoints: `search.search()`, `search.autocomplete()`, `properties.getProperty()`, `reference.listMarkets()`, with `Realtor*`-prefixed exported types (`RealtorSearchResponse`, `RealtorPropertyDetail`, …). (SCR-98)

## [0.15.3] - 2026-06-30

### Added

- Google Shopping barcode offers: `client.google.shopping.offers({ barcode, gl?, hl? })` calls `GET /v1/google/shopping/offers`, resolving a product by barcode (GTIN-8/UPC-A/EAN-13/GTIN-14) and returning its multi-seller Google Shopping offers. New `ShoppingOffersParams` type. Costs 14 credits; returns 422 for an invalid/checksum-failing barcode and 404 when the barcode can't be resolved.

## [0.13.1] - 2026-06-13

### Added

- TikTok cursor pagination: `cursor?: string` added to `TikTokCommentsParams`, `TikTokCommentRepliesParams`, `TikTokListVideosParams`, and `TikTokSearchParams`; all 9 affected methods (`videos.comments`, `videos.commentReplies`, `hashtags.videos`, `music.videos`, `search.search`, `search.videos`, `search.users`, `search.hashtags`, and `users.videos` which already had it) now forward the cursor as the `cursor` query parameter.

## [0.9.0] - 2026-05-29

### Removed (Breaking)

- **Reddit response types trimmed to fields available from the old.reddit.com HTML/RSS source.** The Reddit `.json` API is no longer used; the scraper now parses old.reddit.com HTML and RSS. Many fields that were only available from the `.json` API have been removed from the TypeScript types.
  - **`RedditPost`**: removed `ups`, `downs`, `upvote_ratio`, `view_count`, `num_duplicates`, `edited`, `edited_at`, `is_video`, `is_locked`, `is_archived`, `is_pinned`, `is_robot_indexable`, `is_meta`, `is_crosspostable`, `send_replies`, `author_flair_text`, `author_flair_type`, `author_flair_template_id`, `link_flair_background_color`, `link_flair_text_color`, `link_flair_template_id`, `link_flair_type`, `link_flair_css_class`, `distinguished`, `thumbnail`, `thumbnail_width`, `thumbnail_height`, `post_hint`, `preview_images`, `media`, `gallery_data`, `crosspost_parent`, `suggested_sort`, `total_awards`, `awards`, `content_categories`, `removed_by_category`, `treatment_tags`, `subreddit_subscribers`
  - **`RedditComment`**: removed `ups`, `downs`, `controversiality`, `edited`, `edited_at`, `gilded`, `is_locked`, `is_score_hidden`, `is_submitter`, `parent_id`, `post_title`, `send_replies`, `subreddit_type`, `total_awards`, `distinguished`, `author_flair_text`, `author_flair_type`
  - **`RedditSubreddit`**: removed `subscribers`, `active_users`, `description_html`, `public_description_html`, `submit_text`, `submit_text_html`, `header_title`, `type`, `submission_type`, `icon_url`, `header_url`, `banner_url`, `banner_background_color`, `primary_color`, `key_color`, `wiki_enabled`, `allow_images`, `allow_videos`, `allow_galleries`, `allow_polls`, `allow_discovery`, `spoilers_enabled`, `emojis_enabled`, `free_form_reports`, `accept_followers`, `restrict_posting`, `link_flair_enabled`, `link_flair_position`, `user_flair_enabled`, `user_flair_position`, `comment_score_hide_mins`, `should_archive_posts`, `allowed_media_in_comments`, `is_quarantined`, `is_advertiser_friendly`, `advertiser_category`, `language`
  - **`RedditUser`**: removed `id`, `fullname`, `icon_url`, `snoovatar_url`, `banner_url`, `profile_title`, `profile_url`, `description`, `awardee_karma`, `awarder_karma`, `has_verified_email`, `verified`, `accepts_followers`, `has_subscribed`, `is_employee`, `is_mod`, `is_suspended`, `is_nsfw`, `pref_show_snoovatar`
  - **`RedditRule`**: removed `description_html`, `kind`, `violation_reason`
  - **Helper types deleted entirely**: `RedditPreviewImage`, `RedditMedia`, `RedditAward` (were only used by removed `RedditPost` fields; never exported from the package index)

## [0.8.1] - 2026-05-28

### Removed

- **`client.reddit.subreddits.moderators(...)`** — Reddit gated the moderator listing behind authentication in 2024. There is no public path that yields the data. Removed the method along with `RedditModerator` and `SubredditModeratorsResponse` types rather than ship a permanently-broken endpoint.

### Fixed

- `client.reddit.search.subreddits(...)` no longer crashes when Reddit returns banned/quarantined subreddits with `null` values for required-typed fields (previously raised a backend 500 / ValidationError).

## [0.8.0] - 2026-05-28

### Added

- **Reddit Scraper API** — new `client.reddit.*` namespace covering 22 endpoints across search, posts, subreddits, users, and wiki:
  - `client.reddit.search.posts({ q, ... })` — global or subreddit-scoped post search with full Reddit syntax (title:, author:, subreddit:, flair:, AND/OR/NOT)
  - `client.reddit.search.subreddits({ q, ... })`, `client.reddit.search.users({ q, ... })`
  - `client.reddit.search.domainPosts(domain, { ... })` — posts linking to an external domain
  - `client.reddit.posts.trending({ ... })`, `client.reddit.posts.get(postId)`
  - `client.reddit.posts.comments(postId, { depth, ... })` — full nested comment trees with configurable depth (0–10)
  - `client.reddit.posts.duplicates(postId, { ... })` — cross-post detection
  - `client.reddit.subreddits.get(name)`, `.posts(name, { ... })`, `.rules(name)`, `.moderators(name)`, `.wikiPages(name)`, `.wikiPage(name, page)`, `.popular({ ... })`, `.newSubreddits({ ... })`
  - `client.reddit.users.get(name)`, `.posts(name, { ... })`, `.comments(name, { ... })`, `.moderated(name)`, `.trophies(name)`
- **Comprehensive Reddit TypeScript types** — `RedditPost` (66 fields), `RedditComment` (34), `RedditSubreddit` (48), `RedditUser` (27)
- **Datetime parity** — every datetime field ships both Unix timestamp (`*_utc`) and ISO 8601 UTC string (`*_at`)

## [0.7.0] - 2026-04-21

### Added

- **`client.google.shopping.product({ product_id, ... })`** — Shopping product detail page fetch by `product_id`.
- **`client.google.shopping.click({ title, source, q, product_id? })`** — Resolve the direct merchant URL for a Shopping product tile via Google's "I'm Feeling Lucky" redirect.
- **`NewsSearchParams.{topic_token, publication_token, story_token}`** — Accept News tokens returned by previous responses (in addition to `q`).
- **`MapsSearchParams.{place_id, ludocid, page, type, data}`** — Direct-lookup Maps search by Place ID or CID, plus business-type / viewport overrides.
- **`MapsPostsParams.{place_id, hl, gl}`** — Alternative to `data_id` + country/language controls on business posts.

### Changed

- **Removed hardcoded per-endpoint credit numbers from JSDoc and docs.** Credit costs are configured per-endpoint by ScrapeBadger admins and returned live from `GET /public/pricing` — no more stale "costs 2 credits" comments that go out of sync when pricing changes.

### Removed

- **`client.google.local`** — removed. The Local Pack is exposed via the SERP `/v1/google/search` response's `local_results` field rather than a dedicated endpoint. **Breaking** for anyone using the dedicated local client; migrate to reading `local_results` from `client.google.search.search(...)`.

## [0.6.0] - 2026-04-11

### Added — Google parity (refs scrape-badger/scrapebadger#135)

Three new Google product sub-clients and deeper Scholar / Trends / Search surface:

- **`client.google.local`** — Local Pack business listings ranked for a SERP query (`tbm=lcl`). Driven by `q + location/uule`, returns ratings, reviews, addresses, phone numbers, and GPS coordinates. Complementary to the Maps API.
- **`client.google.shorts`** — Short-form vertical video results (YouTube Shorts, TikTok, Facebook Reels) via Google's Shorts SERP mode (`udm=39`).
- **`client.google.flights`** — One-way, round-trip, and multi-city flight search with passenger config, cabin class, stops filter, and max-price. Returns `best_flights`, `other_flights`, `price_insights`, and per-offer carbon emissions.
- **`client.google.scholar.profiles({ mauthors })`** — Author profile search by name with `after_author` / `before_author` pagination.
- **`client.google.scholar.author({ author_id })`** — Full author profile (articles, citation stats, co-authors).
- **`client.google.scholar.authorCitation({ author_id })`** — Citations-per-year chart for a Scholar author.
- **`client.google.scholar.cite({ q })`** — MLA / APA / Chicago / Harvard / Vancouver citation formats plus export links (BibTeX / RIS / EndNote / RefWorks).
- **`client.google.trends.autocomplete({ q })`** — Categorized Knowledge Graph topic entities (`mid`, `type`, link) for a query prefix. Distinct from Google Search autocomplete.
- **`client.google.search.search({ ..., ai_overview: true })`** — Optional flag that chases Google's deferred AI Overview `page_token` with a follow-up fetch and merges the result into `ai_overview`. Adds ~1s and 1 credit only when the SERP actually defers the overview.

New exported param types: `LocalSearchParams`, `ShortsSearchParams`, `FlightsSearchParams`, `FlightsTripType`, `FlightsTravelClass`, `FlightsStopsFilter`, `ScholarProfilesParams`, `ScholarAuthorParams`, `ScholarAuthorCitationParams`, `ScholarCiteParams`, `TrendsAutocompleteParams`.

The Google product roster is now **19** (was 16).

## [0.2.0] - 2026-03-05

### Added

- **Twitter Streams**: Real-time tweet monitoring via WebSocket and webhooks
  - `StreamClient` with full monitor CRUD: `createMonitor`, `listMonitors`, `getMonitor`, `updateMonitor`, `pauseMonitor`, `resumeMonitor`, `deleteMonitor`
  - WebSocket streaming via `connect()` (EventEmitter) and `connectIter()` (AsyncIterator) with auto-reconnect
  - `verifyWebhookSignature()` utility for HMAC-SHA256 webhook verification
  - Delivery log and billing log listing: `listDeliveryLogs`, `listBillingLogs`
  - Full TypeScript types: `StreamMonitor`, `StreamMonitorList`, `TweetEvent`, `ConnectedEvent`, `PingEvent`, `ErrorEvent`, `DeliveryLog`, `BillingLog`
  - `WebSocketStreamError` exception for stream connection failures
  - `ConflictError` exception for HTTP 409 responses (e.g. duplicate monitor name)

## [0.1.0] - 2024-01-01

### Added

- Initial release of the ScrapeBadger Node.js SDK
- Full TypeScript support with complete type definitions
- Twitter API client with sub-clients for:
  - Tweets (get, search, replies, retweeters, favoriters, similar)
  - Users (profiles, followers, following, search)
  - Lists (details, tweets, members, subscribers, search)
  - Communities (details, tweets, members, moderators, search)
  - Trends (trending topics, place trends, locations)
  - Geo (place details, search)
- Automatic pagination with async iterators
- Built-in retry logic with exponential backoff
- Typed exceptions for error handling
- ESM and CommonJS module support
- `collectAll` utility for collecting paginated results
