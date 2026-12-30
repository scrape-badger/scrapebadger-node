/**
 * TypeScript parameter types for Google Scraper API sub-clients.
 *
 * Response types use `Record<string, unknown>` rather than strict interfaces
 * because the Google API returns rich nested data that mirrors the server-side
 * Pydantic models; users can cast to their own typed shapes as needed. All
 * parameter types are strictly typed.
 */

// ===== Shared =====

export type GoogleResponse = Record<string, unknown>;

// ===== Search =====

export interface GoogleSearchParams {
  /** Original query sent to Google. Defaults to q; an empty string omits it. */
  oq?: string;
  /** Google source identifier. Defaults to chrome; an empty string omits it. */
  sourceid?: string;
  /** Google input encoding hint. Defaults to UTF-8; an empty string omits it. */
  ie?: string;
  /** Alias for domain; Google requests use google.com with country targeting. */
  google_domain?: string;
  /** Latitude; supply together with lon instead of location or uule. */
  lat?: number;
  /** Longitude; supply together with lat. */
  lon?: number;
  /** Location accuracy in meters; requires lat/lon or a named city with a known center. */
  radius?: number;
  /** Google color scheme. */
  color_scheme?: "light" | "dark";
  /** Google search type. Use output=html for verticals; dedicated APIs provide parsed vertical results. */
  tbm?: string;
  /** Google result filter: 14 web, 18 forums. Other verticals require output=html. */
  udm?: string;
  /**
   * No effect: ScrapeBadger no longer caches responses, so every call is a
   * fresh Google fetch. Kept for compatibility.
   */
  no_cache?: boolean;
  /** Site restriction mode: i includes, e excludes as_sitesearch. */
  as_dt?: string;
  /** Exact phrase. */
  as_epq?: string;
  /** Words to exclude. */
  as_eq?: string;
  /** Find pages linking to this URL; availability depends on Google. */
  as_lq?: string;
  /** Numeric range minimum. */
  as_nlo?: string;
  /** Numeric range maximum. */
  as_nhi?: string;
  /** Match any of these words. */
  as_oq?: string;
  /** Additional query words. */
  as_q?: string;
  /** Time range, such as d, w, m or y1. */
  as_qdr?: string;
  /** Related URL; availability depends on Google. */
  as_rq?: string;
  /** Restrict results to a site. */
  as_sitesearch?: string;
  /** Custom User-Agent override. */
  user_agent?: string;
  /** json returns structured results; html returns the raw page. */
  output?: "json" | "html";
  q: string;
  gl?: string;
  hl?: string;
  num?: number;
  start?: number;
  domain?: string;
  device?: "desktop" | "mobile" | "iphone" | "android" | "tablet";
  location?: string;
  lr?: string;
  tbs?: string;
  safe?: "off" | "active" | "medium" | "high";
  uule?: string;
  filter?: number;
  nfpr?: number;
  cr?: string;
  ludocid?: string;
  lsig?: string;
  kgmid?: string;
  si?: string;
  ibp?: string;
  uds?: string;
  /**
   * When true, chase Google's deferred AI Overview `page_token` with a
   * follow-up fetch and merge the result back into `ai_overview`. Adds
   * ~1s when the SERP actually defers the overview. Credit cost is
   * configured per-endpoint by admins — query `/public/pricing` for the
   * live rate.
   */
  ai_overview?: boolean;
  /**
   * Open the People Also Ask questions and return their answers. `true`
   * opens every question the page shows (usually four), a number `N` opens
   * the first N (0-99; `0` or `false` opens none). Each answered question in
   * `related_questions` then carries `text_blocks` and `references`, in the
   * same shape as `ai_overview`. The answers are fetched on the same session
   * that served the SERP, so a question can't be expanded later; a question
   * whose answer did not come back keeps them `null`.
   *
   * Each answered question bills as one more Search request (credits =
   * 20 x (1 + answered) at today's price); a question that does not come
   * back is not billed. Adds about a second per question. Upgrades
   * `mode: "fast"` to full. Not accepted by `/v1/google/light/search`.
   */
  expand_related_questions?: boolean | number;
  /**
   * When true and the results page has no text ads, read them from Google's
   * ad preview for the same search, country and location.
   * `search_metadata.ads_status` then says `"present"`, `"absent"` (Google sent
   * the preview and it had no ads) or `"unavailable"` (a retry may return
   * them). Those ads' `link` is the advertiser's website. First page of JSON
   * results only. Adds a few seconds when the preview is needed. Upgrades
   * `mode: "fast"` to full. Not accepted by `/v1/google/light/search`.
   */
  include_ads?: boolean;
  /**
   * `"full"` (default): the complete SERP with every block. `"fast"`:
   * Google's lite `gbv=1` page, organic results and related searches only,
   * with a 12-second processing budget (past it the API returns `503` with
   * `Retry-After: 60`). Upgraded to full when `ai_overview` or
   * `expand_related_questions` is set.
   */
  mode?: "full" | "fast";
  /**
   * Return only when every organic result has its own URL: Google redirect
   * links are resolved before the answer is sent. JSON only. The API returns
   * 503 (not billed) when they cannot all be resolved in time; retry, or leave
   * it off and use `google.search.resolveAll()`. No effect on Light Search.
   */
  require_resolved_links?: boolean;
  /**
   * Result pages (1-3) to fetch together, from `start`. More than 1 needs
   * `output: "html"` and answers with JSON whose `pages` list holds each
   * page's `html`. Each page is billed as one Search request.
   */
  pages?: number;
}

