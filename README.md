# That's So You — Product Feed Quality Checker

Team 6's first checker is a small Python program using only built-in tools.
It reads a CSV (a spreadsheet saved as plain text), checks each product variant,
and creates reports. The original planning documents remain historical context;
this checker implements an initial part of that plan.

For the full product catalog template, a compatible checker-input template,
metadata-preserving reports, and progress toward 100–150 real offers, see
[Catalog integration guide](CATALOG_GUIDE.md). The original checker below is unchanged.

**No real catalog has been collected.** The included 18 rows are fictional test
records and count as **zero** toward the goal of **100–150 real clothing offers**.
Passing validation does **not** grant permission to collect, store, display, or
publish product data. Source access and permitted uses must be established
separately. No retailer accounts, feeds, or partnerships are connected.

## Run the fictional demonstration

Use an existing Python 3.10 or newer interpreter. No packages are required.
Open a terminal in this repository folder, then run:

```sh
python3 product_feed_checker.py tests/fictional_products.csv --as-of 2026-11-30T20:00:00Z --output-dir output/demo
```

`--as-of` fixes the reference time so the demonstration stays repeatable. These
invented timestamps and simulated link outcomes are not real observations.
Use the actual current time for real input by omitting `--as-of`.

Expected: **18 rows, 1 eligible, 17 excluded**. “Eligible” means only that a row
passed these checks; fictional eligible rows are still fictional.

Open these files in a spreadsheet or text editor:

- `output/demo/fictional_validation_report.csv`: every input row, including excluded rows and reasons.
- `output/demo/fictional_eligible_products.csv`: the one passing fictional row.
- `output/demo/fictional_summary.txt`: counts, issues, and the fictional-data warning.

Every report row includes `FICTIONAL TEST RESULTS` and publication permission
`NOT ASSESSED`. Fictional report filenames carry a `fictional_` prefix, even
when there are no eligible rows. A mixed file containing any fictional row or
simulated outcome labels the entire report fictional.

Choose a new output folder for another run. Existing reports are not overwritten.
Generated `output/` files and Python cache folders are ignored by Git.

## Input format

Use UTF-8 CSV with exactly the column names below. Column order does not matter.
Missing/duplicate headers, extra columns, and rows with the wrong number of cells
stop processing with an explanation, rather than silently dropping information.
Keep source notes alongside a permitted real input file: who supplied it, its
source/method, permission status, allowed uses, and refresh requirements. The
checker does not determine these permissions for you.

Use one row per retailer product's **size-and-color combination**. A product with
several variants is still one retailer offer toward the real catalog goal.

| Column | What to enter |
| --- | --- |
| `dataset_kind` | `fictional` for tests; `real` for actual product records. |
| `offer_id` | ID for a retailer's product, shared by its variants. |
| `variant_id` | ID unique within that retailer for a size/color combination. |
| `retailer` | Store name. |
| `product_name` | Exact product name. |
| `category` | Nonempty category such as `tops`. No final category taxonomy is imposed. |
| `size` | Original retailer label, such as `M`, `10 Petite`, or explicit `One Size`. |
| `size_system` | Retailer's size system, such as `US letter` or `UK women`. |
| `color` | Original variant color label. |
| `price` | Finite number greater than zero, such as `14.99`; no currency symbols. |
| `currency` | Allowed uppercase currency code; defaults to `USD`. |
| `price_checked_at` | When this price was actually verified at its source. |
| `availability` | `available`, `unavailable`, or `unknown` for this size/color combination. |
| `availability_checked_at` | When that variant's availability was observed. |
| `product_url` | HTTP(S) product URL without embedded credentials. |
| `link_checked_at` | When the supplied link result was observed. |
| `link_status` | `ok`, `broken`, `blocked`, `timeout`, or `unchecked`. |
| `link_observation_source` | `supplied` for actual observations; `simulated` for test outcomes. |

