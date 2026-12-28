/**
 * TikTok Hashtags API client.
 *
 * Provides hashtag/challenge detail and the videos tagged with a hashtag.
 */

import type { BaseClient } from "../internal/client.js";
import type {
  TikTokHashtagParams,
  TikTokListVideosParams,
  TikTokNewHashtagVideosParams,
  HashtagNewVideosResponse,
  HashtagResponse,
  VideoListResponse,
} from "./types.js";

/**
 * Client for TikTok hashtag endpoints (detail, videos, new videos).
 *
 * @example
 * ```typescript
 * const client = new ScrapeBadger({ apiKey: "key" });
 *
 * const tag = await client.tiktok.hashtags.get("fyp");
 * const videos = await client.tiktok.hashtags.videos("fyp");
 * ```
 */
export class HashtagsClient {
  private readonly client: BaseClient;

  constructor(client: BaseClient) {
    this.client = client;
  }

  /**
   * Get TikTok hashtag/challenge detail.
   *
   * @param name - The hashtag name (without the leading '#').
   * @param options - Optional parameters (region).
   * @returns The hashtag detail response.
   * @throws NotFoundError - If the hashtag doesn't exist.
   */
  async get(name: string, options: TikTokHashtagParams = {}): Promise<HashtagResponse> {
    return this.client.request<HashtagResponse>(`/v1/tiktok/hashtags/${name}`, {
      params: { region: options.region },
    });
  }

  /**
   * Get videos tagged with a TikTok hashtag.
   *
   * @param name - The hashtag name (without the leading '#').
   * @param options - Optional parameters (region, count, cursor, source).
   * @returns A cursor-paginated list of videos.
   */
  async videos(name: string, options: TikTokListVideosParams = {}): Promise<VideoListResponse> {
    return this.client.request<VideoListResponse>(`/v1/tiktok/hashtags/${name}/videos`, {
      params: {
        region: options.region,
        count: options.count,
        cursor: options.cursor,
        source: options.source,
      },
    });
  }

  /**
   * Poll a TikTok hashtag for videos that earlier polls did not return.
   *
   * TikTok has no list of a hashtag by date: this reads its newest videos and
   * returns the ones that are new to you, not every new video.
   *
   * @param name - The hashtag name (without the leading '#').
   * @param options - Optional parameters (region, withinHours, cursor).
   * @returns The new videos (possibly none) and the cursor for the next poll.
   *
   * @example
   * ```typescript
   * const first = await client.tiktok.hashtags.newVideos("cooking");
   * // later
   * const next = await client.tiktok.hashtags.newVideos("cooking", { cursor: first.next_cursor });
   * ```
   */
  async newVideos(
    name: string,
    options: TikTokNewHashtagVideosParams = {}
  ): Promise<HashtagNewVideosResponse> {
    return this.client.request<HashtagNewVideosResponse>(
      `/v1/tiktok/hashtags/${name}/videos/new`,
      {
        params: {
          region: options.region,
          within_hours: options.withinHours,
          cursor: options.cursor,
        },
      }
    );
  }
}