// ===== Light Search =====

/**
 * `search_parameters` of a Light Search response: what was asked for and the
 * Google parameters the query was sent with.
 */
export interface GoogleLightSearchParameters {
  /** The `gl` sent with the request. Left out when the request had none. */
  gl_requested?: string;
  /** The Google domain asked for (`domain`, or `google_domain`). */
  domain_requested: string;
  /**
   * The Google parameters the query was sent with: always `q`, `gl`, `hl`
   * and `num`; `start`, `safe`, `tbs`, `lr`, `cr`, `nfpr`, `filter`, `uule`
   * and the `as_*` parameters when given.
   */
  google_parameters: Record<string, string>;
  /** The `location` sent. Only when the request has one. */
  location_requested?: string;
  /** The location the query was run for. Only on a located request. */
  location_resolved?: string;
  /** The `uule` sent. Only when the request has one. */
  uule_requested?: string;
  /** The `lat` sent. Only when the request has one. */
  lat?: number;
  /** The `lon` sent. Only when the request has one. */
  lon?: number;
  /** The `radius` sent. Only when the request has one. */
  radius?: number;
}

/** `search_metadata` of a Light Search response. */
export interface GoogleLightSearchMetadata {
  /** The `device` sent (default `"desktop"`). It does not change Light results. */
  requested_device: string;
  /** Whether `user_agent` was sent. It does not change Light results. */
  custom_user_agent: boolean;
  /** `"ok"`. */
  serp_quality: string;
  /** `"lightweight"`. */
  organic_results_source: string;
}

/** `search_information` of a Light Search response. */
export interface GoogleLightSearchInformation {
  query_displayed: string;
  /** The Google search URL for the query. */
  url: string;
}

/** One organic result of a Light Search response. */
export interface GoogleLightOrganicResult {
  position: number;
  title: string;
  /** The result's own URL. Light never returns Google redirect links. */
  link: string;
  /** Can be missing on a result. */
  displayed_link?: string;
  /** Can be missing on a result. */
  snippet?: string;
  /** Equals `position`. */
  rank: number;
  /** Equals `position`. */
  page_rank: number;
}

/** `pagination` of a Light Search response. */
export interface GoogleLightPagination {
  /** The page number, as a string (`"1"` for the first page). */
  current: string;
}

/**
 * JSON response of `GET /v1/google/light/search` (`client.google.search.light()`).
 * Fields without a value are left out, so there are no `null`s.
 *
 * Light returns web results only, each with its own URL in `link`, so there
 * is no `link_token` to resolve. Related searches, ads, Knowledge Graph, AI
 * Overview, People Also Ask, local pack, news and videos are not on Light;
 * use `search()` for them.
 */
export interface GoogleLightResponse {
  search_parameters: GoogleLightSearchParameters;
  search_metadata: GoogleLightSearchMetadata;
  search_information: GoogleLightSearchInformation;
  /** `[]` when Google has no results for the query. */
  organic_results: GoogleLightOrganicResult[];
  pagination: GoogleLightPagination;
}

/**
 * One result to resolve. Only `link_token` is read; every other field is
 * returned unchanged on its row, so an `organic_results` item can be sent as
 * it is.
 */
export interface GoogleResolveItem {
  /** The `link_token` of a search result. */
  link_token: string;
  [key: string]: unknown;
}

export interface GoogleResolveParams {
  /** 1 to 25 results, each with a `link_token`. */
  results: GoogleResolveItem[];
}

/**
 * One row of a resolve response. It is one of:
 * - resolved: `link` is the result's own URL; no `link_token`,
 *   `retry_after_seconds` or `error`.
 * - not ready: `link_token` and `retry_after_seconds`; `link` is as sent.
 * - failed: `link_token` as sent and `error`. Do not send it again.
 */
export interface GoogleResolvedItem {
  /** The result's own URL once resolved; until then, the value that was sent. */
  link?: string;
  /** Token to send next time. It can differ from the one sent: keep the latest. */
  link_token?: string;
  /** Seconds to wait before sending `link_token` again (1 or more). */
  retry_after_seconds?: number;
  /** Why the link could not be resolved. A row with `error` is final. */
  error?: string;
  [key: string]: unknown;
}

export interface GoogleResolveResponse {
  /** One row per result sent, in the order sent. */
  results: GoogleResolvedItem[];
  /** Smallest wait among the rows that are not ready; `null` when no row is waiting. */
  retry_after_seconds: number | null;
}

export interface GoogleResolveAllOptions {
  /** Longest time to keep polling, in milliseconds (default 240000). */
  maxWaitMs?: number;
}

// ===== Maps =====

export interface MapsSearchParams {
  /** Search query. Required unless `place_id` or `ludocid` is supplied. */
  q?: string;
  /** GPS coords as `@lat,lng,zoom` (e.g. `@40.745,-74.008,14z`). */
  ll?: string;
  gl?: string;
  hl?: string;
  start?: number;
  /** 1-indexed page number (alternative to `start`). */
  page?: number;
  /** Business-type slug (e.g. `restaurant`, `hotel`). */
  type?: string;
  /** Raw Google Maps `pb=` override for advanced queries. */
  data?: string;
  /** Google Place ID (`ChIJ...`) — direct-lookup a single place. */
  place_id?: string;
  /** Google Location Document ID (CID) — direct-lookup by CID. */
  ludocid?: string;
}

