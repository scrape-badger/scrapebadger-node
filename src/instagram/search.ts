/**
 * Instagram Search API client.
 *
 * Searches users, hashtags, places, the "top" blended results, reels, and
 * music, plus a lightweight autocomplete/typeahead.
 */

import type { BaseClient } from "../internal/client.js";
import type {
  Audio,
  Hashtag,
  Location,
  Paginated,
  SearchReelsResponse,
  SearchTopResponse,
  UserShort,
} from "./types.js";

/**
 * Client for Instagram search endpoints.
 *
 * @example
 * ```typescript
 * const client = new ScrapeBadger({ apiKey: "key" });
 *
 * const users = await client.instagram.search.users("nike");
 * for (const user of users.items) {
 *   console.log(`@${user.username}: ${user.full_name}`);
 * }
 *
 * const tags = await client.instagram.search.hashtags("running");
 * ```
 */
export class SearchClient {
  private readonly client: BaseClient;

  constructor(client: BaseClient) {
    this.client = client;
  }

  /** Search accounts by name/username. `amount`: most users to return (1-100, default 20). */
  async users(query: string, options: { amount?: number } = {}): Promise<Paginated<UserShort>> {
    return this.client.request<Paginated<UserShort>>("/v1/instagram/search/users", {
      params: { query, amount: options.amount },
    });
  }

  /** Search hashtags. */
  async hashtags(query: string): Promise<Paginated<Hashtag>> {
    return this.client.request<Paginated<Hashtag>>("/v1/instagram/search/hashtags", {
      params: { query },
    });
  }

  /**
   * Search places by name. Instagram answers with an empty list at present. Use
   * `instagram.locations.search({ lat, lng })` for the places near a point.
   */
  async places(query: string): Promise<Paginated<Location>> {
    return this.client.request<Paginated<Location>>("/v1/instagram/search/places", {
      params: { query },
    });
  }

  /** Search reels. Pass the `next_cursor` of an answer as `cursor` to get the next page. */
  async reels(query: string, options: { cursor?: string } = {}): Promise<SearchReelsResponse> {
    return this.client.request<SearchReelsResponse>("/v1/instagram/search/reels", {
      params: { query, cursor: options.cursor },
    });
  }

  /** Search music/audio tracks. */
  async music(query: string): Promise<Paginated<Audio>> {
    return this.client.request<Paginated<Audio>>("/v1/instagram/search/music", {
      params: { query },
    });
  }

  /**
   * Get blended "top" results (users, hashtags, and places). Pass the `cursor`
   * of the previous answer to get the next page.
   */
  async top(query: string, options: { cursor?: string } = {}): Promise<SearchTopResponse> {
    return this.client.request<SearchTopResponse>("/v1/instagram/search/top", {
      params: { query, cursor: options.cursor },
    });
  }

  /** Get typeahead/autocomplete suggestions (mixed entity types). */
  async autocomplete(query: string): Promise<SearchTopResponse> {
    return this.client.request<SearchTopResponse>("/v1/instagram/search/autocomplete", {
      params: { query },
    });
  }
}
