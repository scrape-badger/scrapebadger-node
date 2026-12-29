import { afterEach, expect, it, vi } from "vitest";
import { ScrapeBadger } from "../src/client.js";

afterEach(() => vi.unstubAllGlobals());

it.each(["getFollowerIds", "getFollowingIds"] as const)("%s returns the ids and the cursor", async (method) => {
  const body = { data: { user_ids: ["1700000000000000001", "12"] }, next_cursor: "1800000000000000001" };
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } })));
  const page = await new ScrapeBadger({ apiKey: "test" }).twitter.users[method]("nasa");
  expect(page).toEqual({ ids: ["1700000000000000001", "12"], next_cursor: "1800000000000000001" });
});
