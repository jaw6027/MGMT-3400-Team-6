# That's So You — planning handoff

## Latest checkpoint — December 1, 2026 (America/Los_Angeles)

**Start here. This checkpoint supersedes the historical November 21 status below.**
Work is paused at the user's request after catalog integration and an offline
exploration of 25 actual H&M dataset records. Preserve teammates' contributions,
keep real and fictional data separate, and never invent missing information.
This save task adds documentation and preserves a completed local importer; it
does not build new features, merge branches, or change existing checker behavior.

### What is already shared on GitHub

| Branch | State at checkpoint |
| --- | --- |
| `main` | `21cd014bc34cd0006c75fdae77bc11809f8829b2`: `AGENTS.md`, this handoff's historical version, Anthony's `TSHIRT_BATCH_RESEARCH.md`, and teammate transcript `codex-chat-full.md`. No checker/catalog implementation is merged here. |
| `product-feed-quality-checker-pr` | Previously pushed through `f8cf30e0e6af9a428415c2ec847bbc5520cfd726`: original checker (`832c094`), fictional tests (`7bab692`), full catalog/checker templates, metadata-preserving integration, progress counts and guide (`f8cf30e`). This checkpoint is saved on this branch only. |
| `dbernal2026-patch-1` | `df9856b`: existing teammate upload branch, already included in `main`; left unchanged. |

The newest handoff is on **`product-feed-quality-checker-pr`**, not `main`.
No branches have been merged by this checkpoint. Use the checker branch to resume.
The historical `codex-chat-full.md` describes an earlier local authentication
problem; the checker is now verifiably on GitHub under the commits above.

### Completed work and files

- Anthony's retailer research remains unchanged. It covers Target, H&M, Old
  Navy, unresolved source/reuse permissions, a proposed 10 under-$20 T-shirt
  batch, and catalog fields. It is not a confirmed product list or finalized
  person-by-person assignment roster. Do not repeat it from scratch.
- `product_feed_checker.py`: existing Python 3.10+ checker with no paid services
  or third-party dependencies. Required fields, positive prices/currencies,
  timestamp freshness, variant duplicates/conflicts, stock and link observations
  are checked. Live requests are optional and were not used for H&M exploration.
- `templates/full_catalog.csv` and `templates/checker_input.csv`: header-only
  templates; the full catalog retains brand, materials, shipping and provenance.
- `catalog_integration.py`: projects exact checker columns without modifying
  the master and creates a full report retaining all original metadata. Counts
  distinct retailer/offer pairs, not separate sizes or colors.
- `CATALOG_GUIDE.md`: field definitions, commands, safe storage and batching.
- `tests/fictional_products.csv`: 18 invented checker records; original demo
  yields 1 eligible / 17 excluded. `tests/fictional_catalog.csv`: three invented
  integration rows / two offers; demo yields 1 eligible / 2 excluded. All count
  as **zero real products** and stay separate from H&M data.
- `tools/import_hm_sample.py`: completed local exploration importer now saved
  as reusable source code. Only its repository-root lookup changed when moved
  out of the ignored local folder. Original local script is preserved. It reads
  the supplied ZIP offline, selects 25 candidate article records, preserves raw
  rows/alternatives, profiles duplicates and runs the existing integration.
  It never visits retailer pages, fabricates missing fields, overwrites existing
  run directories or establishes reuse rights. No dataset content is embedded.

### H&M source, local sample and missing information

User-supplied source page:
https://www.kaggle.com/datasets/niharpatel03/h-and-m-product-dataset

The uploaded `archive.zip` contains `handm.csv` only, with **no license file**.
Source-page access returned a network gateway `403 Forbidden`. This is not
evidence of retailer rejection or a specific license. **Permission to use or
redistribute H&M data publicly or for the business has not been confirmed.**
Classroom use, GitHub redistribution, descriptions/images and commercial display
need their own evidence. No raw records or data-bearing reports are pushed by
this checkpoint. No money was spent, accounts created, retailers contacted or
retailer sites scraped.

Archive SHA-256:
`9d701278ae21ce7161e7d655990df85ab84631bfa0f5f306da7f92a468545cbc`.

- Entire source: **9,677 rows / 7,671 unique product IDs**; 2,006 extra repeated-ID
  rows; 823 IDs have differing non-index fields. No observation dates establish
  which conflicting record is authoritative. All source stock labels say
  `Available`; this does not establish size-level or current availability.
- Local sample: **25 actual candidate article IDs**, with distinct selected
  names: five each of tops, jeans, dresses, knitwear and jackets. Source IDs may
  be color articles; distinct underlying style identity remains unverified.
- Preserved exactly where supplied: product IDs/names, brand, numeric price,
  color, source category, details, materials and product URLs. Original columns
  and alternative rows remain in separate source CSVs.
- Missing: sizes, size system, variant IDs, explicit currency, price-check dates,
  availability-check dates, link-check dates, shipping information and documented
  reuse permission. Currency is not inferred from U.S. URLs. Original product
  stock claims are retained in notes; catalog availability is `unknown`.
- `dataset_kind=real`, `catalog_status=candidate`, `permission_status=unverified`.
  The progress counter therefore reports **25 candidates, zero collected offers,
  zero eligible variants**; it does not erase the actual import work. The
  100–150-product target remains unfinished. Do not relabel data just to increase
  counters. Import time must never replace an actual price observation time.

