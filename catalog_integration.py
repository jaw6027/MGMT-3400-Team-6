"""Preserve a full catalog while reusing the existing offline feed checker."""
import argparse
import csv
import json
from datetime import datetime, timezone
from pathlib import Path

import product_feed_checker as checker

METADATA = [
    'retailer_id', 'retailer_product_id', 'brand', 'subcategory', 'description',
    'materials', 'style_tags', 'regular_price', 'affiliate_url', 'image_reference',
    'source_id', 'source_method', 'source_reference', 'terms_reference',
    'permission_status', 'permission_reference', 'allowed_uses', 'access_cost',
    'refresh_requirements', 'history_retention_rules', 'source_file', 'collector',
    'collection_method', 'imported_at', 'source_updated_at', 'shipping_status',
    'shipping_cost', 'shipping_currency', 'shipping_destination',
    'shipping_conditions', 'shipping_policy_url', 'shipping_checked_at',
    'catalog_status', 'catalog_notes',
]
CATALOG_FIELDS = checker.FIELDS + METADATA
STATUSES = {'candidate', 'collected', 'needs_review', 'retired'}
PERMISSIONS = {'unverified', 'classroom_only', 'public_display', 'denied', 'test_only'}


def load_catalog(path, kind):
    with Path(path).open(newline='', encoding='utf-8-sig') as stream:
        reader = csv.DictReader(stream, strict=True)
        headers = reader.fieldnames or []
        if len(headers) != len(set(headers)) or set(headers) != set(CATALOG_FIELDS):
            raise ValueError('Catalog headers must match templates/full_catalog.csv exactly; '
                             'unknown fields are never silently discarded.')
        rows = list(reader)
    for line, row in enumerate(rows, 2):
        if None in row or any(value is None for value in row.values()):
            raise ValueError(f'Row {line}: wrong number of cells.')
        if row['dataset_kind'].strip() != kind:
            raise ValueError(f'Row {line}: expected only {kind} records; never mix datasets.')
        if row['catalog_status'].strip() not in STATUSES:
            raise ValueError(f'Row {line}: invalid catalog_status.')
        if row['permission_status'].strip() not in PERMISSIONS:
            raise ValueError(f'Row {line}: invalid permission_status.')
        if kind == 'real' and (row['link_observation_source'].strip() == 'simulated'
                               or row['permission_status'].strip() == 'test_only'):
            raise ValueError(f'Row {line}: test observations/permissions cannot be real.')
        if kind == 'fictional' and row['permission_status'].strip() != 'test_only':
            raise ValueError(f'Row {line}: fictional rows must use test_only permission.')
    return rows


def write_csv(path, fields, rows):
    with path.open('x', newline='', encoding='utf-8') as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def integrate(input_path, output_dir, *, kind, now=None, price_days=7,
              availability_days=1, link_days=7):
    rows = load_catalog(input_path, kind)
    projected = [{field: row[field] for field in checker.FIELDS} for row in rows]
    now = now or datetime.now(timezone.utc)
    results, label = checker.validate(projected, now=now, price_days=price_days,
                                     availability_days=availability_days, link_days=link_days)
    # Header-only fictional templates must still produce explicitly fictional files.
    if kind == 'fictional':
        label = 'FICTIONAL TEST RESULTS'
    prefix = 'fictional_' if kind == 'fictional' else ''
    output = Path(output_dir)
    if output.exists():
        raise ValueError('Output directory already exists; choose a new run folder.')
    output.mkdir(parents=True)
    write_csv(output / (prefix + 'checker_input.csv'), checker.FIELDS, projected)
    settings = (f'Validation reference: {now.isoformat()}\n'
                f'Provisional freshness days: price={price_days}, '
                f'availability={availability_days}, link={link_days}; USD only; offline.\n')
    summary = checker.write_reports(input_path, output, results, label, run_settings=settings)
    # Original metadata and values stay attached to every row, including failures.
    full = [dict(result, **{field: row[field] for field in METADATA})
            for row, result in zip(rows, results)]
    write_csv(output / (prefix + 'full_validation_report.csv'),
              checker.REPORT_FIELDS + METADATA, full)
    groups = {}
    uncounted = 0
    for row, result in zip(rows, results):
        key = (row['retailer'].strip().casefold(), row['offer_id'].strip())
        if not all(key):
            uncounted += 1
            continue
        groups.setdefault(key, []).append((row, result))
    collected = {key for key, group in groups.items()
                 if any(row['catalog_status'].strip() in {'collected', 'needs_review'}
                        for row, _ in group)}
    eligible = {key for key, group in groups.items()
                if any(result['eligible'] == 'yes'
                       and row['catalog_status'].strip() != 'retired'
                       for row, result in group)}
    progress = {
        'dataset_kind': kind, 'target_min': 100, 'working_target': 125, 'target_max': 150,
        'variant_rows': len(rows), 'distinct_offers_in_file': len(groups),
        'rows_missing_counting_identity': uncounted,
        'real_collected_offers': len(collected) if kind == 'real' else 0,
        'offers_with_passing_variants': len(eligible),
        'remaining_to_125': max(0, 125 - (len(collected) if kind == 'real' else 0)),
        'publication_permission': 'NOT ASSESSED',
        'notes': 'Counts cover this file only. Run on the combined master catalog for team totals. '
                 'Retailer plus offer_id identifies a product; sizes/colors never add offers. '
                 'Collected counts exclude candidate-only and retired-only offers. '
                 'Passing checks does not grant permission or verify source claims.',
    }
    (output / (prefix + 'progress.json')).write_text(
        json.dumps(progress, indent=2) + '\n', encoding='utf-8')
    return summary, progress


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('catalog', type=Path)
    parser.add_argument('--kind', required=True, choices=['real', 'fictional'])
    parser.add_argument('--output-dir', required=True, type=Path)
    parser.add_argument('--as-of', help='Fixed offline reference time for tests/historical review only')
    parser.add_argument('--price-days', type=checker.positive_days, default=7)
    parser.add_argument('--availability-days', type=checker.positive_days, default=1)
    parser.add_argument('--link-days', type=checker.positive_days, default=7)
    args = parser.parse_args()
    try:
        summary, progress = integrate(
            args.catalog, args.output_dir, kind=args.kind,
            now=checker.parse_timestamp(args.as_of) if args.as_of else None,
            price_days=args.price_days, availability_days=args.availability_days,
            link_days=args.link_days)
        print(summary, end='')
        print(json.dumps(progress, indent=2))
    except (ValueError, OSError, csv.Error) as error:
        parser.exit(2, f'Error: {error}\n')


if __name__ == '__main__':
    main()