All columns and all row values are required. Use `unknown` for unknown
availability, not an invented stock status. Missing numeric/date values stay
blank and will be reported as errors; do not substitute zero or today's date.
Use a timestamp with timezone, such as `2026-11-30T12:00:00-08:00` or
`2026-11-30T20:00:00Z`. Import time is never used as a price-check time.

The checker tests that size and size system are present; it preserves original
labels without conversion or guesses about equivalent fit. It cannot verify
whether a size exists in a retailer's inventory. Category and size-system
vocabularies remain a future team decision.

## What gets excluded?

A row is excluded if any required value is missing, its price or currency is
invalid, any observation timestamp is missing/invalid/in the future/stale,
availability is not `available`, or the effective link status is not `ok`.
A real row using a simulated outcome is also excluded.

Every occurrence of a duplicate `(retailer, variant_id)` is excluded. Retailer
names are compared without surrounding whitespace and without case differences;
variant IDs are case sensitive. Identical repeats are flagged as duplicates.
Differences in any defined field are additionally flagged as conflicting records;
the program never guesses which copy is correct. Different retailers can use
the same variant ID. Original CSV field values are retained in reports.

## Freshness and currency settings

**Demonstration defaults are provisional:** prices last checked within 7 days,
availability within 1 day, and links within 7 days. An observation exactly at
the age limit passes. The team must agree on source-specific rules before using
this to select real customer-facing data. One set of limits applies per run.

For an authorized real file, a customized offline run could look like:

```sh
python3 product_feed_checker.py permitted_products.csv --price-days 3 --availability-days 1 --link-days 2 --currencies USD,CAD --output-dir output/real-review-1
```

Limits must be positive whole days. The small initial currency allowlist supports
`USD`, `CAD`, `EUR`, `GBP`, `AUD`, and `JPY`; `--currencies` chooses allowed codes
from that list. There is no currency conversion or retailer-specific price-range
check. Invalid rows do not stop valid rows from being reported. Exit code 0
means reports were produced, not that all rows passed; malformed input or options
produce a nonzero exit code.

## Link observations and optional live checks

**Default: no network requests.** The checker evaluates supplied link observations
and their dates. Fixture outcomes are explicitly `simulated`, with reserved
`example.invalid` URLs. They are never presented as successful real website checks.

Only if automated checks are permitted for the supplied real URLs, opt in:

```sh
python3 product_feed_checker.py permitted_products.csv --live-links --output-dir output/live-review-1
```

This makes sequential HTTP HEAD requests (10-second timeout per request, normal
redirect handling), only for real rows with supplied observations and valid URLs.
It never visits fictional or simulated fixture rows. HTTP 404/410 means broken;
401/403/429 means blocked; other HTTP failures are unverified (`unchecked`).
Connection failures/timeouts are grouped as `timeout`, meaning unverified, not
confirmed missing. A 2xx response is `ok`, but does not prove price, stock, or
purchasability. Some sites reject HEAD requests; those require manual review.

Reports preserve supplied link fields and separately record effective status,
check time, and source (`supplied`, `simulated`, or `live_http_head`). New live
failures exclude the row. Conservatively, invalid/stale original observation
fields remain issues even after a successful live request: correct the input
from verified observations and rerun. `--as-of` cannot be combined with live
checks. A live link check never updates price or availability observations.

## Run the automated tests

```sh
python3 -m unittest discover -s tests -v
```

The tests need no internet, packages, accounts, or real products. Network access
is blocked inside unit tests, and live outcomes are mocked (simulated in memory).
Tests cover required fields, price/currency rules, every observation timestamp,
freshness boundaries and overrides, original size preservation, duplicate/conflict
handling, unavailable/unknown stock, link outcomes, fictional labels, malformed
CSV, reports, input preservation, and the command-line demonstration.

This first version does not collect the real catalog, parse retailer pages,
verify prices/stock itself, infer publication rights, or build the shopping website.
Those remain unfinished team work.
