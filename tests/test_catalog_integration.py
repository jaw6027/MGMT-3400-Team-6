"""Offline catalog integration tests; invented rows never count as real products."""
import csv
from datetime import datetime, timezone
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import catalog_integration as catalog
import product_feed_checker as checker

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests/fictional_catalog.csv'
NOW = datetime(2026, 11, 30, 20, tzinfo=timezone.utc)


class CatalogTests(unittest.TestCase):
    def setUp(self):
        network = patch('socket.socket', side_effect=AssertionError('Network disabled'))
        network.start()
        self.addCleanup(network.stop)

    def write_catalog(self, path, rows, fields=catalog.CATALOG_FIELDS):
        with path.open('w', newline='') as stream:
            writer = csv.DictWriter(stream, fieldnames=fields)
            writer.writeheader()
            writer.writerows(rows)

    def test_both_empty_templates_and_no_mutation(self):
        self.assertEqual(checker.load_rows(ROOT / 'templates/checker_input.csv'), [])
        before = (ROOT / 'templates/full_catalog.csv').read_bytes()
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'empty'
            _, progress = catalog.integrate(ROOT / 'templates/full_catalog.csv', output,
                                             kind='real', now=NOW)
            self.assertEqual(progress['real_collected_offers'], 0)
            self.assertEqual(checker.load_rows(output / 'checker_input.csv'), [])
        self.assertEqual(before, (ROOT / 'templates/full_catalog.csv').read_bytes())

    def test_round_trip_preserves_metadata_and_checker_results(self):
        before = FIXTURE.read_bytes()
        rows = catalog.load_catalog(FIXTURE, 'fictional')
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'run'
            summary, progress = catalog.integrate(FIXTURE, output, kind='fictional', now=NOW)
            self.assertIn('Rows: 3; eligible: 1; excluded: 2', summary)
            self.assertEqual(progress['distinct_offers_in_file'], 2)
            self.assertEqual(progress['variant_rows'], 3)
            self.assertEqual(progress['real_collected_offers'], 0)
            self.assertEqual(progress['remaining_to_125'], 125)
            with (output / 'fictional_full_validation_report.csv').open() as stream:
                report = list(csv.DictReader(stream))
            for source, result in zip(rows, report):
                for field in catalog.CATALOG_FIELDS:
                    self.assertEqual(source[field], result[field], field)
            self.assertIn('unavailable', report[1]['issues'])
            self.assertIn('price:', report[2]['issues'])
            projected = checker.load_rows(output / 'fictional_checker_input.csv')
            results, _ = checker.validate(projected, now=NOW)
            self.assertEqual([r['eligible'] for r in results], ['yes', 'no', 'no'])
            with self.assertRaises(ValueError):
                catalog.integrate(FIXTURE, output, kind='fictional', now=NOW)
            stored = json.loads((output / 'fictional_progress.json').read_text())
            self.assertEqual(stored, progress)
        self.assertEqual(before, FIXTURE.read_bytes())

    def test_mixing_unknown_columns_and_simulated_real_rows_rejected(self):
        rows = catalog.load_catalog(FIXTURE, 'fictional')
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'bad.csv'
            for changes in [dict(dataset_kind='real'), dict(permission_status='public_display')]:
                self.write_catalog(path, [dict(rows[0], **changes)])
                with self.assertRaises(ValueError):
                    catalog.load_catalog(path, 'fictional')
            self.write_catalog(path, [dict(rows[0], dataset_kind='real', permission_status='unverified')])
            with self.assertRaises(ValueError):
                catalog.load_catalog(path, 'real')
            self.write_catalog(path, [], catalog.CATALOG_FIELDS + ['unexpected'])
            with self.assertRaises(ValueError):
                catalog.load_catalog(path, 'fictional')

    def test_offer_counting_separate_from_variants(self):
        # Exercise the real-data counting path in memory with invented test rows.
        # No file is saved with invented rows labeled as real.
        rows = catalog.load_catalog(FIXTURE, 'fictional')
        with patch.object(catalog, 'load_catalog', return_value=rows):
            with tempfile.TemporaryDirectory() as directory:
                _, progress = catalog.integrate(FIXTURE, Path(directory) / 'counts',
                                                 kind='real', now=NOW)
                self.assertEqual(progress['real_collected_offers'], 2)
                rows[2]['offer_id'] = rows[0]['offer_id']
                rows[2]['retailer'] = 'Other Fictional Shop'
                _, progress = catalog.integrate(FIXTURE, Path(directory) / 'retailers',
                                                 kind='real', now=NOW)
                self.assertEqual(progress['real_collected_offers'], 2)
                rows[2]['catalog_status'] = 'candidate'
                _, progress = catalog.integrate(FIXTURE, Path(directory) / 'candidate',
                                                 kind='real', now=NOW)
                self.assertEqual(progress['real_collected_offers'], 1)


if __name__ == '__main__':
    unittest.main()
