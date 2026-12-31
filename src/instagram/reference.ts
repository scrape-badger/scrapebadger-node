/**
 * Instagram hashtag, location, and audio API clients.
 *
 * These endpoints return standalone entities plus their associated media
 * feeds, so they live together in one reference module.
 */

import type { BaseClient } from "../internal/client.js";
import type { Audio, Hashtag, Location, Media, Paginated } from "./types.js";

function mediaFeed(
  client: BaseClient,
  path: string,
  options: { amount?: number; cursor?: string }
): Promise<Paginated<Media>> {
  return client.request<Paginated<Media>>(path, {
    params: { amount: options.amount, cursor: options.cursor },
  });
}

/** Client for Instagram hashtag endpoints. */
export class HashtagsClient {
  private readonly client: BaseClient;

  constructor(client: BaseClient) {
    this.client = client;
  }

  /** Get a hashtag's info (media count, cover). */
  async get(tag: string): Promise<Hashtag> {
    return this.client.request<Hashtag>(`/v1/instagram/hashtags/${tag}`);
  }

  /** Get the top/popular media for a hashtag. */
  async top(
    tag: string,
    options: { amount?: number; cursor?: string } = {}
  ): Promise<Paginated<Media>> {
    return mediaFeed(this.client, `/v1/instagram/hashtags/${tag}/top`, options);
  }

  /** Get the most recent media for a hashtag. */
  async recent(
    tag: string,
    options: { amount?: number; cursor?: string } = {}
  ): Promise<Paginated<Media>> {
    return mediaFeed(this.client, `/v1/instagram/hashtags/${tag}/recent`, options);
  }

  /** Get reels for a hashtag, in one page (`cursor` has no effect). */
  async reels(
    tag: string,
    options: { amount?: number; cursor?: string } = {}
  ): Promise<Paginated<Media>> {
    return mediaFeed(this.client, `/v1/instagram/hashtags/${tag}/reels`, options);
  }
}

/** Client for Instagram location endpoints. */
export class LocationsClient {
  private readonly client: BaseClient;

  constructor(client: BaseClient) {
    this.client = client;
  }

  /** Get a location's info. */
  async get(pk: string): Promise<Location> {
    return this.client.request<Location>(`/v1/instagram/locations/${pk}`);
  }

  /** Get the top/popular media for a location. */
  async top(
    pk: string,
    options: { amount?: number; cursor?: string } = {}
  ): Promise<Paginated<Media>> {
    return mediaFeed(this.client, `/v1/instagram/locations/${pk}/top`, options);
  }

  /** Get the most recent media for a location. */
  async recent(
    pk: string,
    options: { amount?: number; cursor?: string } = {}
  ): Promise<Paginated<Media>> {
    return mediaFeed(this.client, `/v1/instagram/locations/${pk}/recent`, options);
  }

  /**
   * Search the places near a point. They have no `pk`: the one the other location
   * methods take is `location.pk` of a post. For a name, Instagram answers with an
   * empty list at present.
   */
  async search(near: string | { lat: number; lng: number }): Promise<Paginated<Location>> {
    return this.client.request<Paginated<Location>>("/v1/instagram/locations/search", {
      params: typeof near === "string" ? { query: near } : { lat: near.lat, lng: near.lng },
    });
  }
}

/** Client for Instagram audio/music endpoints. */
export class AudioClient {
  private readonly client: BaseClient;

  constructor(client: BaseClient) {
    this.client = client;
  }

  /** Get an audio track's info. */
  async get(audioId: string): Promise<Audio> {
    return this.client.request<Audio>(`/v1/instagram/audio/${audioId}`);
  }

  /** Get media that use an audio track (`amount` has no effect). */
  async media(
    audioId: string,
    options: { amount?: number; cursor?: string } = {}
  ): Promise<Paginated<Media>> {
    return mediaFeed(this.client, `/v1/instagram/audio/${audioId}/media`, options);
  }

  /**
   * Get currently-trending audio tracks. `product` is where the audio is used:
   * "feed_post" (default), "music_in_feed" or "story_camera_clips_v2".
   */
  async trending(options: { product?: string } = {}): Promise<Paginated<Audio>> {
    return this.client.request<Paginated<Audio>>("/v1/instagram/audio/trending", {
      params: { product: options.product },
    });
  }
}