export interface MapsPlaceParams {
  place_id?: string;
  data_id?: string;
  hl?: string;
  gl?: string;
}

export interface MapsReviewsParams {
  data_id: string;
  sort_by?: "qualityScore" | "newestFirst" | "ratingHigh" | "ratingLow";
  hl?: string;
  next_page_token?: string;
  results?: number;
  /** Country code (default "us"). */
  gl?: string;
  /** Number of reviews to skip. */
  offset?: number;
}

export interface MapsPhotosParams {
  data_id: string;
  hl?: string;
  /** Accepted for compatibility; the photos endpoint returns a single page. */
  next_page_token?: string;
  /** Country code (default "us"). */
  gl?: string;
}

export interface MapsPostsParams {
  /** Google Maps data ID (`0x...:0x...`). Required unless `place_id` is set. */
  data_id?: string;
  /** Google Place ID — alternative to `data_id`. */
  place_id?: string;
  hl?: string;
  gl?: string;
  next_page_token?: string;
}

// ===== News =====

export interface NewsSearchParams {
  /** Free-text keyword query. Pass this OR one of the token fields below. */
  q?: string;
  hl?: string;
  gl?: string;
  max_results?: number;
  /** Google News topic token (from a previous response's `topic_token`). */
  topic_token?: string;
  /** Google News publication token — scopes results to a single publisher. */
  publication_token?: string;
  /** Google News story token — scopes results to a single story cluster. */
  story_token?: string;
}

/**
 * Canonical Google News topic codes. Any string is accepted at runtime —
 * use `NewsTopic` for IDE autocomplete on the standard topics and fall
 * back to a plain `string` when you know the topic code out-of-band.
 */
export type NewsTopic =
  "WORLD" | "BUSINESS" | "TECHNOLOGY" | "ENTERTAINMENT" | "SPORTS" | "SCIENCE" | "HEALTH";

export interface NewsTopicsParams {
  // Accept the canonical codes as a `NewsTopic` union, but also allow any
  // string at runtime because Google adds/renames topic codes periodically.
  topic: NewsTopic | (string & {});
  hl?: string;
  gl?: string;
  max_results?: number;
}

export interface NewsTrendingParams {
  hl?: string;
  gl?: string;
  max_results?: number;
}

// ===== Hotels =====

export interface HotelsSearchParams {
  q: string;
  check_in: string;
  check_out: string;
  adults?: number;
  currency?: string;
  gl?: string;
  /** Language code (default "en"). */
  hl?: string;
  /** Number of children (0-10). */
  children?: number;
  /** Order of the results (default "relevance"). */
  sort_by?: "relevance" | "price_low" | "rating_high" | "most_reviewed";
  /** Lowest nightly rate to keep, in whole units of `currency`. */
  min_price?: number;
  /** Highest nightly rate to keep, in whole units of `currency`. */
  max_price?: number;
  /** Star classes to keep, 2 to 5: one (`"4"`) or a comma-separated list (`"4,5"`). */
  hotel_class?: string;
}

export interface HotelsDetailsParams {
  property_token: string;
  check_in: string;
  check_out: string;
  /** Number of adults (1-10, default 2). */
  adults?: number;
  /** ISO 4217 code the rates are given in (default "USD"). */
  currency?: string;
  gl?: string;
  /** Language code (default "en"). */
  hl?: string;
}

// ===== Trends =====

export interface TrendsInterestParams {
  /** Up to 5 comma-separated terms. */
  q: string;
  /** Geographic location code (empty = worldwide). */
  geo?: string;
  /** Time range — e.g. `now 1-H`, `today 12-m`, `all`, or `YYYY-MM-DD YYYY-MM-DD`. */
  date?: string;
  /** Category filter id (0 = all). */
  category?: number;
  /** Property filter — `""`, `images`, `news`, `froogle`, or `youtube`. */
  gprop?: string;
}

export interface TrendsRegionsParams {
  q: string;
  geo?: string;
  date?: string;
  /** Region granularity — `auto` (default), `COUNTRY`, `REGION`, `DMA`, or `CITY`. */
  resolution?: "auto" | "COUNTRY" | "REGION" | "DMA" | "CITY";
}

export interface TrendsRelatedParams {
  q: string;
  geo?: string;
  date?: string;
}

export interface TrendsTrendingParams {
  /** Country code (ISO 3166 alpha-2). Defaults to `US`. */
  geo?: string;
  /** Language code (e.g. `en-US`). */
  hl?: string;
  /** Look-back window — Google supports `24` (default), `48`, `168` (= 1 week). */
  hours?: number;
}

export type TrendsCategory =
  | "all"
  | "business"
  | "entertainment"
  | "health"
  | "sci_tech"
  | "sports"
  | "top_stories"
  | "b"
  | "e"
  | "m"
  | "t"
  | "s"
  | "h";

export type TrendsTrendingStatus = "all" | "active";

export type TrendsTrendingSort = "relevance" | "search_volume" | "title" | "recency";

