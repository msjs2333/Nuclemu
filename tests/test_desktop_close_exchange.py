"""Native close files cross the HTTP service, CLI and a fresh service intact."""

from base64 import b64encode
from contextlib import closing
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import sqlite3
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from zipfile import ZipFile

from nuclemu.exchange import load_package
from nuclemu.results import Calibration
from nuclemu.web_service import WorkbenchService


class ServiceClient:
    """A real listener with a controllable physical clock, no desktop dependency."""

    def __init__(self, directory):
        self.now = 0
        self.service = WorkbenchService(directory=directory, clock=lambda: self.now).start()
        self.url = self.service.wait_ready(5)
        self.session = None

    def close(self):
        self.service.stop(force=True)
        if not self.service.join(5):
            raise AssertionError('Service did not stop')

    def post(self, route, *, raw=False, **data):
        request = Request(self.url + 'api/' + route, json.dumps(data).encode(),
                          {'Content-Type': 'application/json'})
        with urlopen(request, timeout=5) as response:
            body = response.read()
        return body if raw else json.loads(body)

    def state(self):
        with urlopen(self.url + 'api/state', timeout=5) as response:
            return json.load(response)

    def action(self, action, **data):
        return self.post('action', session=self.session, action=action, **data)

    def cached_sample(self, course):
        state = self.post('open', experiment=course, seed=187)
        self.session = state['id']
        self.action('configure', values={'source_present': 1})
        for output in state['definition']['outputs']:
            self.action('output', output=output['id'], enabled=True)
        if course == 'alpha':
            state = self.state()
            self.action('load_calibration', device='mca', calibration_context=state['calibration_context'],
                        calibration=Calibration('alpha', 'mca', 1024, 0, 0, 1000, 6, quantity='energy', unit='MeV').document())
            state = self.state()
            self.action('cache_calibration', device='mca', calibration_context=state['calibration_context'],
                        title='Energy calibration')
            self.action('start', device='mca')
        else:
            for device, seconds in (('counter', 1), ('counter_b', 5)):
                self.action('window_config', component='counter', device=device, window_s=seconds)
            self.action('start_group', component='counter')
        self.now = 3
        state = self.state()
        if course == 'alpha':
            self.action('snapshot', device='mca')
        else:
            self.action('snapshot_group', component='counter', device='counter', title='Three seconds',
                        acquisitions={d: state['instruments'][d]['acquisition']
                                      for d in ('counter', 'counter_b')})
        cached = load_package(self.post('download', raw=True, session=self.session, scope='experiment'))
        self.now = 5
        live = self.state()
        return cached, live


class DesktopCloseExchangeTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        self.clients = []
        self.addCleanup(self.stop_clients)

    def stop_clients(self):
        for client in reversed(self.clients):
            client.close()

    def client(self):
        client = ServiceClient(self.folder / f'store-{len(self.clients)}')
        self.clients.append(client)
        return client

    def inspect(self, path):
        result = subprocess.run([sys.executable, '-B', '-m', 'nuclemu', 'files', 'inspect', str(path)],
                                cwd=Path(__file__).resolve().parents[1], capture_output=True,
                                encoding='utf-8', timeout=15)
        self.assertEqual(result.returncode, 0, result.stderr)
        return json.loads(result.stdout)

    def reopen(self, path):
        client = self.client()
        state = client.post('open_package', file=b64encode(path.read_bytes()).decode())
        client.session = state['id']
        return client, state

    def assert_cached_items_reopen(self, path, expected):
        document = load_package(path)
        self.assertEqual(document['items'], expected['items'])
        listing = self.inspect(path)
        self.assertEqual({row['id'] for row in listing['items']}, {row['id'] for row in document['items']})
        client, state = self.reopen(path)
        self.assertTrue(state['portable_loaded'])
        self.assertFalse(state['any_running'])
        for item in document['items']:
            if item['kind'] != 'measurement':
                continue
            product = item['document']
            device = product['snapshot']['device']
            client.action('device', device=device)
            state = client.action('select', device=device, item_id=item['id'])
            self.assertEqual(state['selected_observation']['counts'],
                             [sum(row['counts'][i] for row in product['windows'])
                              for i in range(product['devices'][device]['channels'])])
            self.assertEqual(state['selected_observation']['exposure_s'], 3)
            self.assertEqual(state['selected_observation']['segments'], product['segments'])
            if device == 'mca':
                calibration = next(row['document'] for row in document['items']
                                   if row['id'] == item['calibration_id'])
                self.assertEqual(state['calibration'], calibration)
            exported = path.with_name(device + '.json')
            result = subprocess.run([sys.executable, '-B', '-m', 'nuclemu', 'files', 'export', str(path),
                                     '--item', item['id'], '--output', str(exported)],
                                    capture_output=True, encoding='utf-8', timeout=15)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn(product, [row['document'] for row in json.loads(exported.read_text(encoding='utf-8'))['items']])
        downloaded = load_package(client.post('download', raw=True, session=client.session, scope='experiment'))
        self.assertEqual(downloaded['items'], document['items'])
        if document['definition']['id'] == 'beta':
            choice = client.post('inspect_measurement', session=client.session, component='counter', device='counter')
            record = next(row for row in listing['records'] if row['kind'] == 'measurement')
            state = client.action('load_measurement', token=choice['token'], item_id=record['id'], overwrite=True)
            for item in document['items']:
                device = item['document']['snapshot']['device']
                expected_windows = item['document']['windows']
                actual_windows = state['counter_windows'][device]
                # Loading into a new instrument creates a local acquisition id;
                # the source identity was checked in the unchanged file above.
                keys = ('device', 'number', 'start_exposure_s', 'end_exposure_s', 'counts', 'complete')
                self.assertEqual([{k: row[k] for k in keys} for row in actual_windows],
                                 [{k: row[k] for k in keys} for row in expected_windows])
                self.assertEqual(state['instruments'][device]['exposure_s'], 3)
                self.assertTrue(all(row['acquisition'] == state['instruments'][device]['acquisition']
                                    for row in actual_windows))
        return document

    def test_three_second_cache_survives_native_close_at_five_cli_and_new_service(self):
        for course in ('alpha', 'beta'):
            with self.subTest(course=course):
                client = self.client()
                expected, live = client.cached_sample(course)
                self.assertTrue(live['any_running'])
                self.assertTrue(all(row['exposure_s'] == 5 for row in live['instruments'].values()))
                context = client.service.begin_close()
                self.assertEqual(context.session, client.session)
                self.assertTrue(context.has_uncached)
                self.assertTrue(context.filename.endswith('.nuclemu'))
                path = self.folder / f'{course}.nuclemu'
                result = client.service.save_close(context, path)
                self.assertEqual(Path(result.path), path)
                self.assertTrue(client.service.join(5))
                self.assertEqual(client.service.status().phase, 'stopped')
                document = self.assert_cached_items_reopen(path, expected)
                rows = [i['document'] for i in document['items'] if i['kind'] == 'measurement']
                self.assertTrue(all(row['snapshot']['exposure_s'] == 3 for row in rows))
                if course == 'beta':
                    by_device = {r['snapshot']['device']: r for r in rows}
                    self.assertEqual(len(by_device['counter']['windows']), 3)
                    self.assertTrue(all(row['complete'] for row in by_device['counter']['windows']))
                    self.assertEqual(len(by_device['counter_b']['windows']), 1)
                    self.assertFalse(by_device['counter_b']['windows'][0]['complete'])

    def test_reopened_spectrum_saves_same_item_and_applies_updated_live_calibration(self):
        producer = self.client()
        expected, _ = producer.cached_sample('alpha')
        source = self.folder / 'source.nuclemu'
        producer.service.save_close(producer.service.begin_close(), source)
        original = source.read_bytes()
        client, state = self.reopen(source)
        item = next(row for row in expected['items'] if row['kind'] == 'measurement')
        self.assertEqual(state['selected_observation']['exposure_s'], 3)
        self.assertEqual(state['calibration']['value2'], 6)
        client.action('select', device='mca', index=None)
        state = client.state()
        client.action('calibrate', device='mca', points=[0, 0, 1000, 3],
                      calibration_context=state['calibration_context'])
        state = client.state()
        client.action('cache_calibration', device='mca', title='Updated calibration',
                      calibration_context=state['calibration_context'])
        path = self.folder / 'copy.nuclemu'
        client.service.save_close(client.service.begin_close(), path)
        actual = load_package(path)
        self.assertEqual(actual['id'], expected['id'])
        self.assertIn(item, actual['items'])
        live_id = actual['live_calibrations']['mca']
        updated = next(row for row in actual['items'] if row['id'] == live_id)
        self.assertEqual(updated['document']['format'], 'nuclemu.calibration/3')
        self.assertEqual(updated['document']['value2'], 3)
        self.assertEqual(source.read_bytes(), original)
        again, state = self.reopen(path)
        self.assertFalse(state['any_running'])
        state = again.action('select', device='mca', item_id=item['id'])
        self.assertEqual(state['calibration']['value2'], 6)
        state = again.action('select', device='mca', index=None)
        self.assertEqual(state['calibration']['value2'], 3)

    def test_legacy_zip_and_bare_sqlite_are_rejected_by_desktop_service(self):
        client = self.client()
        producer = self.client()
        current, _ = producer.cached_sample('alpha')
        header = {key: value for key, value in current.items()
                  if key not in ('items', 'rounds', 'live_calibrations', 'analysis')}
        header['format'] = 'nuclemu.experiment/1'
        for device in header['definition']['devices']:
            device.pop('axis')
        with closing(sqlite3.connect(':memory:')) as db:
            db.executescript("""
                PRAGMA user_version=1;
                CREATE TABLE manifest (data TEXT NOT NULL);
                CREATE TABLE rounds (idx INTEGER PRIMARY KEY, data TEXT NOT NULL);
                CREATE TABLE items (id TEXT PRIMARY KEY, data TEXT NOT NULL);
                CREATE TABLE segments (item TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL,
                    PRIMARY KEY (item, idx));
            """)
            db.execute('INSERT INTO manifest VALUES(?)', (json.dumps(header),))
            db.commit()
            data = db.serialize()
        manifest = dict(format='nuclemu.package/1', version=1, schema=header['format'],
                        id=header['id'], experiment='alpha', database='experiment.sqlite3',
                        sha256=sha256(data).hexdigest())
        output = BytesIO()
        with ZipFile(output, 'w') as archive:
            archive.writestr('manifest.json', json.dumps(manifest))
            archive.writestr('experiment.sqlite3', data)
        for kind, payload in (('ZIP', output.getvalue()), ('bare SQLite', data)):
            with self.subTest(kind=kind), self.assertRaises(HTTPError) as raised:
                client.post('open_package', file=b64encode(payload).decode())
            self.assertEqual(raised.exception.code, 400)
            self.assertIsNone(client.service.active_session())
        self.assertEqual(client.post('open', experiment='alpha')['experiment'], 'alpha')
