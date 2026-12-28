import { describe, it, expect, vi, afterEach } from "vitest";
import { ScrapeBadger } from "../src/client.js";

afterEach(() => vi.unstubAllGlobals());
function client() {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ok:true,status:200,
    headers:{get:()=>"application/json"},json:async()=>({}),text:async()=>"{}"}));
  return new ScrapeBadger({apiKey:"test-key",maxRetries:0});
}
describe("TikTok guest continuations", () => {
  it.each(["followers", "following", "liked", "reposts"] as const)("forwards %s cursor", async (method) => {
    await client().tiktok.users[method]("tiktok", {cursor:"tw1_test"});
    const url = new URL(String(vi.mocked(fetch).mock.calls[0][0]));
    expect(url.pathname).toBe(`/v1/tiktok/users/tiktok/${method}`);
    expect(url.searchParams.get("cursor")).toBe("tw1_test");
  });
  it("omits historical window by default", async () => {
    await client().tiktok.trending.songs();
    const url = new URL(String(vi.mocked(fetch).mock.calls[0][0]));
    expect(url.searchParams.has("period")).toBe(false);
  });
});

describe("TikTok source param", () => {
  it("forwards source=web on hashtag videos", async () => {
    await client().tiktok.hashtags.videos("capcut", { source: "web" });
    const url = new URL(String(vi.mocked(fetch).mock.calls[0][0]));
    expect(url.pathname).toBe("/v1/tiktok/hashtags/capcut/videos");
    expect(url.searchParams.get("source")).toBe("web");
  });
  it("forwards source=web on music videos", async () => {
    await client().tiktok.music.videos("123", { source: "web" });
    const url = new URL(String(vi.mocked(fetch).mock.calls[0][0]));
    expect(url.pathname).toBe("/v1/tiktok/music/123/videos");
    expect(url.searchParams.get("source")).toBe("web");
  });
  it("omits source by default on hashtag videos", async () => {
    await client().tiktok.hashtags.videos("capcut");
    const url = new URL(String(vi.mocked(fetch).mock.calls[0][0]));
    expect(url.searchParams.has("source")).toBe(false);
  });
});

describe("TikTok video by URL and new hashtag videos", () => {
  it("sends the video link", async () => {
    await client().tiktok.videos.byUrl("https://vm.tiktok.com/abc/");
    const url = new URL(String(vi.mocked(fetch).mock.calls[0][0]));
    expect(url.pathname).toBe("/v1/tiktok/videos/by_url");
    expect(url.searchParams.get("url")).toBe("https://vm.tiktok.com/abc/");
  });
  it("polls a hashtag from a cursor", async () => {
    await client().tiktok.hashtags.newVideos("cooking", { withinHours: 24, cursor: "hn1_x" });
    const url = new URL(String(vi.mocked(fetch).mock.calls[0][0]));
    expect(url.pathname).toBe("/v1/tiktok/hashtags/cooking/videos/new");
    expect(url.searchParams.get("within_hours")).toBe("24");
    expect(url.searchParams.get("cursor")).toBe("hn1_x");
  });
});