export interface TrendsTrendingNowParams {
  /** Country code (e.g. "US", "LT", "GB"). */
  geo?: string;
  /** Look-back window in hours. Common: 4, 24, 48, 168. */
  hours?: number;
  /** Category filter. */
  category?: TrendsCategory;
  /** Trend state: "all" (default) or "active" (only non-zero search volume). */
  status?: TrendsTrendingStatus;
  /** Sort order: relevance / search_volume / title / recency. */
  sort?: TrendsTrendingSort;
  /** Language code (e.g. "en-US"). */
  hl?: string;
}

export type TrendsDataType =
  "TIMESERIES" | "GEO_MAP" | "GEO_MAP_0" | "RELATED_TOPICS" | "RELATED_QUERIES";

export interface TrendsSearchParams {
  /** Search term(s). Comma-separated (max 5) for TIMESERIES / GEO_MAP. */
  q: string;
  data_type?: TrendsDataType;
  geo?: string;
  date?: string;
  cat?: number;
  gprop?: string;
  region?: "COUNTRY" | "REGION" | "DMA" | "CITY";
  language?: string;
  tz?: string;
}

export interface TrendsAutocompleteParams {
  /** Query prefix to resolve into Trends topics. */
  q: string;
  /** Language code (e.g. "en-US"). */
  hl?: string;
  /** Timezone offset in minutes. */
  tz?: string;
}

// ===== Jobs =====

export interface JobsSearchParams {
  q: string;
  /**
   * Data source.
   * - `"rpc"` (default, ~1-2 s): Google Careers batchexecute RPC —
   *   structured JSON, scope = Google's own openings.
   * - `"serp"`: public Google Jobs SERP aggregator — 3rd-party listings
   *   (LinkedIn, Indeed, Built In, ZipRecruiter, …).
   */
  mode?: "rpc" | "serp";
  location?: string;
  gl?: string;
  /** Alias for gl. */
  country?: string;
  hl?: string;
  /** Alias for hl (accepts "en-US" etc). */
  language?: string;
  /** Google domain (google.com, google.co.uk, …). */
  domain?: string;
  job_type?: "FULLTIME" | "PARTTIME" | "CONTRACTOR" | "INTERN";
  date_posted?: "today" | "3days" | "week" | "month";
  /** Work arrangement — SERP mode only. */
  ltype?: "remote" | "hybrid" | "onsite" | "work_from_home";
  /** Raw Google chip filter string — SERP mode only. */
  chips?: string;
  /** Opaque Google filter token — SERP mode only. */
  uds?: string;
  /** UULE-encoded location — SERP mode only. */
  uule?: string;
  /** Search radius in miles — SERP mode only. */
  lrad?: string;
  /** Pagination token from prior response. */
  next_page_token?: string;
}

// ===== Shopping =====

export interface ShoppingSearchParams {
  q: string;
  gl?: string;
  hl?: string;
  domain?: string;
  /** Zero-based page index (each page ≈ 60 tiles). */
  page?: number;
  min_price?: number;
  max_price?: number;
  sort_by?: "price_low" | "price_high" | "rating" | "reviews";
  /** Free-shipping filter. */
  free_shipping?: boolean;
  /** On-sale filter. */
  on_sale?: boolean;
  safe?: "off" | "active";
  /** `1` disables auto-correction. */
  nfpr?: number;
  /** Language restrict (e.g. `lang_en`). */
  lr?: string;
  /** Raw Google tbs filter. */
  tbs?: string;
  /** Google internal shoprs helper token. */
  shoprs?: string;
  /** Number of results to skip. Not used when `page` is above 0. */
  start?: number;
  /**
   * When true and the results page has no sponsored products, read them from
   * Google's ad preview for the same search and country. `ads_status` then says
   * `"present"`, `"absent"` (Google sent the preview and it had none) or
   * `"unavailable"` (a retry may return them). First page only. Adds a few
   * seconds when the preview is needed.
   */
  include_ads?: boolean;
}

/**
 * Params for `/v1/google/shopping/offers` — multi-seller Google Shopping
 * offers for a product identified by `barcode` (GTIN-8/UPC-A/EAN-13/GTIN-14,
 * resolved via Google web search first) OR by its Google Shopping
 * `catalog_id` (sellers read straight off Google's product page). Exactly
 * one of the two is required (400 otherwise); 422 for an invalid/
 * checksum-failing barcode, 404 when nothing resolves.
 */
export interface ShoppingOffersParams {
  /** Product barcode: a GTIN-8, UPC-A, EAN-13, or GTIN-14. */
  barcode?: string;
  /**
   * Google Shopping `catalogid` — the `catalog_id` on `shopping.search`
   * tiles, or `prds=catalogid:…` in a Google Shopping URL.
   */
  catalog_id?: string;
  /** ISO-3166 alpha-2 country code (e.g. `us`). */
  gl?: string;
  /** UI/results language (e.g. `en`). Defaults to `en`. */
  hl?: string;
  /** Google domain (default "google.com"). */
  domain?: string;
}

// ===== Patents =====

/**
 * Params for `/v1/google/patents/search`. Backed by Google Patents'
 * `/xhr/query` JSON RPC — ~1 s regardless of filter complexity.
 */