### Local-only work and manual preservation

These artifacts live under ignored `output/` and **are not saved by Git pushes**:

- `output/hm-upload-review/sample-final/hm_candidate_catalog_25.csv`
- `output/hm-upload-review/sample-final/source_sample_25.csv`
- `output/hm-upload-review/sample-final/source_rows_for_selected_ids.csv`
- `output/hm-upload-review/sample-final/dataset_profile.json`
- `output/hm-upload-review/sample-final/REVIEW_RESULTS.md`
- `output/hm-upload-review/sample-final/checker_results/`: checker input, full
  and reduced reports, summary and progress JSON.
- Earlier `sample-run-01`, `sample-run-02`, the original local importer and
  `hm-local-review-package.zip` are preserved as well; use `sample-final` when
  resuming. Fictional demonstration outputs remain elsewhere under `output/`.

The original upload is currently at
`/workspace/attachments/3949414c-340a-438a-8ced-dc5d503c184e/archive.zip`.
That machine-local location is not guaranteed in a future session.

A private download backup named
`/workspace/priority1-private-backup-2026-12-01.zip` preserves the original ZIP,
all current ignored `output/` files (including every H&M sample/report and test
demo), this updated handoff and the safe importer. Its manifest records hashes.
**Download it before leaving and store it in an appropriate private location.**
Do not upload it to GitHub while redistribution rights are unresolved. The
original Business Model Canvas screenshot and full current chat are not present
in the backup; preserve those separately if needed. `codex-chat-full.md` is a
teammate's earlier transcript, not a complete archive of this conversation.

### Validation and acceptance status

Checkpoint rerun: **21 automated tests passed**. These include missing prices,
duplicate/conflicting variant IDs, unavailable/unknown stock, timestamps,
metadata preservation, and separation of real/fictional data. The real sample
was also rerun offline into a new directory: **25 rows / 0 eligible / 25 excluded**.
Source values and complete catalog fields were checked for preservation; the
original local sample and reports were not overwritten. A repeat run of the
saved importer reproduced the same selected source records (import/run times
naturally differ). No current prices, stock or links were verified online.

Assignment wording recorded in teammate transcript: “Import a permitted sample
product file, validate prices/sizes and flag stale links. Accept when unavailable
products are excluded and every price has a checked date.”

| Requirement | Current evidence and remaining limit |
| --- | --- |
| Import a permitted sample | Import succeeds; permission for H&M sample remains unresolved. |
| Validate prices/sizes | Numeric checks and missing-size detection work; true size validity cannot be established from this source. Currency is missing. |
| Flag stale links | Implemented and tested with fictional observations; H&M links are unchecked, with no dates. |
| Exclude unavailable products | Automated fictional tests pass; all H&M rows excluded conservatively, with no actual size-level stock evidence. |
| Every price has a checked date | Enforced for passing rows, but missing from all 25 H&M candidates. |

**Overall acceptance is not met for the real H&M sample.** Empty passing output
is protective behavior, not proof that the dataset meets acceptance criteria.
Size validation currently means presence, not independent retailer inventory
verification. Additional metadata/permissions are preserved, not authenticated.
Historical price-change detection and a customer website remain unimplemented.

### Exact steps when the user resumes

1. Read this checkpoint, Anthony's research and `CATALOG_GUIDE.md`. Safely fetch
   updates and use `product-feed-quality-checker-pr`, preserving local work.
   Do not merge into `main` without explicit approval.
2. Restore the private backup to a separate folder. Use `sample-final`, retain
   the original ZIP and check its hash. Do not replace teammates' newer files.
3. From the repository root run `python3 -m unittest discover -s tests -v`.
4. To rerun the unchanged local sample, choose a **new** output directory:

   ```sh
   python3 catalog_integration.py output/hm-upload-review/sample-final/hm_candidate_catalog_25.csv --kind real --output-dir output/hm-resume-review-01
   ```

   If restoring to another location, substitute the actual sample path. To
   reproduce selection from the original ZIP with the preserved importer:

   ```sh
   python3 tools/import_hm_sample.py /path/to/archive.zip --output-dir output/hm-resume-import-01
   ```

5. Recommended next **development** task, not implemented yet: add a product-level
   candidate intake report before strict size/variant validation, including
   source product-ID duplicate/conflict checks. Keep missing facts explicit and
   customer eligibility strict. Existing duplicate checks need variant IDs,
   which H&M does not provide. Do not rebuild the checker or modify real data to
   simulate errors; use separate fictional tests.
6. Separately resolve source license/allowed uses. No new dataset search is
   needed to continue reviewing these candidates. Do not publish source data
   or claim current availability without evidence. Additional H&M candidates
   could later expand the list toward 100–150, but cannot fill missing sizes,
   currency, verification dates or permission. Keep candidates distinct from
   validated inventory and do not count colors/sizes as extra products.

Keep existing features/research intact, explain decisions in beginner-friendly
language, and preserve the draft $2,800 technology budget. No paid data services
are needed for the next local improvement. **Stop here for now: the user asked
to save progress, not implement the next task.**

## Historical handoff — November 21, 2026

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
