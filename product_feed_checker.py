"""Small, standard-library-only product feed checker. See README.md."""
import argparse
import csv
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

FIELDS = [
    'dataset_kind', 'offer_id', 'variant_id', 'retailer', 'product_name',
    'category', 'size', 'size_system', 'color', 'price', 'currency',
    'price_checked_at', 'availability', 'availability_checked_at', 'product_url',
    'link_checked_at', 'link_status', 'link_observation_source',
]
SUPPORTED_CURRENCIES = {'USD', 'CAD', 'EUR', 'GBP', 'AUD', 'JPY'}
TIMESTAMPS = ('price_checked_at', 'availability_checked_at', 'link_checked_at')
REPORT_FIELDS = ['result_type', 'publication_permission', 'input_row'] + FIELDS + [
    'effective_link_status', 'effective_link_checked_at', 'effective_link_source',
    'eligible', 'issues',
]


def parse_timestamp(value):
    """Require ISO 8601 with a timezone; never guess the local timezone."""
    result = datetime.fromisoformat(value.replace('Z', '+00:00'))
    if result.tzinfo is None or result.utcoffset() is None:
        raise ValueError('timezone required')
    return result.astimezone(timezone.utc)


def valid_url(value):
    try:
        url = urlsplit(value)
        return (url.scheme in {'https', 'http'} and bool(url.hostname)
                and not any(char.isspace() for char in value)
                and not url.username and not url.password and url.port != 0)
    except ValueError:
        return False


def check_link(url):
    """Optional HEAD request. No page parsing, price checks, or stock inference."""
    try:
        request = Request(url, method='HEAD', headers={'User-Agent': 'Team6FeedChecker/1.0'})
        with urlopen(request, timeout=10) as response:
            return 'ok' if 200 <= response.status < 300 else 'unchecked'
    except HTTPError as error:
        if error.code in {404, 410}:
            return 'broken'
        return 'blocked' if error.code in {401, 403, 429} else 'unchecked'
    except (URLError, TimeoutError, OSError, ValueError):
        return 'timeout'


def load_rows(path):
    with Path(path).open(newline='', encoding='utf-8-sig') as source:
        reader = csv.DictReader(source, strict=True)
        headers = reader.fieldnames or []
        if len(headers) != len(set(headers)):
            raise ValueError('Input has duplicate column names.')
        unknown = set(headers) - set(FIELDS)
        if unknown:
            raise ValueError('Unexpected columns (not silently discarded): ' + ', '.join(sorted(unknown)))
        missing = set(FIELDS) - set(headers)
        if missing:
            raise ValueError('Missing columns: ' + ', '.join(sorted(missing)))
        rows = list(reader)
        if any(None in row or any(v is None for v in row.values()) for row in rows):
            raise ValueError('A CSV row has the wrong number of cells.')
        return rows


def validate(rows, *, now=None, price_days=7, availability_days=1, link_days=7,
             currencies=frozenset({'USD'}), live_links=False):
    now = now or datetime.now(timezone.utc)
    if now.tzinfo is None:
        raise ValueError('Reference time must include a timezone.')
    if any(days <= 0 for days in (price_days, availability_days, link_days)):
        raise ValueError('Freshness limits must be positive.')
    if not currencies or not set(currencies) <= SUPPORTED_CURRENCIES:
        raise ValueError('Unsupported currency configuration.')
    groups = defaultdict(list)
    for index, row in enumerate(rows):
        retailer, variant = row['retailer'].strip().casefold(), row['variant_id'].strip()
        if retailer and variant:
            groups[retailer, variant].append(index)
    duplicates = {}
    for indexes in groups.values():
        if len(indexes) > 1:
            conflict = len({tuple(rows[i][field].strip() for field in FIELDS)
                            for i in indexes}) > 1
            for i in indexes:
                duplicates[i] = ('duplicate variant ID within retailer, conflicting records'
                                 if conflict else 'duplicate variant ID within retailer')

    fictional = any(row['dataset_kind'].strip() == 'fictional'
                    or row['link_observation_source'].strip() == 'simulated' for row in rows)
    result_type = ('FICTIONAL TEST RESULTS' if fictional else
                   'REAL DATA VALIDATION' if rows and all(
                       row['dataset_kind'].strip() == 'real' for row in rows)
                   else 'UNVERIFIED DATA RESULTS')
    results = []
    limits = dict(zip(TIMESTAMPS, (price_days, availability_days, link_days)))
    for index, original in enumerate(rows):
        row = {field: original[field].strip() for field in FIELDS}
        issues = []
        for field in FIELDS:
            if not row[field]:
                issues.append(f'{field}: required value missing')
        if row['dataset_kind'] not in {'real', 'fictional'}:
            issues.append('dataset_kind: use real or fictional')
        try:
            price = Decimal(row['price'])
            if not price.is_finite() or price <= 0:
                raise InvalidOperation
        except InvalidOperation:
            issues.append('price: must be a finite number greater than zero')
        if row['currency'] not in currencies:
            issues.append('currency: not in configured allowed currencies')
        for field in TIMESTAMPS:
            try:
                observed = parse_timestamp(row[field])
                if observed > now:
                    issues.append(f'{field}: future observation')
                elif now - observed > timedelta(days=limits[field]):
                    issues.append(f'{field}: stale (limit {limits[field]} days)')
            except ValueError:
                issues.append(f'{field}: use an ISO timestamp with timezone')
        if row['availability'] != 'available':
            issues.append('availability: ' + (
                row['availability'] if row['availability'] in {'unavailable', 'unknown'}
                else 'use available, unavailable, or unknown'))
        if not valid_url(row['product_url']):
            issues.append('product_url: valid HTTP(S) URL required, without credentials')
        if row['link_observation_source'] not in {'supplied', 'simulated'}:
            issues.append('link_observation_source: use supplied or simulated')
        if row['dataset_kind'] == 'real' and row['link_observation_source'] == 'simulated':
            issues.append('real records cannot use simulated link outcomes')
        status = row['link_status']
        checked_at = row['link_checked_at']
        source = row['link_observation_source']
        if status not in {'ok', 'broken', 'blocked', 'timeout', 'unchecked'}:
            issues.append('link_status: unrecognized observation')
        # Never visit fictional fixture URLs. Live results retain the supplied observation.
        if (live_links and row['dataset_kind'] == 'real' and source == 'supplied'
                and valid_url(row['product_url'])):
            status = check_link(row['product_url'])
            checked_at = datetime.now(timezone.utc).isoformat()
            source = 'live_http_head'
        if status != 'ok':
            issues.append(f'link: {status or "unchecked"}, requires review')
        if index in duplicates:
            issues.append(duplicates[index])
        result = dict(original)
        result.update(result_type=result_type, publication_permission='NOT ASSESSED',
                      input_row=index + 2, effective_link_status=status,
                      effective_link_checked_at=checked_at, effective_link_source=source,
                      eligible='no' if issues else 'yes', issues='; '.join(issues))
        results.append(result)
    return results, result_type