export interface PatentsSearchParams {
  /** Query string — supports Boolean logic (e.g. "quantum AND compute"). */
  q: string;
  page?: number;
  num?: number;
  sort?: "new" | "old";
  /** Comma-separated inventor names. */
  inventor?: string;
  /** Comma-separated assignee / company names. */
  assignee?: string;
  /** Patent-office country code (US, EP, WO, …). */
  country?: string;
  language?: "ENGLISH" | "GERMAN" | "CHINESE" | "FRENCH" | "JAPANESE" | "KOREAN" | "SPANISH";
  status?: "GRANT" | "APPLICATION";
  patent_type?: "PATENT" | "DESIGN";
  /** Filing/priority-date upper bound (YYYYMMDD). */
  before?: string;
  /** Filing/priority-date lower bound (YYYYMMDD). */
  after?: string;
}

export interface PatentsDetailParams {
  /** Publication number (e.g. "US10000000B2", "EP3097156B1"). */
  patent_id: string;
}

// ===== Scholar =====

export interface ScholarSearchParams {
  q: string;
  hl?: string;
  as_ylo?: number;
  as_yhi?: number;
  as_sdt?: string;
  page?: number;
  num?: number;
}

export interface ScholarProfilesParams {
  /** Author name query (e.g. "Geoffrey Hinton"). */
  mauthors: string;
  hl?: string;
  /** Next-page pagination token from a previous response. */
  after_author?: string;
  /** Previous-page pagination token. */
  before_author?: string;
}

export interface ScholarAuthorParams {
  /** Scholar user ID (the `user` query parameter on a profile URL). */
  author_id: string;
  hl?: string;
  /** Articles pagination offset. */
  cstart?: number;
  /** Articles per page. */
  pagesize?: number;
}

export interface ScholarAuthorCitationParams {
  author_id: string;
  hl?: string;
}

export interface ScholarCiteParams {
  /** Cluster ID from a Scholar search result. */
  q: string;
  hl?: string;
}

// ===== Autocomplete =====

export interface AutocompleteParams {
  q: string;
  hl?: string;
  gl?: string;
}

// ===== Images =====

export interface ImagesSearchParams {
  q: string;
  gl?: string;
  hl?: string;
  /** Zero-based page index (each page ≈ 100 tiles). */
  page?: number;
  /** Max tiles to return (1-500, client-side cap). */
  results?: number;
  safe?: "off" | "active";
  /** Raw Google tbs filter (e.g. `qdr:d`). */
  tbs?: string;
  /** Size: `l`, `m`, `i`, `xXl`, `xxl`, `xxxl`. */
  imgsz?: string;
  /** Colour: `color`, `gray`, `transparent`, `red`, `orange`, … */
  imgcolor?: string;
  /** Type: `face`, `photo`, `clipart`, `lineart`, `animated`. */
  imgtype?: string;
}

// ===== Videos =====

export interface VideosSearchParams {
  q: string;
  gl?: string;
  hl?: string;
  /** Zero-based page index (each page ≈ 10 tiles). */
  page?: number;
  /** Google domain (`google.com`, `google.co.uk`, …). */
  domain?: string;
  /** City-level geo-targeting. */
  location?: string;
  /** Language restrict (e.g. `lang_en`). */
  lr?: string;
  /** UULE-encoded location. */
  uule?: string;
  /** `1` disables auto-correction. */
  nfpr?: number;
  safe?: "off" | "active";
  /** Time/duration chip: `qdr:d/w/m`, `dur:s/m/l`. */
  tbs?: string;
}

// ===== Finance =====

export interface FinanceQuoteParams {
  /** Ticker, optionally with exchange — `AAPL`, `AAPL:NASDAQ`, `BTC-USD`, `EURUSD`. */
  q: string;
  hl?: string;
  gl?: string;
}

// ===== AI Mode =====

/**
 * Params for `/v1/google/ai-mode/search`.
 *
 * `location`, `uule` and `lat` + `lon` localise the answer ("near me",
 * local results) to that place, down to the city or district, wherever the
 * request exits from. Use only one of them: the API answers 422 for more
 * than one, `lat` without `lon`, an unknown or ambiguous location (the
 * error lists candidate names), or a `uule` that is not `w+`/`j+`. A
 * located request that cannot be answered right now fails with an
 * unbilled 503; retry it.
 */
export interface AiModeSearchParams {
  q: string;
  /**
   * Google country (market) code, e.g. `"us"`. It shapes the answer; it
   * does not pick the exit IP's country. Defaults to `"us"`, or to the
   * location's country when `location` is set.
   */
  gl?: string;
  hl?: string;
  /**
   * Include the raw `answer_html` body in the response (can be 100s of
   * KB). Defaults to true; set false when you only need `text_blocks` /
   * `markdown`.
   */
  include_html?: boolean;
  /**
   * Answer as if the user were here: a Google canonical location name
   * (e.g. `"Wonju-si,Gangwon-do,South Korea"`), a Google criteria ID (e.g.
   * `"1009889"`), or an unambiguous short name within `gl`.
   */
  location?: string;
  /** A Google UULE value in its `w+` (canonical name) or `j+` (coordinates) form. */
  uule?: string;
  /** Latitude of the user's location, -90 to 90 (with `lon`). */
  lat?: number;
  /** Longitude of the user's location, -180 to 180 (with `lat`). */
  lon?: number;
}

/**
 * The `location` echo on a located AI Mode answer: what was requested,
 * what it resolved to, and the UULE that was sent.
 */
