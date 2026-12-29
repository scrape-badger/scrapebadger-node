/**
 * ScrapeBadger Node.js SDK
 *
 * A TypeScript/JavaScript client library for the ScrapeBadger API.
 *
 * @packageDocumentation
 * @module scrapebadger
 *
 * @example
 * ```typescript
 * import { ScrapeBadger, collectAll } from "scrapebadger";
 *
 * const client = new ScrapeBadger({ apiKey: "your-api-key" });
 *
 * // Get a single tweet
 * const tweet = await client.twitter.tweets.getById("1234567890");
 * console.log(tweet.text);
 *
 * // Get a user profile
 * const user = await client.twitter.users.getByUsername("elonmusk");
 * console.log(`${user.name} has ${user.followers_count} followers`);
 *
 * // Search tweets with automatic pagination
 * for await (const tweet of client.twitter.tweets.searchAll("python")) {
 *   console.log(tweet.text);
 * }
 *
 * // Collect all results into an array
 * const tweets = await collectAll(
 *   client.twitter.tweets.searchAll("python", { maxItems: 100 })
 * );
 * ```
 */

// Main client
export { ScrapeBadger } from "./client.js";

// Configuration types
export type { ScrapeBadgerConfig, ResolvedConfig } from "./internal/config.js";

// Exceptions
export {
  ScrapeBadgerError,
  AuthenticationError,
  RateLimitError,
  NotFoundError,
  ValidationError,
  BlockedError,
  DedicatedAPIRequiredError,
  ServerError,
  TimeoutError,
  InsufficientCreditsError,
  AccountRestrictedError,
  PermissionDeniedError,
  IPNotAllowedError,
  ConflictError,
  WebSocketStreamError,
} from "./internal/exceptions.js";
export type { BlockKind, BlockingCaptcha } from "./internal/exceptions.js";

// Pagination utilities
export type {
  PaginatedResponse,
  PaginationOptions,
  IteratorOptions,
} from "./internal/pagination.js";
export { collectAll } from "./internal/pagination.js";

// Re-export Twitter module
export * from "./twitter/index.js";

// Re-export Web module
export * from "./web/index.js";

// Re-export Vinted module
export * from "./vinted/index.js";

// Re-export agent platform module — quotes, feedback, async requests, batches
export * from "./agent/index.js";

// Webhooks — verify and parse what ScrapeBadger POSTs to your callback URL.
// (The Twitter module re-exports the same verifyWebhookSignature.)
export { verifyWebhookSignature, parseWebhookEvent } from "./webhooks/index.js";
export type {
  WebhookEvent,
  VerifyWebhookSignatureOptions,
  RawWebhookBody,
} from "./webhooks/index.js";

// Account types — webhook secret and delivery log
export type {
  WebhookSecret,
  WebhookDelivery,
  WebhookDeliveries,
  WebhookDeliveriesOptions,
} from "./account/types.js";

// Re-export Reddit module
export * from "./reddit/index.js";

// Re-export Instagram module
export * from "./instagram/index.js";

// Re-export Redfin module — RedfinClient + Redfin*-prefixed types
export * from "./apartments/index.js";
export * from "./redfin/index.js";

// Re-export Amazon module — AmazonClient + Amazon*-prefixed sub-clients and types
export * from "./amazon/index.js";

// Re-export Shopee module — ShopeeClient + Shopee*-prefixed sub-clients and types
export * from "./shopee/index.js";

// Re-export TikTok module — TikTokClient + TikTok*-prefixed sub-clients and types
export * from "./tiktok/index.js";

// Re-export eBay module — EbayClient + Ebay*-prefixed sub-clients and types
export * from "./ebay/index.js";

// Re-export Walmart module — WalmartClient + Walmart*-prefixed sub-clients and types
export * from "./walmart/index.js";

// Re-export Gumtree module — GumtreeClient + Gumtree*-prefixed types
export * from "./gumtree/index.js";

// Re-export DuckDuckGo module — DuckDuckGoClient + DuckDuckGo*-prefixed sub-clients and types
export * from "./duckduckgo/index.js";

// Re-export Bing module — BingClient + Bing*-prefixed sub-clients and types
export * from "./bing/index.js";

// Re-export Baidu module — BaiduClient + Baidu*-prefixed types
export * from "./baidu/index.js";

// Re-export Naver module — NaverClient + Naver*-prefixed sub-clients and types
export * from "./naver/index.js";

// Re-export Yahoo module — YahooClient + Yahoo*-prefixed sub-clients and types
export * from "./yahoo/index.js";

// Re-export Yandex module — YandexClient + Yandex*-prefixed sub-clients and types
export * from "./yandex/index.js";

