"""Offline tests: no real product records and no internet access needed."""
import csv
from datetime import datetime, timezone
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError, URLError

import product_feed_checker as checker

NOW = datetime(2026, 11, 30, 20, tzinfo=timezone.utc)
FIXTURE = Path(__file__).parent / 'fictional_products.csv'


class CheckerTests(unittest.TestCase):
    def setUp(self):
        # Any unexpected network attempt fails instead of accessing the internet.
        self.network = patch('socket.socket', side_effect=AssertionError('Network disabled'))
        self.network.start()
        self.addCleanup(self.network.stop)
        self.good = checker.load_rows(FIXTURE)[0]

    def run_rows(self, *rows, **kwargs):
        return checker.validate(list(rows), now=NOW, **kwargs)[0]

    def test_fixture_expected_outcomes_and_labels(self):
        rows = checker.load_rows(FIXTURE)
        results, label = checker.validate(rows, now=NOW)
        self.assertEqual(label, 'FICTIONAL TEST RESULTS')
        self.assertEqual([r['variant_id'] for r in results if r['eligible'] == 'yes'], ['TEST-GOOD'])
        expected = ['price:', 'size:', 'price_checked_at:', 'unavailable',
                    'link_checked_at: stale', 'link: broken', 'link: timeout',
                    'conflicting records', 'conflicting records', 'size_system:',
                    'currency:', 'future observation', 'availability_checked_at: stale',
                    'category:', 'ISO timestamp', 'link: blocked', 'availability: unknown']
        for row, issue in zip(results[1:], expected):
            with self.subTest(row=row['variant_id']):
                self.assertIn(issue, row['issues'])
                self.assertEqual(row['eligible'], 'no')
        self.assertEqual(len(results), len(expected) + 1)
        self.assertTrue(all(r['result_type'] == label for r in results))

    def test_price_edge_cases(self):
        for value in ['', 'abc', '0', '-1', 'NaN', 'Infinity', '-Infinity']:
            with self.subTest(value=value):
                result = self.run_rows(dict(self.good, price=value))[0]
                self.assertEqual(result['eligible'], 'no')
                self.assertIn('price:', result['issues'])

    def test_all_fields_required(self):
        for field in checker.FIELDS:
            with self.subTest(field=field):
                result = self.run_rows(dict(self.good, **{field: ' '}))[0]
                self.assertIn(f'{field}: required value missing', result['issues'])

    def test_every_timestamp_missing_invalid_future_and_timezone(self):
        for field in checker.TIMESTAMPS:
            for value in ['', 'nonsense', '2026-11-30', '2026-11-30T19:00:00',
                          '2026-12-01T00:00:00Z']:
                with self.subTest(field=field, value=value):
                    self.assertIn(field + ':', self.run_rows(dict(self.good, **{field: value}))[0]['issues'])
        same_time = dict(self.good, price_checked_at='2026-11-30T12:00:00-08:00')
        self.assertEqual(self.run_rows(same_time)[0]['eligible'], 'yes')

    def test_freshness_limits_and_boundary(self):
        boundary = dict(self.good, price_checked_at='2026-11-23T20:00:00Z',
                        availability_checked_at='2026-11-29T20:00:00Z',
                        link_checked_at='2026-11-23T20:00:00Z')
        self.assertEqual(self.run_rows(boundary)[0]['eligible'], 'yes')
        older = dict(boundary, price_checked_at='2026-11-23T19:59:59Z',
                     availability_checked_at='2026-11-29T19:59:59Z',
                     link_checked_at='2026-11-23T19:59:59Z')
        self.assertEqual(self.run_rows(older)[0]['issues'].count('stale'), 3)
        self.assertEqual(self.run_rows(older, price_days=8, availability_days=2, link_days=8)[0]['eligible'], 'yes')
        with self.assertRaises(ValueError):
            self.run_rows(self.good, price_days=0)

    def test_duplicates_conflicts_and_retailer_scope(self):
        exact = self.run_rows(self.good, dict(self.good))
        self.assertTrue(all('duplicate variant ID' in row['issues'] for row in exact))
        self.assertTrue(all('conflicting records' not in row['issues'] for row in exact))
        conflict = self.run_rows(self.good, dict(self.good, price='12.99', retailer='fictional shop'))
        self.assertTrue(all('conflicting records' in row['issues'] for row in conflict))
        other = self.run_rows(self.good, dict(self.good, retailer='Other Fictional Shop'))
        self.assertTrue(all(row['eligible'] == 'yes' for row in other))

    def test_original_size_and_input_values_preserved(self):
        row = dict(self.good, size=' 10 Petite ', size_system='US women')
        before = dict(row)
        result = self.run_rows(row)[0]
        self.assertEqual(row, before)
        self.assertEqual(result['size'], ' 10 Petite ')
        self.assertEqual(result['size_system'], 'US women')

    def test_currency_allowlist(self):
        cad = dict(self.good, currency='CAD')
        self.assertEqual(self.run_rows(cad)[0]['eligible'], 'no')
        self.assertEqual(self.run_rows(cad, currencies={'CAD'})[0]['eligible'], 'yes')
        for value in ['usd', 'XYZ', '$']:
            self.assertEqual(self.run_rows(dict(self.good, currency=value))[0]['eligible'], 'no')

    def test_simulation_never_becomes_real_observation(self):
        real = dict(self.good, dataset_kind='real')
        results, label = checker.validate([real], now=NOW)
        self.assertEqual(label, 'FICTIONAL TEST RESULTS')
        self.assertIn('real records cannot use simulated', results[0]['issues'])
        supplied = dict(real, link_observation_source='supplied')
        results, label = checker.validate([supplied], now=NOW)
        self.assertEqual(label, 'REAL DATA VALIDATION')
        self.assertEqual(results[0]['effective_link_source'], 'supplied')
        self.assertEqual(results[0]['publication_permission'], 'NOT ASSESSED')

    def test_live_checks_opt_in_and_fixtures_never_requested(self):
        real = dict(self.good, dataset_kind='real', link_observation_source='supplied')
        with patch.object(checker, 'check_link', return_value='broken') as request:
            self.run_rows(real)
            self.run_rows(self.good, live_links=True)
            request.assert_not_called()
            result = self.run_rows(real, live_links=True)[0]
            request.assert_called_once_with(real['product_url'])
        self.assertEqual(result['link_status'], 'ok')
        self.assertEqual(result['effective_link_status'], 'broken')
        self.assertEqual(result['effective_link_source'], 'live_http_head')
        self.assertEqual(result['eligible'], 'no')

    def test_http_results_without_network(self):
        for code, expected in [(404, 'broken'), (410, 'broken'), (403, 'blocked'),
                               (429, 'blocked'), (500, 'unchecked'), (405, 'unchecked')]:
            with patch.object(checker, 'urlopen', side_effect=HTTPError('https://example.invalid', code, '', {}, None)):
                self.assertEqual(checker.check_link('https://example.invalid'), expected)
        with patch.object(checker, 'urlopen', side_effect=URLError('timed out')):
            self.assertEqual(checker.check_link('https://example.invalid'), 'timeout')
        with patch.object(checker, 'urlopen') as request:
            request.return_value.__enter__.return_value.status = 200
            self.assertEqual(checker.check_link('https://example.invalid'), 'ok')

    def test_malformed_csv_and_missing_columns(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'input.csv'
            for content in ['offer_id\na\n', ','.join(checker.FIELDS) + '\nshort,row\n',
                            ','.join(checker.FIELDS + ['price']) + '\n']:
                path.write_text(content)
                with self.assertRaises(ValueError):
                    checker.load_rows(path)

    def test_reports_preserve_input_and_retain_excluded_rows(self):
        before = FIXTURE.read_bytes()
        results, label = checker.validate(checker.load_rows(FIXTURE), now=NOW)
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory)
            summary = checker.write_reports(FIXTURE, output, results, label)
            self.assertIn('ZERO real products', summary)
            with (output / 'fictional_validation_report.csv').open() as source:
                report = list(csv.DictReader(source))
            with (output / 'fictional_eligible_products.csv').open() as source:
                eligible = list(csv.DictReader(source))
            self.assertEqual(len(report), len(results))
            self.assertEqual(len(eligible), 1)
            self.assertTrue(all(r['price_checked_at'] and r['availability'] == 'available' for r in eligible))
            with self.assertRaises(ValueError):
                checker.write_reports(FIXTURE, output, results, label)
        self.assertEqual(FIXTURE.read_bytes(), before)

    def test_refuse_input_overwrite(self):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / 'fictional_validation_report.csv'
            source.write_text('preserve me')
            with self.assertRaises(ValueError):
                checker.write_reports(source, directory, [], 'FICTIONAL TEST RESULTS')
            self.assertEqual(source.read_text(), 'preserve me')

    def test_invalid_urls_and_enum_values(self):
        for value in ['file:///tmp/feed', 'not a url', 'https://user:secret@example.invalid',
                      'https://example.invalid:bad']:
            self.assertIn('product_url:', self.run_rows(dict(self.good, product_url=value))[0]['issues'])
        for field in ['dataset_kind', 'link_status', 'link_observation_source', 'availability']:
            self.assertEqual(self.run_rows(dict(self.good, **{field: 'invalid'}))[0]['eligible'], 'no')

    def test_empty_eligible_file_still_has_fictional_filename(self):
        results, label = checker.validate([dict(self.good, price='0')], now=NOW)
        with tempfile.TemporaryDirectory() as directory:
            checker.write_reports(FIXTURE, directory, results, label)
            path = Path(directory) / 'fictional_eligible_products.csv'
            with path.open() as source:
                self.assertEqual(list(csv.DictReader(source)), [])
            self.assertIn('FICTIONAL TEST RESULTS', (Path(directory) / 'fictional_summary.txt').read_text())

    def test_cli_offline_demo(self):
        with tempfile.TemporaryDirectory() as directory:
            run = subprocess.run([sys.executable, 'product_feed_checker.py', str(FIXTURE),
                                  '--as-of', NOW.isoformat(), '--output-dir', directory],
                                 capture_output=True, text=True)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertIn('FICTIONAL TEST RESULTS', run.stdout)
            self.assertIn('eligible: 1', run.stdout)


if __name__ == '__main__':
    unittest.main()
