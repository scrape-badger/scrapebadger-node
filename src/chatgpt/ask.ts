/**
 * ChatGPT Ask API client.
 *
 * Sends a prompt to the real chatgpt.com and returns the answer as structured
 * JSON, including the web sources ChatGPT cited.
 */

import type { BaseClient } from "../internal/client.js";
import type { ChatGPTAskParams, ChatGPTAskResponse } from "./types.js";

/**
 * Client for the ChatGPT ask endpoint.
 *
 * @example
 * ```typescript
 * const client = new ScrapeBadger({ apiKey: "key" });
 *
 * const result = await client.chatgpt.ask.ask({
 *   prompt: "best running shoes 2026",
 * });
 * console.log(result.answer);
 * for (const citation of result.citations) {
 *   console.log(`${citation.domain}: ${citation.url}`);
 * }
 * ```
 */
export class AskClient {
  private readonly client: BaseClient;

  constructor(client: BaseClient) {
    this.client = client;
  }

  /**
   * Ask ChatGPT a question and get the answer with its sources.
   *
   * Typical latency is 20-25s ungrounded, 30-70s with web search.
   *
   * @param params - Ask parameters.
   * @param params.prompt - The prompt to send (max 4096 characters).
   * @param params.country - ISO-3166 alpha-2 egress country (default: "US").
   * @param params.web_search - "auto", "force", or "off" (default: "auto").
   * @param params.image_url - Public image URL to attach; ChatGPT answers about
   *   the picture. It will NOT generate one — anonymous chatgpt.com requires a login
   *   for that. Allow 90-150s for an image ask.
   * @param params.image_base64 - The image itself, base64-encoded, instead of
   *   `image_url`.
   * @returns The answer, its citations, and the full retrieved search set.
   * @throws Error - If both `image_url` and `image_base64` are given.
   *
   * @example
   * ```typescript
   * const result = await client.chatgpt.ask.ask({
   *   prompt: "what is the best CRM for a 10-person startup?",
   *   country: "GB",
   *   web_search: "force",
   * });
   * console.log(result.web_search_triggered, result.model);
   * for (const source of result.search_results) {
   *   console.log(`${source.cited ? "*" : " "} ${source.url}`);
   * }
   * ```
   */
  async ask(params: ChatGPTAskParams): Promise<ChatGPTAskResponse> {
    if (params.image_url && params.image_base64) {
      throw new Error("provide at most one of image_url or image_base64");
    }
    if (params.image_base64 !== undefined) {
      return this.client.request<ChatGPTAskResponse>("/v1/chatgpt/ask", {
        method: "POST",
        body: {
          prompt: params.prompt,
          country: params.country,
          web_search: params.web_search,
          image_base64: params.image_base64,
        },
      });
    }
    return this.client.request<ChatGPTAskResponse>("/v1/chatgpt/ask", {
      params: {
        prompt: params.prompt,
        country: params.country,
        web_search: params.web_search,
        image_url: params.image_url,
      },
    });
  }
}
