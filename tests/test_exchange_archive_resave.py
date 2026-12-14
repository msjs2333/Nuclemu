"""Resaving explicit records keeps UUID references distinct from imported copies."""

from base64 import b64encode
from contextlib import closing
from copy import deepcopy
from dataclasses import replace
import json
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
import unittest

from nuclemu.core import Axis, Device, Experiment, Session, SignalOutput
from nuclemu.exchange import (bind_calibration, cache_calibration, capture_session,
                              import_item, load_package, package_bytes)
from nuclemu.results import Calibration
from nuclemu.web_portable import open_portable
from nuclemu.web_session import Application


class ArchiveResaveIdentityTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        experiment = Experiment(
            'saved-spectrum', 'Saved spectrum', '', (),
            (Device('mca', 'spectrum', 'MCA', 8, input='output', axis=Axis('energy', 'MeV')),),
            lambda settings, start, end, rng: {'output': (0, 5, 0, 0, 0, 0, 0, 0)},
            outputs=(SignalOutput('output', 'Detector', 8),),
        )
        session = Session(experiment, seed=187)
        session.set_output('output', True)
        for _ in range(2):
            session.start(1, device='mca')
            session.advance(1)
            session.snapshot('mca')
            session.clear(device='mca')
        self.original = capture_session(session)

        def unavailable(*args):
            raise AssertionError('Reopening saved readings must not run a model')

        self.definition = replace(experiment, model=unavailable)
        self.app = Application({experiment.id: self.definition}, self.folder, clock=lambda: 0)

    def reopen(self, doc):
        return open_portable(package_bytes(doc), self.app.definitions, self.app.store, lambda: 0)

    def resave(self, lab):
        path = self.folder / 'resaved.nuclemu'
        path.write_bytes(lab.portable_download()[2])
        return load_package(path)

    def test_same_source_copy_does_not_make_original_selection_ambiguous(self):
        doc = deepcopy(self.original)
        original = doc['items'][0]
        copy_id = import_item(doc, self.original, original['id'])
        copied = doc['items'].pop()
        self.assertEqual(copied['id'], copy_id)
        self.assertNotEqual(copy_id, original['id'])
        self.assertEqual(copied['source'], original['source'])
        self.assertEqual(copied['document']['snapshot']['id'], original['document']['snapshot']['id'])
        doc['items'].insert(0, copied)
        lab = self.reopen(doc)
        index, = lab.work.lab.view.item_indices[original['id']]
        lab.act(dict(action='select', index=index, device='mca'))
        result = self.resave(lab)
        self.assertEqual(result['analysis']['mca']['selected'], original['id'])
        self.assertEqual(result['items'], doc['items'])
        again = self.reopen(result)
        self.assertEqual(again.saved_observation('selected')['id'], original['id'])
        self.assertEqual(self.resave(again)['analysis']['mca']['selected'], original['id'])
        self.assertEqual(again.work.session.instrument('mca').exposure_s, 0)

    def test_analysis_roles_round_trip_with_same_source_copies(self):
        doc = deepcopy(self.original)
        for original in self.original['items']:
            import_item(doc, self.original, original['id'])
        first, second = [item['id'] for item in self.original['items']]
        lab = self.reopen(doc)
        lab.select_saved_item('selected', second)
        lab.select_saved_item('reference', first)
        index, = lab.work.lab.view.item_indices[second]
        lab.analysis['mca']['background'] = index
        result = self.resave(lab)
        self.assertEqual({key: result['analysis']['mca'][key] for key in ('selected', 'reference', 'background')},
                         {'selected': second, 'reference': first, 'background': second})
        self.assertEqual(result['items'], doc['items'])

    def test_existing_uuid_reference_to_imported_copy_is_preserved(self):
        doc = deepcopy(self.original)
        copy_id = import_item(doc, self.original, doc['items'][0]['id'])
        doc['analysis']['mca'] = {'selected': copy_id}
        lab = self.reopen(doc)
        self.assertEqual(lab.saved_observation('selected')['id'], copy_id)
        result = self.resave(lab)
        self.assertEqual(result['analysis']['mca']['selected'], copy_id)
        self.assertEqual(result['items'], doc['items'])

    def test_new_live_calibration_does_not_rebind_imported_copy(self):
        doc = deepcopy(self.original)
        calibration = Calibration(self.definition.id, 'mca', 8, 0, 0, 7, 7,
                                  quantity='energy', unit='MeV')
        original_id = doc['items'][0]['id']
        calibration_id = cache_calibration(doc, calibration)
        bind_calibration(doc, original_id, calibration_id)
        copy_id = import_item(doc, deepcopy(doc), original_id)
        copied = deepcopy(next(item for item in doc['items'] if item['id'] == copy_id))
        lab = self.reopen(doc)
        lab.act(dict(action='select', index=None, device='mca'))
        lab.act(dict(action='calibrate', device='mca', points=[0, 0, 7, 8],
                     calibration_context=lab.calibration_context()))
        lab.act(dict(action='cache_calibration', device='mca', title='New calibration',
                     calibration_context=lab.calibration_context()))
        result = self.resave(lab)
        reference = result['live_calibrations']['mca']
        self.assertNotEqual(reference, calibration_id)
        items = {item['id']: item for item in result['items']}
        self.assertEqual(items[reference]['document']['value2'], 8)
        self.assertEqual(items[original_id]['calibration_id'], calibration_id)
        self.assertEqual(items[copy_id], copied)

    def test_legacy_local_archive_and_draft_are_rejected_without_mutating_database(self):
        path = self.app.store.database_path
        old_definition = deepcopy(self.original['definition'])
        old_definition['id'] = 'alpha'
        old_definition['outputs'] = []
        old_definition['devices'] = [dict(id='mca', kind='spectrum', channels=1024, label='MCA')]
        values = [0] * 1024
        values[500] = 172
        product = dict(format='nuclemu.measurement/1', experiment='alpha', seed=187,
                       devices={'mca': dict(kind='spectrum', channels=1024)})
        settings = {'foil_um': 2.5}
        legacy = dict(definition=old_definition, device='mca', settings=settings, time_s=2.25, analysis={},
                      calibrations={'mca': dict(experiment='alpha', device='mca', channels=1024,
                                               channel1=0, energy1=0, channel2=1000, energy2=6)},
                      product=product)
        row = dict(acquisition=1, start_s=0, end_s=2.25, settings=settings, readings={'mca': values})
        with closing(sqlite3.connect(path)) as db, db:
            db.executescript("""
                CREATE TABLE archives (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL,
                    time_s REAL NOT NULL, metadata TEXT NOT NULL, updated TEXT NOT NULL);
                CREATE TABLE segments (archive TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL,
                    PRIMARY KEY (archive, idx));
            """)
            for kind in ('archive', 'draft'):
                db.execute("INSERT INTO archives VALUES (?, ?, ?, ?, ?, ?)",
                           (kind, kind, 'Old alpha', 2.25, json.dumps(legacy), '2026-11-01T00:00:00Z'))
                db.execute("INSERT INTO segments VALUES (?, 0, ?)", (kind, json.dumps(row)))
        before = path.read_bytes()
        self.assertNotIn('history', self.app.catalog())
        for kind in ('archive', 'draft'):
            with self.subTest(kind=kind), self.assertRaises(ValueError):
                self.app.open({kind: kind})
        with self.assertRaises(ValueError):
            self.app.request('/api/open_package', {'file': b64encode(before).decode()})
        self.assertIsNone(self.app.lab)
        self.assertEqual(path.read_bytes(), before)


if __name__ == '__main__':
    unittest.main()