def write_reports(input_path, output_dir, results, result_type, *, run_settings=''):
    output_dir = Path(output_dir)
    prefix = 'fictional_' if result_type == 'FICTIONAL TEST RESULTS' else ''
    paths = [output_dir / (prefix + name) for name in
             ('validation_report.csv', 'eligible_products.csv', 'summary.txt')]
    if any(path.resolve() == Path(input_path).resolve() for path in paths):
        raise ValueError('Output would overwrite the input; choose another output directory.')
    # Refuse to overwrite previous reports; each run should have its own folder.
    if any(path.exists() for path in paths):
        raise ValueError('Reports already exist; choose a new output directory.')
    output_dir.mkdir(parents=True, exist_ok=True)
    eligible = [row for row in results if row['eligible'] == 'yes']
    for path, records in zip(paths[:2], (results, eligible)):
        with path.open('x', newline='', encoding='utf-8') as report:
            writer = csv.DictWriter(report, fieldnames=REPORT_FIELDS, extrasaction='ignore')
            writer.writeheader()
            writer.writerows(records)
    summary = (f'{result_type}\nPublication permission: NOT ASSESSED. '
               'Passing checks does not authorize publication.\n'
               f'Rows: {len(results)}; eligible: {len(eligible)}; '
               f'excluded: {len(results) - len(eligible)}\n')
    if result_type == 'FICTIONAL TEST RESULTS':
        summary += 'Fictional fixtures contribute ZERO real products toward the 100–150 goal.\n'
    summary += run_settings
    counts = defaultdict(int)
    for row in results:
        for issue in row['issues'].split('; '):
            if issue:
                counts[issue] += 1
    summary += ''.join(f'{count}: {issue}\n' for issue, count in sorted(counts.items()))
    paths[2].write_text(summary, encoding='utf-8')
    return summary


def positive_days(value):
    days = int(value)
    if days <= 0:
        raise argparse.ArgumentTypeError('must be a positive whole number of days')
    return days


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', type=Path)
    parser.add_argument('--output-dir', type=Path, default=Path('output'))
    parser.add_argument('--price-days', type=positive_days, default=7)
    parser.add_argument('--availability-days', type=positive_days, default=1)
    parser.add_argument('--link-days', type=positive_days, default=7)
    parser.add_argument('--currencies', default='USD', help='Comma-separated allowed codes')
    parser.add_argument('--as-of', help='Offline reference timestamp with timezone; no live checks')
    parser.add_argument('--live-links', action='store_true', help='Opt in to permitted HTTP HEAD checks')
    args = parser.parse_args()
    if args.as_of and args.live_links:
        parser.error('--as-of cannot be combined with --live-links')
    try:
        rows = load_rows(args.input)
        now = parse_timestamp(args.as_of) if args.as_of else datetime.now(timezone.utc)
        results, result_type = validate(
            rows, now=now, price_days=args.price_days,
            availability_days=args.availability_days, link_days=args.link_days,
            currencies=set(args.currencies.split(',')), live_links=args.live_links)
        settings = (f'Validation reference: {now.isoformat()}\n'
                    f'Provisional freshness limits (days): price={args.price_days}, '
                    f'availability={args.availability_days}, link={args.link_days}\n'
                    f'Allowed currencies: {args.currencies}; live checks: {args.live_links}\n')
        print(write_reports(args.input, args.output_dir, results, result_type,
                            run_settings=settings), end='')
    except (ValueError, OSError, csv.Error) as error:
        parser.exit(2, f'Error: {error}\n')


if __name__ == '__main__':
    main()
