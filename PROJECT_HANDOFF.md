# That's So You — planning handoff

Saved November 21, 2026. Work is paused at the user's request. This document preserves planning from the conversation; it is not an implementation or a finalized business plan.

## Current state

- Before this handoff, the repository contained only `AGENTS.md`. No website, product catalog, importer, checker, application dependencies, or test suite has been built.
- No actual product records have been collected or verified. No retailer/feed access has been approved or connected.
- The user requested planning before implementation and wants to proceed one stage at a time, with beginner-friendly explanations and preservation of existing features.
- Latest instruction: preserve progress only; do not conduct research, build features, or change functionality. Resume development only when requested.

## Business direction

That's So You is an online clothing discovery and comparison platform. Bring retailer offers together so shoppers can search by style, size, budget, color, and materials and compare price, brand, ratings, and shipping when reliable information is available. Potential later features include saved preferences, affordable alternatives, sale alerts, and price-drop notifications.

The attached Business Model Canvas is a developing plan, not a finalized specification. It emphasizes budget-conscious young adults and college students ages 18–24, size-conscious shoppers, and style/material-conscious shoppers. Planned partners include retailers, product-data providers, affiliate networks, creators/student promoters, and hosting providers. Proposed revenue includes affiliate commissions and sponsored content, with a free basic service. Potential channels include the website, social media, SEO, student communities, and email.

## Priority and scope

The first priority is a large list of **100–150 real clothing products** from multiple real retailers, followed by a Product Feed Quality Checker that helps organize and maintain that information. Fictional products must not replace the real catalog. Deliberately flawed test records belong in a separate test dataset.

A suggested working allocation (not a finalized requirement) is 125 distinct retailer offers across about five retailers: 30 tops/T-shirts, 25 jeans/trousers, 20 dresses/skirts, 20 sweaters/hoodies, 15 activewear items, and 15 jackets. Include diverse brands, styles, sizes, colors, materials, and price ranges, with overlapping categories for comparisons. Smaller batches may test the collection process but must not become the catalog limit.

## Proposed catalog structure

Start with a spreadsheet or permitted CSV exports; a database or API is not required initially. Suggested connected tables/tabs:

1. **Retailers and sources:** retailer/source IDs, source method and reference, permission status, allowed uses, terms, costs, refresh requirements.
2. **Product offers:** internal ID, retailer product ID, retailer, brand, exact product name, category/subcategory, description, materials, style tags, canonical product URL, separate affiliate URL, permitted image reference.
3. **Variants:** offer/variant IDs, original size label and size system, color, current price and currency, optional regular price, availability, price-observation timestamp, availability-observation timestamp.
4. **Checks and shipping:** validation issues/status, source file/page, collection method, import time, source update time when supplied, last link-check time/result, shipping policy/source, destination assumptions, known costs/thresholds/conditions and observation date.

One retailer's product counts as one offer; its size/color combinations are variants. Similar items from different retailers remain separate offers unless identity is established. Preserve original size labels; equivalent labels do not prove equivalent fit. Availability must be known per size/color combination, not inferred from separate lists. Unknown shipping is not free, missing stock is not in stock, and missing materials must not be invented. Import time is not price-verification time.

## Proposed checker behavior

- Validate required identifiers, retailer, product name, category, price/currency, and observation dates.
- Detect invalid prices, duplicate retailer/variant IDs, conflicting records, and suspicious price changes.
- Flag stale prices and availability using source requirements and an agreed freshness policy; no final threshold has been chosen.
- Exclude unavailable variants from active customer results and respect selected-size availability. Treat unknown availability separately.
- Flag missing materials/shipping; do not calculate unsupported totals or imply unsupported filter matches.
- Keep candidate, collected, needs-review, display-eligible, and retired/unavailable states distinct. Preserve rejected records for correction/history.
- Distinguish confirmed missing links from timeouts, access denials, or automated-request blocks. A successful page response alone does not establish purchasability.
- Keep test fixtures separate and verify expected outcomes for missing fields, stale dates, duplicate variants, unavailable sizes, and simulated link failures.

## Sourcing investigation and limits

Prefer permitted retailer exports, approved affiliate product feeds, authorized APIs, or direct retailer agreements. Public visibility alone does not establish rights to reproduce images/descriptions or systematically collect a catalog. Confirm storage/display rights, comparison use, refresh rules, historical-price retention, fees, and access limits before publishing.

Potential networks discussed: Awin, CJ Affiliate, and Rakuten Advertising. Potential retailer candidates discussed: ASOS, Target, Nordstrom, H&M, Old Navy, UNIQLO, an independent retailer, and Etsy clothing sellers. These are **unverified candidates**, not confirmed partners or approved feeds. Network membership does not imply approval for each advertiser or access to variant inventory. Etsy commercial API eligibility and retailer-specific access remain unverified.

Official starting links discussed:

- https://www.awin.com/us/publishers
- https://www.cj.com/publishers
- https://rakutenadvertising.com/affiliate/
- https://partners.target.com/
- https://www.etsy.com/developers/documentation

Attempts to read retailer/network/developer sites from this environment returned gateway `403 Forbidden` tunnel errors. This establishes an access limitation here, not retailer rejection, pricing, or prohibition. Current program terms, retailer participation, feed contents, costs, and permissions could not be verified. The user reported another ChatGPT attempt also failed; its precise failure reason was not supplied. No network configuration changes or partner outreach were performed.

## Draft finances from the canvas

| Item | Amount |
| --- | ---: |
| First-year budget | $9,866 |
| Website and technology | $2,800 |
| Marketing | $1,350 |
| Customer operations | $1,430 |
| Administration and legal | $1,396 |
| Other costs and reserves | $2,890 |
| Projected first-year revenue | $2,300 |

If the entire budget is spent and projected revenue is achieved, spending exceeds revenue by $7,566. These are draft figures, not validated forecasts. Recommended initial target: $0 in paid product-data subscriptions; assess approved exports and manual collection first. This is a recommendation, not a purchased service or approved spending commitment. Reserve technology funds for the wider website and account for recurring verification work. Affiliate revenue assumptions still need support from traffic, conversion, and commission estimates.

## Outstanding decisions for a future session

When the user resumes, use this handoff rather than assuming code or data already exists. Remaining planning items include source/permission verification, retailer selection, shopping market/currency/shipping assumptions, final catalog template, freshness and eligibility rules, and collection of the 100–150 real products. U.S./USD and a consistent shipping destination were suggested defaults but not finalized. Python for the checker and Next.js/TypeScript for a later website were suggestions only; no technology stack has been selected or installed for this project.

The original canvas image and full conversation are not embedded in this file. This is a substantive handoff summary, not a verbatim archive. Keep the original screenshot separately if the team needs its visual layout and individual task assignments.
