# Proposed everyday T shirt batch and sourcing research

Saved November 26, 2026, for teammates continuing from [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md).

## Proposed contribution and current status

The student in this chat proposes contributing **10 distinct everyday T-shirt offers under $20 USD each, before tax and shipping, from U.S. stores** toward the team's goal of 100–150 real clothing products. This is an individual proposed batch, not a finalized team decision or confirmed category assignment. Check existing assignments and the latest catalog before collecting to avoid duplicating teammates' work.

**No product records were collected or added to the repository.** Some official shopping pages were viewed as examples of affordability, but no ten-product list, verified variant inventory, or approved catalog was produced. No feed access was obtained, accounts created, stores contacted, purchases made, or application features built.

## Retailers researched and official sources

Official shopping pages showed T-shirt examples below the proposed budget during this research. Prices and promotions can change; these observations do not establish current prices or stock for any specific size and color.

- **Target:** [T-shirt listings](https://www.target.com/s/universal%2Bthread%2Btee), [site terms](https://www.target.com/c/terms-conditions/-/N-4sr7l), and [Target Partners FAQ](https://partners.target.com/faqs). The terms restrict commercial collection of listings/prices and systematic collection or storage outside the limited license. Official search-indexed FAQ text described an approval-based affiliate program through Impact; opening the FAQ directly returned only a JavaScript requirement. Project eligibility, feed access, permitted fields, and comparison-site use remain unverified.
- **H&M:** [U.S. T-shirt listings](https://www2.hm.com/en_us/women/products/tops/t-shirts.html) and [U.S. terms of use](https://www2.hm.com/en_us/customer-service/terms-link.html). The terms describe content as intended for personal, noncommercial use and restrict reproduction and distribution. No authorized U.S. product feed/API or project-specific reuse permission was confirmed.
- **Old Navy:** [Example T-shirt page](https://oldnavy.gap.com/browse/product.do?pid=5443381620503), [site terms](https://oldnavy.gap.com/customerService/info.do?cid=3319), and [affiliate FAQ](https://oldnavy.gap.com/customerService/info.do?cid=3001). The terms limit copying to personal use. The FAQ describes a free, approval-based Impact affiliate program, but says affiliates should use supplied links rather than include specific product information. Catalog permissions would need separate clarification.

The terms, Old Navy FAQ, and [Impact catalog documentation](https://help.impact.com/partner/what-would-you-like-to-learn-about/platform-features/marketing-content/product-marketplace-and-catalogs/download-product-catalogs-as-a-partner) were readable when checked on November 26, 2026; Target's FAQ had the limitation noted above. Impact supports catalog downloads through its platform, FTP, or API. This capability does not establish that any researched retailer will provide this team a feed or authorize its intended use.

## Unresolved sourcing questions

The scope of permission for a limited classroom research list remains unresolved; this research does **not** establish that classroom research is definitely prohibited. Permission to collect a research list and permission to publish a commercial comparison catalog should be checked separately.

Before collecting or publishing, establish the permitted collection method, storage and display rights, image/description rights, comparison use, refresh requirements, historical-price retention, access limits, fees, and whether size–color stock is supplied. Affiliate membership alone does not answer these questions.

Suggested next step: check for an existing instructor/team-authorized export or dataset of real products and its permitted uses. Otherwise, identify an explicitly permitted retailer data route. Retailer selection and collection remain unfinished.

## Suggested catalog fields

Follow the handoff's four connected spreadsheet tabs, linking records with source, offer, and variant IDs:

1. **Sources:** retailer/source IDs, method, source and terms links, permission status, allowed uses, costs, refresh requirements.
2. **Products:** internal offer ID, retailer product ID, retailer, brand, exact name, category/subcategory, permitted description, materials, style tags, canonical product URL, separate affiliate URL, permitted image reference.
3. **Variants:** offer/variant IDs, original size label and size system, color, current price/currency, optional regular price, availability, separate price and availability observation timestamps including timezone.
4. **Checks and shipping:** issues/status, source page/file, collector and collection method, import time, source update time if supplied, last link-check time/result, shipping policy/source, destination assumptions, costs/thresholds/conditions, observation date.

Use **Unknown** for missing text or availability, with a reason. Leave missing numeric/date fields blank and explain them in the issues field; never use zero as an unknown price. Do not invent materials, treat unknown shipping as free, infer stock from size menus, or equate different retailers' size labels. Leave image/affiliate fields empty until permitted or supplied. Import time is not price-verification time.

Count one retailer product as one offer; its size/color combinations are variants. Check each combination separately. Keep candidate, collected, needs-review, display-eligible, and retired/unavailable states distinct. Flag incomplete records for review, prevent unsupported filter claims, and distinguish blocked/timed-out links from confirmed missing pages. Intentionally flawed test data belongs outside the real catalog.