export interface AiModeLocation {
  /** The `location` as sent; null for `uule` and `lat`/`lon` requests. */
  requested: string | null;
  /** The Google canonical name it resolved to; null unless `location` was sent. */
  resolved: string | null;
  /** The `lat` as sent; null unless coordinates were sent. */
  latitude: number | null;
  /** The `lon` as sent; null unless coordinates were sent. */
  longitude: number | null;
  /** The UULE value Google received. */
  uule: string;
}

/** A source cited by an AI Mode / AI Overview answer. */
export interface AiReference {
  title?: string | null;
  link?: string | null;
  snippet?: string | null;
  source?: string | null;
  favicon?: string | null;
  thumbnail?: string | null;
  index?: number | null;
  /** The site of the cited page; `null` when it is not known yet. */
  domain?: string | null;
  /**
   * Set while `link` is still a Google redirect: pass the reference to
   * `google.search.resolveAll` to get the page's own URL.
   */
  link_token?: string | null;
  /** Seconds to wait before resolving `link_token`. */
  retry_after_seconds?: number | null;
}

/** One item inside a `list` text block. */
export interface AiListItem {
  type?: string;
  snippet?: string | null;
  links?: Array<Record<string, unknown>>;
}

/** One row of a `table` text block (ordered cell values). */
export interface AiTableRow {
  cells: string[];
}

/**
 * A single block of the AI-generated answer. `type` is one of
 * `paragraph` | `heading` | `list` | `table`. A `table` block carries
 * `header` + `rows`; a `list` block carries `items`.
 */
export interface AiTextBlock {
  type?: string | null;
  snippet?: string | null;
  text?: string | null;
  level?: number | null;
  items?: AiListItem[];
  citation_links?: AiReference[];
  links?: Array<Record<string, unknown>>;
  header?: string[];
  rows?: AiTableRow[];
}

/**
 * Response for `/v1/google/ai-mode/search`. `markdown` is a compact
 * rendering of the whole answer; `answer_html` is the raw answer body
 * (present unless `include_html: false`).
 */
export interface AiModeResponse {
  text_blocks: AiTextBlock[];
  references: AiReference[];
  shopping_results?: Array<Record<string, unknown>>;
  inline_images?: Array<Record<string, unknown>>;
  local_results?: Array<Record<string, unknown>>;
  markdown?: string | null;
  answer_html?: string | null;
  query: string;
  language: string;
  /** The effective `gl` (the location's country when `location` set it). */
  country: string;
  /** Present only on located requests (`location`, `uule` or `lat`/`lon`). */
  location?: AiModeLocation;
}

// ===== Lens =====

/**
 * Params for `/v1/google/lens/search`. Response carries `lens_results`
 * (Scrapingdog parity — each item has `title`, `source`,
 * `source_favicon`, `thumbnail`, optional `tag` price chip and
 * `in_stock`) plus `related_searches` chips. Legacy `results` alias
 * retained for backwards compat.
 */
export interface LensSearchParams {
  /** Public URL of the image to search visually. */
  url: string;
  /** Optional text refinement (e.g. `"pizza"`) to bias Lens. */
  query?: string;
  /** ISO country code — Scrapingdog-parity alias for `gl`. */
  country?: string;
  /** Language code — Scrapingdog-parity alias for `hl`. */
  language?: string;
  gl?: string;
  hl?: string;
  /**
   * Return only the tiles Google marked as buyable — those carrying a price
   * chip and stock status — drawn from the same grid with no extra request.
   * When the image has no shoppable matches the full grid is returned and
   * `warnings` says so.
   */
  product?: boolean;
  /**
   * Visual matches are the only surface this endpoint serves, so they are
   * always returned. `false` is echoed in `warnings`. (default: true)
   */
  visual_matches?: boolean;
  /**
   * Return just the pages hosting this image, each flagged `exact_match`,
   * instead of the broad visual grid — what a copyright or provenance
   * check needs. Google exposes this set for most images but not all (8 of 10
   * in our sampling); when it is unavailable the full grid is
   * returned and `warnings` says the filter was not applied.
   */
  exact_matches?: boolean;
  /**
   * Google does not answer some texts, whatever the image. `true` then returns
   * the matches for the image alone instead of an error, after about 15
   * seconds. `query_applied` in the response says whether `query` was used, and
   * `warnings` says when it was not. (default: false)
   */
  image_only_fallback?: boolean;
}

// ===== Products =====

/**
 * Params for `/v1/google/products/detail`. Backed by Google's
 * `/async/oapv` RPC — full product payload (title, brand, price, rating,
 * specs) in ~2s via warm-session curl_cffi.
 */
export interface ProductsDetailParams {
  /**
   * Google Shopping `gpcid`. Search results expose this on each tile.
   * Required unless `page_token` is given.
   */
  product_id?: string;
  /** Original search query. Required with `product_id`. */
  q?: string;
  gl?: string;
  hl?: string;
  /** Google domain used to localise the SERP that yields oapv session tokens. */
  domain?: string;
  /** Extra IDs Google surfaces on Shopping tiles. Improves routing accuracy. */
  catalog_id?: string;
  image_docid?: string;
  headline_offer_docid?: string;
  mid?: string;
  /** When true, also fetches `/async/piu_ps` for the merchant offers list. */
  include_offers?: boolean;
  /** When true, also fetches `/async/toy_v` for size/colour variants. */
  include_variants?: boolean;
  /**
   * Only meaningful with `include_offers=true`. When true, browser-renders
   * the Shopping SERP so additional merchant deep URLs surface from the
   * rendered HTML. Adds ~5–8 s latency.
   */
  resolve_deep_urls?: boolean;
  /**
   * The `page_token` of a Shopping search result. It carries the product,
   * query and market, so `product_id` and `q` are not needed with it.
   */
  page_token?: string;
}