// Re-export YouTube module — YoutubeClient + Youtube*-prefixed sub-clients and types
export * from "./youtube/index.js";
export * from "./realtor/index.js";
export * from "./zillow/index.js";

// Re-export Immobiliare module — ImmobiliareClient + Immobiliare*-prefixed types
export * from "./immobiliare/index.js";

// Re-export LoopNet module — LoopNetClient + LoopNet*-prefixed types
export * from "./loopnet/index.js";

// Re-export Depop module — DepopClient + Depop*-prefixed types
export * from "./depop/index.js";

// Re-export Wallapop module — WallapopClient + Wallapop*-prefixed types
export * from "./wallapop/index.js";

// Re-export LinkedIn module — LinkedInClient + LinkedIn*-prefixed types
export * from "./linkedin/index.js";

// Re-export ChatGPT module — ChatGPTClient + ChatGPT*-prefixed sub-clients and types
export * from "./chatgpt/index.js";

// Re-export Gemini module — GeminiClient + Gemini*-prefixed sub-clients and types
export * from "./gemini/index.js";

// Re-export Leboncoin module — LeboncoinClient + Leboncoin*-prefixed sub-clients and types
export * from "./leboncoin/index.js";

// Re-export Google module — GoogleClient is exposed directly; sub-clients
// are aliased with a Google* prefix to avoid collisions with other modules
// (e.g. Twitter also has a TrendsClient).
export {
  GoogleClient,
  SearchClient as GoogleSearchClient,
  MapsClient as GoogleMapsClient,
  NewsClient as GoogleNewsClient,
  HotelsClient as GoogleHotelsClient,
  TrendsClient as GoogleTrendsClient,
  JobsClient as GoogleJobsClient,
  ShoppingClient as GoogleShoppingClient,
  PatentsClient as GooglePatentsClient,
  ScholarClient as GoogleScholarClient,
  AutocompleteClient as GoogleAutocompleteClient,
  ImagesClient as GoogleImagesClient,
  VideosClient as GoogleVideosClient,
  FinanceClient as GoogleFinanceClient,
  AiModeClient as GoogleAiModeClient,
  LensClient as GoogleLensClient,
  ShortsClient as GoogleShortsClient,
  FlightsClient as GoogleFlightsClient,
  ProductsClient as GoogleProductsClient,
  AdsClient as GoogleAdsClient,
} from "./google/index.js";
export type {
  AiListItem,
  AiModeLocation,
  AiModeResponse,
  AiModeSearchParams,
  AiReference,
  AiTableRow,
  AiTextBlock,
  AutocompleteParams,
  FinanceQuoteParams,
  FlightsBookingOptionsParams,
  FlightsLeg,
  FlightsSearchParams,
  FlightsSortBy,
  FlightsStopsFilter,
  FlightsTravelClass,
  FlightsTripType,
  GoogleAdsAdvertiserParams,
  GoogleAdsAdvertiserResponse,
  GoogleAdsAdvertiserRow,
  GoogleAdsAdvertisersParams,
  GoogleAdsAdvertisersResponse,
  GoogleAdsCreative,
  GoogleAdsCreativeParams,
  GoogleAdsCreativeResponse,
  GoogleAdsFiltersApplied,
  GoogleAdsFormat,
  GoogleAdsSearchParams,
  GoogleAdsSearchResponse,
  GoogleLightOrganicResult,
  GoogleLightPagination,
  GoogleLightResponse,
  GoogleLightSearchInformation,
  GoogleLightSearchMetadata,
  GoogleLightSearchParameters,
  GoogleResolveAllOptions,
  GoogleResolvedItem,
  GoogleResolveItem,
  GoogleResolveParams,
  GoogleResolveResponse,
  GoogleResponse,
  GoogleSearchParams,
  HotelsDetailsParams,
  HotelsSearchParams,
  ImagesSearchParams,
  JobsSearchParams,
  LensSearchParams,
  MapsPhotosParams,
  MapsPlaceParams,
  MapsPostsParams,
  MapsReviewsParams,
  MapsSearchParams,
  NewsSearchParams,
  NewsTopicsParams,
  NewsTrendingParams,
  PatentsDetailParams,
  PatentsSearchParams,
  ProductsDetailParams,
  ScholarAuthorCitationParams,
  ScholarAuthorParams,
  ScholarCiteParams,
  ScholarProfilesParams,
  ScholarSearchParams,
  ShoppingOffersParams,
  ShoppingSearchParams,
  ShortsSearchParams,
  TrendsAutocompleteParams,
  TrendsInterestParams,
  TrendsRegionsParams,
  TrendsRelatedParams,
  TrendsTrendingParams,
  VideosSearchParams,
} from "./google/index.js";
