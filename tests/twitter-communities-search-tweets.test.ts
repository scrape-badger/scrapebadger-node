import { afterEach, describe, expect, it, vi } from "vitest";
import { ScrapeBadger } from "../src/client.js";
import type { CommunitySearchTweetType, CommunityTweet } from "../src/twitter/index.js";

afterEach(() => vi.unstubAllGlobals());

const tweet = (id: string, communityId: string | null, communityName: string | null) => ({
  id,
  text: `tweet ${id}`,
  username: "someone",
  community_id: communityId,
  community_name: communityName,
});

function stubPages(...pages: unknown[]) {
  const queue = [...pages];
  const fetch = vi.fn(
    async () =>
      new Response(JSON.stringify(queue.shift()), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

const urlOf = (fetch: ReturnType<typeof stubPages>, call = 0) =>
  new URL(String(fetch.mock.calls[call]![0]));

// SCR-756: GET /v1/twitter/communities/search_tweets, the Top and Latest tabs of
// X's community search page. Each tweet names the community it was posted in.
describe("twitter.communities.searchTweetsAcrossCommunities", () => {
  it("returns tweets with their community and the next cursor", async () => {
    stubPages({
      data: [tweet("1", "100", "Python"), tweet("2", null, null)],
      next_cursor: "NEXT",
    });
    const client = new ScrapeBadger({ apiKey: "test-api-key", maxRetries: 0 });

    const page = await client.twitter.communities.searchTweetsAcrossCommunities("python");

    const rows: CommunityTweet[] = page.data;
    expect(rows.map((t) => [t.id, t.community_id, t.community_name])).toEqual([
      ["1", "100", "Python"],
      ["2", null, null],
    ]);
    expect(rows[0]!.text).toBe("tweet 1");
    expect(page.nextCursor).toBe("NEXT");
  });

  it("asks for the Top tab and 20 tweets by default, on the endpoint's path", async () => {
    const fetch = stubPages({ data: [] });
    const client = new ScrapeBadger({ apiKey: "test-api-key", maxRetries: 0 });

    await client.twitter.communities.searchTweetsAcrossCommunities("web 3");

    const url = urlOf(fetch);
    expect(url.pathname).toBe("/v1/twitter/communities/search_tweets");
    expect(url.searchParams.get("query")).toBe("web 3");
    expect(url.searchParams.get("tweet_type")).toBe("Top");
    expect(url.searchParams.get("count")).toBe("20");
    expect(url.searchParams.has("cursor")).toBe(false);
  });

  it("sends the Latest tab, the count and the cursor unchanged", async () => {
    const fetch = stubPages({ data: null });
    const client = new ScrapeBadger({ apiKey: "test-api-key", maxRetries: 0 });
    const tab: CommunitySearchTweetType = "Latest";

    const page = await client.twitter.communities.searchTweetsAcrossCommunities("web 3", {
      tweetType: tab,
      count: 40,
      cursor: "DAAHCgAB_cursor==",
    });

    const url = urlOf(fetch);
    expect(url.searchParams.get("tweet_type")).toBe("Latest");
    expect(url.searchParams.get("count")).toBe("40");
    expect(url.searchParams.get("cursor")).toBe("DAAHCgAB_cursor==");
    expect(page.data).toEqual([]);
  });
});

describe("twitter.communities.searchTweetsAcrossCommunitiesAll", () => {
  it("pages with the cursor, keeps the tab and stops at maxItems", async () => {
    const fetch = stubPages(
      { data: [tweet("1", "100", "Python"), tweet("2", "100", "Python")], next_cursor: "P2" },
      { data: [tweet("3", "200", "PyData"), tweet("4", "200", "PyData")], next_cursor: null }
    );
    const client = new ScrapeBadger({ apiKey: "test-api-key", maxRetries: 0 });

    const got: Array<[string, string | null]> = [];
    for await (const t of client.twitter.communities.searchTweetsAcrossCommunitiesAll("python", {
      tweetType: "Latest",
      maxItems: 3,
    })) {
      got.push([t.id, t.community_id]);
    }

    expect(got).toEqual([
      ["1", "100"],
      ["2", "100"],
      ["3", "200"],
    ]);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(urlOf(fetch, 0).searchParams.get("tweet_type")).toBe("Latest");
    expect(urlOf(fetch, 0).searchParams.has("cursor")).toBe(false);
    expect(urlOf(fetch, 1).searchParams.get("cursor")).toBe("P2");
    expect(urlOf(fetch, 1).searchParams.get("tweet_type")).toBe("Latest");
    expect(urlOf(fetch, 1).pathname).toBe("/v1/twitter/communities/search_tweets");
  });
});
