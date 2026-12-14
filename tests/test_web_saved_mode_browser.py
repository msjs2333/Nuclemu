"""File selection rejects genuine previous layouts without changing the current round."""

from contextlib import closing
import csv
from hashlib import sha256
from io import BytesIO, StringIO
import json
from pathlib import Path
import sqlite3
import unittest
from zipfile import ZipFile

import test_catalog_records_browser as fixtures
from nuclemu.core import Session
from nuclemu.exchange import capture_session, export_item, package_bytes
from nuclemu.experiments import beta

if fixtures.sync_playwright:
    from playwright.sync_api import expect


def previous_package(document):
    """Use the v1 ZIP manifest and the matching v1 SQLite metadata."""
    with ZipFile(BytesIO(package_bytes(document))) as bundle:
        manifest = json.loads(bundle.read('manifest.json'))
        data = bundle.read('experiment.sqlite3')
    with closing(sqlite3.connect(':memory:')) as db:
        db.deserialize(data)
        metadata = json.loads(db.execute('SELECT data FROM manifest').fetchone()[0])
        metadata['format'] = 'nuclemu.experiment/1'
        for device in metadata['definition']['devices']:
            del device['axis']
        db.execute('UPDATE manifest SET data=?', (json.dumps(metadata),))
        db.execute('PRAGMA user_version=1')
        db.commit()
        data = db.serialize()
    manifest.update(format='nuclemu.package/1', version=1, schema='nuclemu.experiment/1',
                    sha256=sha256(data).hexdigest())
    output = BytesIO()
    with ZipFile(output, 'w') as bundle:
        bundle.writestr('manifest.json', json.dumps(manifest))
        bundle.writestr('experiment.sqlite3', data)
    return output.getvalue(), data


def previous_item(raw, fmt):
    """Reproduce the v1 counter-item layouts, including the CSV window header."""
    content = raw.decode('utf-8-sig')
    header, _, rows = content.partition('\n')
    item = json.loads(header[2:] if fmt == 'csv' else content)
    item['format'] = 'nuclemu.item/1'
    for device in item['definition']['devices']:
        del device['axis']
    measurement = item['items'][0]['document']
    measurement['format'] = 'nuclemu.measurement/1'
    for device in measurement['devices'].values():
        for field in ('axis', 'unit', 'time_unit'):
            del device[field]
    if fmt == 'json':
        return json.dumps(item).encode()
    output = StringIO(newline='')
    output.write('# ' + json.dumps(item) + '\n')
    writer = csv.DictWriter(output, fieldnames=(
        'experiment', 'device', 'window', 'channel', 'counts', 'exposure_s', 'parts',
    ), extrasaction='ignore')
    writer.writeheader()
    writer.writerows(csv.DictReader(StringIO(rows)))
    return output.getvalue().encode()


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class SavedModeBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter

    def state(self):
        return self.page.request.get(self.url + '/api/state').json()

    def test_previous_package_and_its_bare_sqlite_are_rejected_by_catalogue(self):
        source = capture_session(Session(beta.EXPERIMENT))
        zipped, database = previous_package(source)
        for name, content in (('old-package.nuclemu', zipped), ('old-sqlite.nuclemu', database)):
            with self.subTest(name=name):
                self.page.reload()
                path = Path(self.folder.name, name)
                path.write_bytes(content)
                self.page.locator('#open-package').set_input_files(path)
                expect(self.page.locator('#error')).not_to_be_empty()
                expect(self.page.locator('#catalog')).to_be_visible()
                self.assertIsNone(self.state())
                self.assertEqual(path.read_bytes(), content)
        path = Path(self.folder.name, 'current.nuclemu')
        path.write_bytes(package_bytes(source))
        fixtures.open_package(self, path)
        self.assertEqual(self.state()['experiment'], 'beta')

    def load_single_and_continue(self, fmt):
        source = Session(beta.EXPERIMENT, seed=187)
        source.set_output('beta_detector_b', True)
        source.start(3, device='counter_b')
        source.advance(3)
        snapshot = source.snapshot('counter_b')
        document = capture_session(source)
        path = Path(self.folder.name, f'one-window.{fmt}')
        original = export_item(document, document['items'][0]['id'], fmt)
        old_path = Path(self.folder.name, f'previous-window.{fmt}')
        old_path.write_bytes(previous_item(original, fmt))
        path.write_bytes(original)

        self.enter('beta')
        self.page.locator('[data-page=instrument]').click()
        self.page.locator('#start').click()
        expect(self.page.locator('#stop')).to_be_enabled()
        self.now = 1
        fixtures.expect_counter_exposure(self.page, 1)
        self.page.locator('#stop').click()
        expect(self.page.locator('#start')).to_be_enabled()
        before = self.state()

        def choose(file):
            with self.page.expect_file_chooser() as choosing:
                fixtures.measurement_operation(self.page, 'file')
            choosing.value.set_files(file)

        choose(old_path)
        expect(self.page.locator('#error')).not_to_be_empty()
        expect(self.page.locator('#measurement-load')).not_to_be_visible()
        self.assertEqual(self.state()['instruments'], before['instruments'])
        self.assertEqual(self.state()['product'], before['product'])
        self.assertEqual(self.state()['records'], before['records'])

        self.page.locator('[data-page=records]').click()
        with self.page.expect_file_chooser() as importing:
            self.page.locator('#choose-import').click()
        importing.value.set_files(old_path)
        expect(self.page.locator('#error')).not_to_be_empty()
        expect(self.page.locator('#import-choice')).not_to_be_visible()
        self.assertEqual(self.state()['records'], before['records'])

        self.page.locator('[data-page=instrument]').click()
        choose(path)
        expect(self.page.locator('#measurement-load')).to_be_visible()
        self.page.locator('#measurement-confirm').click()
        expect(self.page.locator('#measurement-load')).not_to_be_visible()
        current = self.state()
        self.assertEqual(current['instruments']['counter_b']['counts'], list(snapshot.counts))
        self.assertEqual(current['instruments']['counter_b']['exposure_s'], 3)
        self.assertEqual(current['instruments']['counter'], before['instruments']['counter'])

        self.page.locator('#start').click()
        expect(self.page.locator('#stop')).to_be_enabled()
        self.now = 2
        fixtures.expect_counter_exposure(self.page, 4, 'counter_b')
        windows = self.server.app.lab.work.session.instrument_windows('counter_b')
        self.assertEqual([w.counts for w in windows[:3]], [w.counts for w in snapshot.windows])
        self.assertEqual(path.read_bytes(), original)

    def test_old_csv_rejected_and_current_csv_continues(self):
        self.load_single_and_continue('csv')

    def test_old_json_rejected_and_current_json_continues(self):
        self.load_single_and_continue('json')
