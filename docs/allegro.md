# Allegro

Use an authenticated `client` with the `allegro` scope. The default market is Poland (`pl`, PLN). The other values are Czechia (`cz`, CZK), Slovakia (`sk`, EUR) and Hungary (`hu`, HUF). Keep the market consistent as you follow results. The same product can have a different representative offer in each market.

## Resolve a product and filter its reviews

Run this example in an async function. Use the string IDs in the unfiltered review page's `features` array to choose a feature. Each product has its own set. A sentiment filter requires a feature ID. The supported sentiments are `positive`, `neutral` and `negative`.

```typescript
const productId = "3a7c61de-9af0-4d0d-b4b3-17c21650e362";
const offer = await client.allegro.getRepresentativeOffer(productId, { market: "cz" });
const page = await client.allegro.listProductReviews(productId, {
  market: "cz", sort: "newest", feature_id: "462896272225866911", sentiment: "positive",
});
console.log(offer.url, page.total_results);
```

A missing representative offer returns HTTP 404. Review pages keep the original text and translation separate. Highlight offsets in `feature_mentions` may be absent from translated reviews.

## Methods on `client.allegro`

| Method | Input |
|---|---|
| `searchOffers` | Search text in `query` |
| `getSuggestions` | Partial text in `query` |
| `browseCategory` | Category slug with its numeric suffix |
| `getRepresentativeOffer` | Product UUID |
| `getProductOffers` | Localized product slug including the UUID |
| `getOffer` | Numeric offer ID |
| `getProductReviews` | Numeric offer ID for the review sample |
| `listProductReviews` | Product UUID for paginated reviews |
| `getSellerShop` | Seller login for the seller ID and localized shop tabs |
| `getSellerSummary` | Seller login |
| `getSellerOffers` | Seller login |
| `listSellerRatings` | Numeric seller ID |

Pass identifiers as strings. For paginated operations, start at page 1 and follow `next_page` until it is null. A failed storefront request does not establish that there are zero offers.

[Endpoint reference and pricing](https://docs.scrapebadger.com/allegro/overview)
