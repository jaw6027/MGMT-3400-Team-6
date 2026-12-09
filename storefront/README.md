# That's So You storefront

Open the repository’s root `index.html` in a browser. The prototype runs without a server, package install, account, or API key. Use the same browser and launch URL to keep saved pieces and active demo watches. For local development, a static HTTP server at the repository root works too.

## Walkthrough

1. Open **Shop**, expand **Filters** on mobile, and filter for Tops, size M, Cotton, and an item budget of $20. Search and filters combine. **Back to shop** restores the shopper's filters, and **Clear all** starts a new search.
2. Open **Find It for Less** on The Everyday Crew Tee, then choose **Compare both**. The existing test values produce $22.99 and $19.98 before tax to the same demo destination. The $3.01 difference is a sample comparison. Suggested pairs open independently of the shopper's manual comparison selections. For a piece without shipping data, its total remains unknown.
3. Save the $18 sample tee. In **Saved**, set a $15 target and enter $16, then $15 as simulated observations. The second observation crosses the target and shows a local alert. Entering another price below the target does not trigger a new crossing.
4. Open **Deals** to see the verified sale state and budget finds. Open **Discover** for style edits and outfit ideas. **Contact** downloads an unsent message draft. A verified business address can switch it to an email composer.
5. From the footer’s **Team workspace**, open the original Affiliate Revenue Simulator. Set its conversion rate to zero and check that commission reaches zero while sponsorship remains separate.

## Files and sources

- The root `index.html` is the shared entry point. `styles.css` holds the responsive design and `app.js` implements routes, filters, comparisons, saves, alerts, and contact.
- `catalog.js` holds clearly marked samples, researched retailer links, and the entry point for publication-cleared offers.
- [PROJECT_HANDOFF.md](../PROJECT_HANDOFF.md) records the business plan, draft $9,866 budget and $2,300 revenue projection, original filter requirements, and catalog structure. [TSHIRT_BATCH_RESEARCH.md](../TSHIRT_BATCH_RESEARCH.md) documents the under-$20 research and the Target, H&M, and Old Navy starting links.
- The **MGMT 3400 Codex Suggestions & BMC Feedback** workbook summarizes ten interviews, including student, work, family, and fit needs. Its Group 6 recommendations informed size and shipping visibility, discovery, and the watchlist. The original Miro Canvas, venture description, and interview documents were unavailable in this session. The handoff and workbook supplied the review context.
- The separate [Product Feed Quality Checker branch](https://github.com/jaw6027/MGMT-3400-Team-6/tree/product-feed-quality-checker-pr) has a header-only production catalog template, fictional fixtures, and an offline importer for the H&M candidate archive. The archive lacks confirmed currency, size-level stock, observation dates, and publication permission. It has been retained as research context. No archive rows or retailer photography are published in this storefront.
- The $14.99 sample price and $4.99 test shipping come from the team’s fictional catalog fixture. The $18 reference comes from the existing simulator’s illustrative order value. The apparel names and attributes are fictional demonstrations. The other sample cards have unknown prices.
- `assets/hero.webp` and the six garment images were generated using built-in ImageGen. Prompts called for a warm, cream-studio group fashion editorial and a six-cell contact sheet of a cream tee, blue denim, rose blazer, olive midi dress, cream knit, and charcoal trousers. The images depict inspiration and fictional garments.

## Adding real offers and preparing for launch

Supply `retailerCatalog` with offers mapped from the team’s validated catalog at the size/color-variant level. Use a stable ID per displayed listing and include only sizes with current available evidence. Preserve retailer/variant IDs and original size labels in the source of record. Keep production offers and sample records separate.

- Use the same basic fields as sample records, plus `kind: 'retailer'`, `permissionStatus: 'public_display'`, `availability: 'available'`, `linkStatus: 'ok'`, recent ISO timestamps for `availabilityCheckedAt`, `priceCheckedAt`, and `linkCheckedAt`, an HTTPS canonical `url`, and an HTTPS `source.url` with a human-readable `source.label`. Include the retailer's size system in `sizeSystem`. Savings comparisons require matching size systems and an overlapping size label. Optional `image` is a local WebP name without its extension. Only use photos cleared for display.
- Price and shipping fields are integer USD cents. Unknowns are null. Only mark `shippingStatus: 'known'` with a matching `shippingCurrency`, `shippingDestination`, and recent `shippingCheckedAt` for the displayed order scenario. Conditional rates require the applicable destination and thresholds to be resolved before showing a total. Totals exclude tax. Set `returns` from a checked retailer policy.
- Set `regularPrice`, `saleCheckedAt`, and an HTTPS `saleSource` only with evidence for a genuine promotion. Set `saleEndsAt` when known. A promotion with no end timestamp expires in the interface 24 hours after verification. The provisional windows are one day for stock and seven days for pricing and link checks. Agree on retailer-specific freshness and automate checks before launch.
- Confirm feed, image, comparison, and historical retention permissions with each retailer. Add only approved affiliate links under actual agreements. Record commissions independently of sponsorship and label paid placements. Use the team’s simulator to test assumptions.
- Set up a business domain and inbox, hosting, monitoring, and the backend needed for synchronized wishlists and opt-in price alerts. Test accessibility, real shipping and stock scenarios, and customer support flows before public launch.