// ===== Shorts =====

export interface ShortsSearchParams {
  q: string;
  gl?: string;
  hl?: string;
  domain?: string;
  /** Max tiles to return (1-60 cap). */
  num?: number;
  /** Pagination offset. */
  start?: number;
  safe?: "off" | "active";
  /** `1` disables auto-correction. */
  nfpr?: number;
  /** Raw Google tbs filter (e.g. `qdr:d`). */
  tbs?: string;
}

// ===== Flights =====

export type FlightsTripType = "round_trip" | "one_way" | "multi_city";
export type FlightsTravelClass = "economy" | "premium_economy" | "business" | "first";
export type FlightsStopsFilter = "any" | "nonstop" | "one_stop" | "two_stops";

export type FlightsSortBy = "top" | "price";

/** One flight of a multi-city trip. */
export interface FlightsLeg {
  /** Departure airport IATA code or location ID. */
  departure_id: string;
  /** Arrival airport IATA code or location ID. */
  arrival_id: string;
  /** Date in YYYY-MM-DD format. */
  date: string;
}

export interface FlightsSearchParams {
  /** Departure airport IATA code (e.g. "JFK") or location ID. */
  departure_id: string;
  /** Arrival airport IATA code (e.g. "LHR") or location ID. */
  arrival_id: string;
  /** Outbound date in YYYY-MM-DD format. */
  outbound_date: string;
  /** Return date (required for round_trip). */
  return_date?: string;
  trip_type?: FlightsTripType;
  /** Adult passengers (1-9). */
  adults?: number;
  /** Children passengers (0-8). */
  children?: number;
  /** Infants in seat (0-4). */
  infants_in_seat?: number;
  /** Infants on lap (0-4). */
  infants_on_lap?: number;
  travel_class?: FlightsTravelClass;
  /** ISO-4217 currency code (default "USD"). */
  currency?: string;
  gl?: string;
  hl?: string;
  stops?: FlightsStopsFilter;
  /** Upper price filter. */
  max_price?: number;
  /**
   * `"top"` (default) returns Google's ~6-8 "best" picks (fast). `"price"`
   * returns the FULL price-sorted inventory (every carrier, the cheap
   * long-layover fares) plus Google's own price floor, typical range, and
   * price history — slower, and falls back to the "top" set under load.
   * Round-trip initial search only.
   */
  sort_by?: FlightsSortBy;
  /**
   * The `departure_token` of a round-trip offer. Returns the return flights
   * for that outbound flight (round-trip only).
   */
  departure_token?: string;
  /**
   * The 2-5 flights of a `trip_type: "multi_city"` trip, as a list or as the
   * same list in a JSON string. `departure_id`, `arrival_id` and
   * `outbound_date` must still be given but are then ignored.
   */
  legs?: FlightsLeg[] | string;
}

export interface FlightsBookingOptionsParams {
  /**
   * The `selection_token` of a flight search offer (one-way, or a round trip
   * with both flights chosen).
   */
  selection_token: string;
  /** ISO-4217 currency code (default "USD"). */
  currency?: string;
  /** Country code (default "us"). */
  gl?: string;
  /** Language of the returned `booking_url` (default "en"). */
  hl?: string;
}

// ===== Ads Transparency Center =====

/** Creative format on the Ads Transparency Center. */
export type GoogleAdsFormat = "TEXT" | "IMAGE" | "VIDEO";

/**
 * Params for `/v1/google/ads/search`. Free text is domain-based and will not
 * find a brand by name — resolve the name with `searchAdvertisers` first.
 */
export interface GoogleAdsSearchParams {
  /** Advertiser ID as shown in the Transparency Center URL, e.g. `AR01614014350098432001`. */
  advertiser_id?: string;
  /** Free text — an advertiser name or a verified domain such as `tesla.com`. */
  query?: string;
  /** ISO 3166-1 alpha-2 region the ad was served in, or `anywhere`. Default `US`. */
  region?: string;
  /**
   * `SEARCH`, `MAPS`, `PLAY`, `SHOPPING` or `YOUTUBE`. Validated but not yet
   * applied upstream — see `filters_applied.platform`.
   */
  platform?: "SEARCH" | "MAPS" | "PLAY" | "SHOPPING" | "YOUTUBE";
  format?: GoogleAdsFormat;
  /** Only creatives still running on/after this date (YYYY-MM-DD). */
  start_date?: string;
  /** Only creatives first shown on/before this date (YYYY-MM-DD). */
  end_date?: string;
  /**
   * Restrict to political ads. Validated but not yet applied upstream — see
   * `filters_applied.political`.
   */
  political?: boolean;
  /** Results per page (1-100, default 40). */
  num?: number;
  /** `next_page_token` from a previous response. */
  cursor?: string;
}

