# Adding the first real catalog batch

This integration reuses `product_feed_checker.py` unchanged. Python 3.10+ and
its built-in tools are sufficient: no services, accounts, packages, or payments.
No retailer requests or scraping occur in the integration commands.

## Files and separation

- `templates/full_catalog.csv`: header-only master template. Copy it for real
  data; it contains **zero products**. One row is one retailer size/color variant.
- `templates/checker_input.csv`: header-only CSV with exactly the existing
  checker's 18 columns. Usually generate this from the master rather than edit
  two files independently.
- `tests/fictional_catalog.csv`: three explicitly fictional integration rows
  representing two invented offers. Never copy these rows into the real catalog.
- `catalog_integration.py`: exports checker input, calls the existing checker
  offline, retains all original catalog fields in a full report, and counts offers.
- Generated files belong under ignored `output/`, not in the source templates.

The full template is a single spreadsheet-friendly table combining Anthony's
four proposed groups. Repeat offer/source/shipping details on each variant row.
This avoids a multi-table database at this stage. Keep repeated details consistent;
the existing checker does not detect every conflict in the additional metadata.
Source permissions and unknown-value explanations stay attached to every row.

## Full catalog columns

The first 18 columns match the [existing checker format](README.md#input-format)
exactly, including canonical `product_url`, original `size`, `size_system`,
`color`, `price`, `currency`, stock status and three observation timestamps.
Use stable `offer_id` values across every size/color of the same retailer product;
use distinct `variant_id` values for its individual combinations. Do not reassign
offer IDs for later batches. Different retailers' offers remain separate.

Additional columns preserve the information outside the checker's first version:

| Group | Columns and meaning |
| --- | --- |
| Retailer identity | `retailer_id` (stable team ID), `retailer_product_id` (source ID) |
| Product details | `brand`, `subcategory`, `description`, `materials`, `style_tags` |
| Optional price and links | `regular_price` (same currency as price), `affiliate_url`, `image_reference` |
| Source evidence | `source_id`, `source_method`, `source_reference`, `terms_reference` |
| Permissions | `permission_status`, `permission_reference` (license/written permission reference), `allowed_uses` |
| Access rules | `access_cost` (amount/currency or Unknown), `refresh_requirements`, `history_retention_rules` |
| Collection history | `source_file`, `collector`, `collection_method`, `imported_at`, `source_updated_at` |
| Shipping | `shipping_status`, `shipping_cost`, `shipping_currency`, `shipping_destination`, `shipping_conditions`, `shipping_policy_url`, `shipping_checked_at` |
| Team tracking | `catalog_status`, `catalog_notes` (missing-field reasons, provenance and review notes) |

Use `permission_status` = `unverified`, `classroom_only`, `public_display`,
`denied`, or `test_only`. The latter is required for fictional data and forbidden
for real data. These are **team-recorded claims**, not automated legal decisions.
Classroom permission does not imply permission to publish data in a public GitHub
repository. Do not store restricted exports, private correspondence, credentials,
or personal information in public Git. Keep evidence in its permitted location
and record a safe reference. Do not collect beyond the source's allowed uses.

Use `catalog_status` = `candidate`, `collected`, `needs_review`, or `retired`.
Use `shipping_status` = `known`, `conditional`, or `unknown` by convention.
Unknown text can say `Unknown`, with an explanation in `catalog_notes`. Unknown
numeric/date fields remain blank; never use zero as an unknown price/shipping
cost. Zero shipping is valid only when established for the stated conditions.
Keep unsupplied image/affiliate links blank. Only use images/descriptions as permitted.
The integration checks headers, dataset separation and tracking-status values;
it preserves additional metadata without claiming to validate its truth.

Preserve retailer-stated materials and original size labels. Do not infer stock
from a size menu or assume every listed color exists in every size. Use UTC or
an explicit timezone on dates. `imported_at` is when the file entered the catalog;
it does not replace price/availability/source observation times. Historical data
stays historical, and unknown values are not filled in just to pass checks.

## Test before collecting (fictional only)

Run from the repository root. Each run needs a new output directory:

```sh
python3 -m unittest discover -s tests -v
python3 catalog_integration.py tests/fictional_catalog.csv --kind fictional --as-of 2026-11-30T20:00:00Z --output-dir output/catalog-demo
python3 product_feed_checker.py output/catalog-demo/fictional_checker_input.csv --as-of 2026-11-30T20:00:00Z --output-dir output/catalog-direct-check
```

Expected integration/direct checker results: **3 variant rows, 1 eligible,
2 excluded** (an unavailable size and a negative price). Two fictional offers
appear in progress, but **real_collected_offers is 0**, with 125 remaining.
The separate original 18-row fictional demonstration is unchanged.

## First approved real batch

1. Obtain an authorized real export or appropriately licensed dataset. Record
   source, permitted collection/storage/sharing/display uses, dates, and refresh
   requirements. Anthony's retailer research remains the starting point; no
   retailer/feed has been approved by this integration.
2. Copy `templates/full_catalog.csv` into your permitted working location, for
   example `output/real-master.csv`. `output/` is ignored and is **not a backup**:
   keep the original export and master in approved shared storage. Commit real
   data to GitHub only if its sharing rights permit it.
3. Add about 25 distinct offers, using `dataset_kind=real`. Enter actual source
   observations; use `link_observation_source=supplied`, never `simulated`.
   If a link has not been checked, use `unchecked` and leave its date blank.
   Missing prices/dates/sizes or unknown stock will be retained and flagged.
4. Run the integration with actual current time (omit `--as-of`):

```sh
python3 catalog_integration.py output/real-master.csv --kind real --output-dir output/real-batch-01
```

5. Review `full_validation_report.csv` for **all original fields plus issues**,
   `eligible_products.csv` for passing checker rows, and `progress.json` for
   counts. Keep the master as the source of truth; eligible CSVs intentionally
   contain only checker fields. Never replace the master with a reduced export.
   The full report preserves row order and retailer/offer/variant IDs to connect
   results back to the master, even for duplicates or missing IDs.
6. Correct the master from genuine observations and rerun into a new output
   folder. The tool refuses existing output directories, never edits input, and
   refuses unknown columns instead of dropping them. Reports and master are
   snapshots; no automatic merge-back or retailer refresh is performed.
7. Append later batches to the **combined master**, then rerun it. Do not sum
   batch totals, which can count repeated offers twice. Work toward five batches
   of about 25 offers, with multiple retailers as permitted sources become available.

## Progress and publication are different

`progress.json` counts distinct `(normalized retailer, offer_id)` pairs, not
variant IDs, names, sizes, or colors. Keep retailer spelling and offer IDs stable.
It reports variant rows, all identified offers, and `real_collected_offers`:
real offers with at least one `collected` or `needs_review` row. Candidate-only
and retired-only offers do not count toward the active collection target.
Rows missing retailer/offer identity are reported separately and not counted.
Fictional input always contributes zero real offers. Mixing kinds is rejected.

Collection counts do not imply complete records or permission. Separately,
`offers_with_passing_variants` counts offers with at least one non-retired variant
that passes the original checker; it is not a count of universally available
products or permission-cleared listings. **All publication permission remains
NOT ASSESSED.** The integration never makes customer-facing publication decisions.
Only publish after a separate permission/freshness/content review. Exclude
unavailable, unknown, and retired variants from customer results.

The original provisional limits remain price=7 days, stock=1 day, links=7 days;
override them with `--price-days`, `--availability-days`, and `--link-days` only
according to agreed source rules. The wrapper uses USD; the existing checker has
other currency options for separate runs. It does not compare material/shipping
accuracy, detect historical price changes, convert sizes/currencies, or confirm
retailer inventory. No live requests occur here; the original opt-in live checker
requires separately permitted automated access. A blocked check is not a broken link.
