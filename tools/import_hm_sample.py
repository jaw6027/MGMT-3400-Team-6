"""Local offline exploration only; no retailer requests or permission claims."""
import argparse
from collections import Counter
import csv
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
import hashlib
import io
import json
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import catalog_integration as integration


def write_csv(path, fields, rows):
    with path.open('x', newline='', encoding='utf-8') as stream:
        writer = csv.DictWriter(stream, fieldnames=fields, lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--output-dir', type=Path, required=True)
    args = parser.parse_args()
    if args.output_dir.exists():
        parser.error('Choose a new output directory; existing files are never overwritten.')
    with zipfile.ZipFile(args.archive) as archive:
        # Read exactly this CSV, without extracting ZIP paths or executing content.
        with archive.open('handm.csv') as stream:
            reader = csv.DictReader(io.TextIOWrapper(stream, encoding='utf-8-sig'))
            fields = reader.fieldnames
            rows = list(reader)
    counts = Counter(row['productId'] for row in rows)
    # Five items in each group; unique source IDs AND names to avoid obvious
    # color-only repetitions. This is selection, not proof of style identity.
    predicates = {
        'tops': lambda c: c in {'men_tshirtstanks_shortsleeve', 'ladies_tops_shortsleeve'},
        'jeans': lambda c: c.startswith(('men_jeans_', 'ladies_jeans_')),
        'dresses': lambda c: c.startswith('ladies_dresses_'),
        'knitwear': lambda c: c.startswith(('men_cardigansjumpers_', 'ladies_cardigansjumpers_')),
        'jackets': lambda c: c in {'men_jacketscoats_jackets', 'ladies_jacketscoats_jackets'},
    }
    selected = []
    selected_ids, selected_names = set(), set()
    for category, matches in predicates.items():
        amount = 0
        for line, row in enumerate(rows, 2):
            identity, name = row['productId'], row['productName'].casefold().strip()
            if not matches(row['mainCatCode']) or identity in selected_ids or name in selected_names:
                continue
            selected.append((line, category, row))
            selected_ids.add(identity)
            selected_names.add(name)
            amount += 1
            if amount == 5:
                break
        if amount != 5:
            raise ValueError(f'Not enough source records in {category}')
    args.output_dir.mkdir(parents=True)
    write_csv(args.output_dir / 'source_sample_25.csv', fields, [r for _, _, r in selected])
    write_csv(args.output_dir / 'source_rows_for_selected_ids.csv', fields,
              [r for r in rows if r['productId'] in selected_ids])
    imported_at = datetime.now(timezone.utc).isoformat()
    catalog = []
    for line, category, source in selected:
        row = {field: '' for field in integration.CATALOG_FIELDS}
        row.update(
            dataset_kind='real', offer_id='HM-' + source['productId'],
            retailer='H&M', retailer_id='HM', retailer_product_id=source['productId'],
            product_name=source['productName'], brand=source['brandName'],
            category=category, subcategory=source['mainCatCode'],
            color=source['colorName'], price=source['price'],
            product_url=source['url'], description=source['details'],
            materials=source['materials'], availability='unknown',
            link_status='unchecked', link_observation_source='supplied',
            source_id='HM-UPLOADED-ARCHIVE', source_method='user-supplied dataset',
            source_reference='https://www.kaggle.com/datasets/niharpatel03/h-and-m-product-dataset', source_file='handm.csv',
            permission_status='unverified',
            allowed_uses='Unknown: source URL supplied by user; license and upstream rights unverified',
            collector='Local dataset import; original collector unknown',
            collection_method='offline CSV mapping', imported_at=imported_at,
            shipping_status='unknown', catalog_status='candidate',
            catalog_notes=(f'Source CSV record {line} (header is record 1). '
                           f'Source stockState={source["stockState"]!r}; '
                           f'isOnline={source["isOnline"]!r}; comingSoon={source["comingSoon"]!r}. '
                           f'This productId occurs {counts[source["productId"]]} times in source. '
                           'First matching row selected for exploration, not canonical truth; '
                           'review source_rows_for_selected_ids.csv for alternatives/conflicts. '
                           'These are undated product-level claims, not size-level stock. '
                           'No sizes/variant IDs, currency, observation dates, shipping or license supplied. '
                           'Source productId may identify a color article; style grouping unverified. '
                           'Retained as a candidate, not a current purchasable variant. '
                           'Numeric price preserved exactly; currency unconfirmed. '
                           'See source_sample_25.csv for every original field.'),
        )
        catalog.append(row)
    write_csv(args.output_dir / 'hm_candidate_catalog_25.csv', integration.CATALOG_FIELDS, catalog)
    summary, progress = integration.integrate(
        args.output_dir / 'hm_candidate_catalog_25.csv',
        args.output_dir / 'checker_results', kind='real')
    invalid_prices = 0
    for row in rows:
        try:
            value = Decimal(row['price'])
            if not value.is_finite() or value <= 0:
                invalid_prices += 1
        except InvalidOperation:
            invalid_prices += 1
    groups = {}
    for row in rows:
        groups.setdefault(row['productId'], set()).add(tuple(row[f] for f in fields if f))
    profile = {
        'archive_sha256': hashlib.sha256(args.archive.read_bytes()).hexdigest(),
        'source_rows': len(rows), 'unique_source_product_ids': len(counts),
        'repeated_id_extra_rows': len(rows) - len(counts),
        'ids_with_conflicting_nonindex_fields': sum(len(v) > 1 for v in groups.values()),
        'missing_fields': {f: sum(not r[f].strip() for r in rows) for f in fields if f},
        'invalid_or_missing_numeric_prices': invalid_prices,
        'source_stock_values': dict(Counter(r['stockState'] for r in rows)),
        'sample_category_counts': dict(Counter(c for _, c, _ in selected)),
        'sample_source_record_numbers': [line for line, _, _ in selected],
        'sample_candidate_count': len(selected), 'permission_status': 'unverified',
        'notes': 'Source claims not independently verified. No web requests. No current prices or stock verified.',
    }
    (args.output_dir / 'dataset_profile.json').write_text(json.dumps(profile, indent=2) + '\n')
    print(summary)
    print(json.dumps(profile, indent=2))
    print(json.dumps(progress, indent=2))


if __name__ == '__main__':
    main()