/** Params for `/v1/google/ads/advertisers`. */
export interface GoogleAdsAdvertisersParams {
  /** Advertiser name or domain (at least 2 characters). */
  query: string;
  /** Echoed on the response only. Use `country` to filter advertisers. */
  region?: string;
  /**
   * Advertisers to return (1-3000, default 10). One call returns every match
   * up to this — advertisers do not page.
   */
  num?: number;
  /** Domain rows to return (0-100, default 10). */
  num_domains?: number;
  /** ISO 3166-1 alpha-2: only advertisers registered in this country. Domain rows are not filtered. */
  country?: string;
  /** `next_page_token` from a previous response: the next page of domain rows. Not with `fuzzy`. */
  cursor?: string;
  /**
   * Also find misspelled and look-alike advertisers: searches up to 7 variants
   * of the query and ranks everything by `similarity`. Billed as 3 lookups.
   */
  fuzzy?: boolean;
}

/** Params for `/v1/google/ads/advertiser`. */
export interface GoogleAdsAdvertiserParams {
  /** Advertiser ID, e.g. `AR01614014350098432001`. */
  advertiser_id: string;
  /** ISO 3166-1 alpha-2 region. Spend is region-scoped; `anywhere` falls back to `US`. */
  region?: string;
  /** Window start (YYYY-MM-DD). Defaults to 30 days ago. */
  start_date?: string;
  /** Window end (YYYY-MM-DD). Defaults to today. */
  end_date?: string;
}

/** Params for `/v1/google/ads/creative`. */
export interface GoogleAdsCreativeParams {
  /** Advertiser ID, e.g. `AR01614014350098432001`. */
  advertiser_id: string;
  /** Creative ID, e.g. `CR10484731423840108545`. */
  creative_id: string;
  /** ISO 3166-1 alpha-2 region, or `anywhere`. Default `US`. */
  region?: string;
  /** Also fetch the advertiser's political-ad spend disclosure for `region`. */
  political?: boolean;
}

/**
 * One creative from a creative search. Every timestamp comes twice: `*_utc`
 * as unix seconds and `*_at` as ISO-8601 UTC.
 */
export interface GoogleAdsCreative {
  creative_id: string | null;
  advertiser_id: string | null;
  advertiser_name: string | null;
  target_domain: string | null;
  format: GoogleAdsFormat | null;
  media_url: string | null;
  preview_html: string | null;
  first_shown_utc: number | null;
  first_shown_at: string | null;
  last_shown_utc: number | null;
  last_shown_at: string | null;
  days_shown: number | null;
  details_link: string | null;
}

/** Which requested filters the upstream RPC actually honoured. */
export interface GoogleAdsFiltersApplied {
  region: boolean;
  advertiser_id: boolean;
  query: boolean;
  format: boolean;
  date_range: boolean;
  platform: boolean;
  political: boolean;
}

export interface GoogleAdsSearchResponse {
  region: string;
  total_results: number | null;
  returned_results: number;
  next_page_token: string | null;
  filters_applied: GoogleAdsFiltersApplied;
  creatives: GoogleAdsCreative[];
}

/** One advertiser (or bare domain) row from an advertiser search. */
export interface GoogleAdsAdvertiserRow {
  advertiser_id: string | null;
  name: string | null;
  region: string | null;
  domain: string | null;
  verified: boolean | null;
  ads_count: number | null;
  details_link: string | null;
  /** `fuzzy` only: 0-1 closeness to the query. */
  similarity: number | null;
  /** `fuzzy` only: the variant (or look-alike domain) that surfaced this row. */
  matched_query: string | null;
}

export interface GoogleAdsAdvertisersResponse {
  query: string;
  region: string;
  country: string | null;
  fuzzy: boolean;
  /** `fuzzy` only: the query variants that were searched. */
  variants: string[];
  /** `fuzzy` only: the variants whose lookup failed. */
  variants_failed: string[];
  /** Pages the domain rows (pass back as `cursor`); advertisers do not page. */
  next_page_token: string | null;
  advertisers: GoogleAdsAdvertiserRow[];
}

export interface GoogleAdsAdvertiserResponse {
  advertiser_id: string;
  advertiser_name: string | null;
  region: string;
  verified: boolean | null;
  ads_count: number | null;
  currency: string | null;
  spend: number | null;
  start_date: string | null;
  end_date: string | null;
  details_link: string | null;
  /** Share of disclosed spend by creative format. */
  ad_mix: Array<{ format: GoogleAdsFormat | null; share: number | null; spend: number | null }>;
  /** Disclosed spend per day of the window; `date` is YYYYMMDD. */
  spend_by_date: Array<{ date: string | null; share: number | null; spend: number | null }>;
}

export interface GoogleAdsCreativeResponse {
  creative_id: string | null;
  advertiser_id: string | null;
  advertiser_name: string | null;
  target_domain: string | null;
  region: string;
  format: GoogleAdsFormat | null;
  media_url: string | null;
  first_shown_utc: number | null;
  first_shown_at: string | null;
  last_shown_utc: number | null;
  last_shown_at: string | null;
  days_shown: number | null;
  details_link: string | null;
  /** Every rendered size/variant of the creative. */
  variations: Array<{
    media_url: string | null;
    preview_html: string | null;
    width: number | null;
    height: number | null;
  }>;
  /** Political-ad disclosure; only with `political: true`. */
  political: {
    currency: string | null;
    spend: number | null;
    spend_min: number | null;
    spend_max: number | null;
    impressions_min: number | null;
    impressions_max: number | null;
    ads_count: number | null;
    regions: Array<{
      region: string | null;
      currency: string | null;
      spend: number | null;
      ads_count: number | null;
    }>;
  } | null;
}
