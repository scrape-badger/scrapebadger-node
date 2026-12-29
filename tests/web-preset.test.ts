import { describe, it, expect, vi } from "vitest";
import { WebClient } from "../src/web/client.js";

function web(answer: unknown) {
  const request = vi.fn().mockResolvedValue(answer);
  return { client: new WebClient({ request } as any), request };
}

describe("web presets", () => {
  it("sends the new options under their wire names", async () => {
    const { client, request } = web({ success: true });
    await client.scrape("https://a.test", {
      waitUntil: "networkidle",
      followRedirects: false,
      blockDetection: false,
      preset: "off",
    });
    expect(request).toHaveBeenCalledWith("/v1/web/scrape", {
      method: "POST",
      body: {
        url: "https://a.test",
        wait_until: "networkidle",
        follow_redirects: false,
        block_detection: false,
        preset: "off",
      },
    });
  });

  it("looks a host up", async () => {
    const answer = {
      host: "www.a.test",
      mode: "none",
      locked: [],
      preset: null,
      success_rate: null,
      requests: 0,
    };
    const { client, request } = web(answer);
    expect(await client.preset("www.a.test")).toEqual(answer);
    expect(request).toHaveBeenCalledWith("/v1/web/presets/www.a.test");
  });
});
