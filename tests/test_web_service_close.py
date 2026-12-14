"""Native close rounds preserve files, measurements and newer browser sessions."""

from base64 import b64encode
from copy import deepcopy
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
from threading import Event, Thread
import unittest
from unittest.mock import patch

from nuclemu.exchange import load_package, package_bytes
from nuclemu.web_service import StaleCloseError, WorkbenchService
from tests.test_web_instrument_records import course


class ServiceCloseTests(unittest.TestCase):
    def setUp(self):
        self.folder = TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.now = 0
        with patch('nuclemu.web.discover', return_value={'boxes': course()}):
            self.service = WorkbenchService(directory=self.folder.name, clock=lambda: self.now).start()
            self.service.wait_ready(3)
        self.addCleanup(self.stop)
        self.server = self.service._server
        self.app = self.server.app
        self.target = Path(self.folder.name) / '实验.nuclemu'

    def stop(self):
        self.service.stop(force=True)
        self.assertTrue(self.service.join(3))

    def request(self, route, **data):
        with self.server.app_lock:
            return self.app.request(route, data)

    def action(self, action, **data):
        return self.request('/api/action', session=self.app.lab.id, action=action, **data)

    def open_cached(self):
        self.request('/api/open', experiment='boxes')
        self.action('output', output='detector', enabled=True)
        self.action('window_config', component='pair', device='b', window_s=5)
        self.action('start_group', component='pair')
        self.now = 3
        self.action('snapshot_group', component='pair', device='a', title='3 seconds',
                    acquisitions={'a': 1, 'b': 1})
        self.now = 5

    def test_idle_begin_stops_and_pre_start_begin_cancels(self):
        self.assertIsNone(self.service.begin_close())
        self.assertFalse(self.server.accepting_requests)
        self.assertTrue(self.service.join(3))
        other = WorkbenchService()
        self.assertIsNone(other.begin_close())
        self.assertEqual(other.status().phase, 'stopped')
        self.assertIsNone(other.begin_close())
        self.assertEqual(other.status().phase, 'stopped')

    def test_failed_service_close_preserves_terminal_phase(self):
        import socket
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            listener.listen()
            other = WorkbenchService(port=listener.getsockname()[1], directory=self.folder.name).start()
            with self.assertRaises(OSError):
                other.wait_ready(3)
            self.assertTrue(other.join(3))
            self.assertEqual(other.status().phase, 'failed')
            self.assertIsNone(other.begin_close())
            self.assertEqual(other.status().phase, 'failed')
            self.assertTrue(other.join(0))

    def test_idle_begin_rejects_an_already_accepted_browser_open(self):
        from http.client import HTTPConnection
        from nuclemu import web
        import json
        accepted, results = Event(), []
        original = web.WorkbenchHandler.do_POST
        def observed(handler):
            accepted.set()
            return original(handler)
        def browser_open():
            connection = HTTPConnection(*self.server.server_address, timeout=3)
            try:
                connection.request('POST', '/api/open', json.dumps(dict(experiment='boxes')),
                                   {'Content-Type': 'application/json'})
                response = connection.getresponse()
                results.append(response.status)
                response.read()
            finally:
                connection.close()
        with patch.object(web.WorkbenchHandler, 'do_POST', observed):
            with self.server.app_lock:
                thread = Thread(target=browser_open)
                thread.start()
                self.assertTrue(accepted.wait(2))
                self.assertIsNone(self.service.begin_close())
            thread.join(3)
        self.assertFalse(thread.is_alive())
        self.assertEqual(results, [503])
        self.assertIsNone(self.app.lab)

    def test_begin_reuses_browser_confirmation_and_cancel_resumes_running_gates(self):
        self.open_cached()
        token = self.action('freeze')['confirmation_id']
        context = self.service.begin_close()
        self.assertEqual(context.confirmation_id, token)
        self.assertEqual(context.session, self.app.lab.id)
        self.assertTrue(context.has_uncached)
        self.assertTrue(context.filename.endswith('.nuclemu'))
        self.now = 30
        self.service.cancel_close(context)
        self.now = 31
        with self.server.app_lock:
            state = self.app.state()
        self.assertFalse(state['frozen'])
        self.assertTrue(state['running'])
        self.assertEqual(state['instruments']['b']['exposure_s'], 6)
        self.assertEqual(len(self.app.lab.work.session.snapshots), 2)
        self.assertTrue(self.server.accepting_requests)

    def test_save_writes_cached_three_seconds_and_stops_after_replace(self):
        self.open_cached()
        context = self.service.begin_close()
        self.service.save_close(context, self.target)
        self.assertTrue(self.service.join(3))
        self.assertIsNone(self.app.lab)
        self.assertFalse(self.server.accepting_requests)
        doc = load_package(self.target)
        self.assertEqual(len(doc['items']), 2)
        for item in doc['items']:
            self.assertEqual(item['document']['snapshot']['exposure_s'], 3)
        self.assertFalse(list(self.target.parent.glob('.*.tmp')))

    def test_save_overwrites_248_character_filename_and_reopens_without_temp_residue(self):
        from nuclemu.web_portable import open_portable
        self.open_cached()
        context = self.service.begin_close()
        target = self.target.with_name('n' * 240 + '.nuclemu')
        self.assertEqual(len(target.name), 248)
        target.write_bytes(b'previous valid filesystem name')
        before = set(target.parent.iterdir())
        self.service.save_close(context, target)
        self.assertTrue(self.service.join(3))
        self.assertEqual(set(target.parent.iterdir()), before)
        document = load_package(target)
        self.assertEqual(len(document['items']), 2)
        self.assertTrue(all(item['document']['snapshot']['exposure_s'] == 3 for item in document['items']))
        reopened = open_portable(target.read_bytes(), {'boxes': course()}, self.app.store, lambda: self.now)
        self.assertEqual(reopened.exchange.document['items'], document['items'])

    def test_write_failure_keeps_original_cache_round_and_allows_retry(self):
        self.open_cached()
        context = self.service.begin_close()
        snapshots = self.app.lab.work.session.snapshots
        self.target.write_bytes(b'original')
        with patch('os.fsync', side_effect=OSError('disk full')):
            with self.assertRaisesRegex(OSError, 'disk full'):
                self.service.save_close(context, self.target)
        self.assertEqual(self.target.read_bytes(), b'original')
        self.assertEqual(self.app.lab.work.session.snapshots, snapshots)
        self.assertTrue(self.app.lab.frozen)
        self.assertEqual(self.app.lab.confirmation_id, context.confirmation_id)
        self.assertFalse(list(self.target.parent.glob('.*.tmp')))
        self.service.save_close(context, self.target)
        self.assertEqual(len(load_package(self.target)['items']), 2)

    def test_replace_failure_can_return_to_running_session(self):
        self.open_cached()
        context = self.service.begin_close()
        self.target.write_bytes(b'original')
        with patch('os.replace', side_effect=OSError('access denied')):
            with self.assertRaisesRegex(OSError, 'access denied'):
                self.service.save_close(context, self.target)
        self.assertEqual(self.target.read_bytes(), b'original')
        self.service.cancel_close(context)
        self.assertFalse(self.app.lab.frozen)
        self.assertEqual(self.service.status().phase, 'ready')

    def test_export_failure_keeps_confirmation_and_file(self):
        self.open_cached()
        context = self.service.begin_close()
        self.target.write_bytes(b'original')
        with patch('nuclemu.web_exchange.package_download', side_effect=OSError('encode failed')):
            with self.assertRaisesRegex(OSError, 'encode failed'):
                self.service.save_close(context, self.target)
        self.assertEqual(self.target.read_bytes(), b'original')
        self.assertEqual(self.app.lab.confirmation_id, context.confirmation_id)
        self.service.cancel_close(context)

    def test_old_context_cannot_cancel_discard_or_save_a_new_confirmation(self):
        self.open_cached()
        old = self.service.begin_close()
        self.action('continue', confirmation_id=old.confirmation_id)
        new = self.service.begin_close()
        self.assertNotEqual(old.confirmation_id, new.confirmation_id)
        for operation in (self.service.cancel_close, self.service.discard_close,
                          lambda context: self.service.save_close(context, self.target)):
            with self.assertRaisesRegex(StaleCloseError, '过期'):
                operation(old)
        self.assertEqual(self.app.lab.confirmation_id, new.confirmation_id)
        self.assertFalse(self.target.exists())

    def test_slow_write_is_unlocked_and_rechecks_before_overwriting_or_closing_new_session(self):
        self.open_cached()
        context = self.service.begin_close()
        self.target.write_bytes(b'original')
        entered, release = Event(), Event()
        errors = []
        def slow_sync(fd):
            entered.set()
            if not release.wait(3):
                raise TimeoutError('test writer not released')
        def save():
            try:
                self.service.save_close(context, self.target)
            except Exception as error:
                errors.append(error)
        with patch('os.fsync', side_effect=slow_sync):
            thread = Thread(target=save)
            thread.start()
            try:
                self.assertTrue(entered.wait(3))
                self.action('continue', confirmation_id=context.confirmation_id)
                token = self.action('freeze')['confirmation_id']
                self.action('discard', confirmation_id=token)
                state = self.request('/api/open', experiment='boxes', seed=99)
                new_id = state['id']
            finally:
                release.set()
                thread.join(3)
        self.assertFalse(thread.is_alive())
        self.assertEqual(len(errors), 1)
        self.assertIsInstance(errors[0], ValueError)
        self.assertEqual(self.app.lab.id, new_id)
        self.assertFalse(self.app.lab.frozen)
        self.assertEqual(self.target.read_bytes(), b'original')
        self.assertEqual(self.service.status().phase, 'ready')
        self.assertFalse(list(self.target.parent.glob('.*.tmp')))

    def test_discard_closes_confirmed_session_and_gates_new_opens(self):
        self.open_cached()
        context = self.service.begin_close()
        self.service.discard_close(context)
        self.assertIsNone(self.app.lab)
        self.assertFalse(self.server.accepting_requests)
        self.assertTrue(self.service.join(3))

    def test_reopened_package_can_save_a_copy_without_mutating_source(self):
        self.open_cached()
        source = self.target.with_name('source.nuclemu')
        source.write_bytes(self.request('/api/download', session=self.app.lab.id, scope='experiment')[2])
        original = source.read_bytes()
        token = self.action('freeze')['confirmation_id']
        self.action('discard', confirmation_id=token)
        state = self.request('/api/open_package', file=b64encode(original).decode())
        self.assertFalse(state['any_running'])
        context = self.service.begin_close()
        self.assertFalse(context.has_uncached)
        self.service.save_close(context, self.target)
        self.assertEqual(load_package(self.target)['items'], load_package(original)['items'])
        self.assertEqual(source.read_bytes(), original)

    def test_ordinary_export_value_error_is_not_stale_and_can_cancel(self):
        self.open_cached()
        context = self.service.begin_close()
        with patch.object(self.app.lab, 'portable_download', side_effect=ValueError('bad export')):
            with self.assertRaisesRegex(ValueError, 'bad export') as raised:
                self.service.save_close(context, self.target)
        self.assertNotIsInstance(raised.exception, StaleCloseError)
        self.service.cancel_close(context)
        self.assertFalse(self.app.lab.frozen)

    def test_reopened_package_keeps_ids_extra_items_and_updated_analysis(self):
        from uuid import uuid4
        self.open_cached()
        original = load_package(self.request('/api/download', session=self.app.lab.id, scope='experiment')[2])
        extra = deepcopy(next(item for item in original['items'] if 'group' not in item))
        extra['id'] = str(uuid4())
        extra['source'] = dict(package=str(uuid4()), item=str(uuid4()))
        original['items'].append(extra)
        token = self.action('freeze')['confirmation_id']
        self.action('discard', confirmation_id=token)
        self.request('/api/open_package', file=b64encode(package_bytes(original)).decode())
        target = next(item for item in original['items'] if item['document']['snapshot']['device'] == 'a')
        self.action('select', device='a', item_id=target['id'])
        self.action('analysis', device='a', rate_axis=True)
        context = self.service.begin_close()
        self.service.save_close(context, self.target)
        actual = load_package(self.target)
        self.assertEqual(actual['id'], original['id'])
        self.assertEqual(actual['items'], original['items'])
        self.assertTrue(actual['analysis']['a']['rate_axis'])
        self.assertEqual(actual['analysis']['a']['selected'], target['id'])

    def test_exit_save_rejects_working_database_and_hardlink_without_losing_data(self):
        from contextlib import closing
        import os
        self.open_cached()
        database = self.app.store.database_path
        with closing(sqlite3.connect(database)) as db, db:
            db.execute('CREATE TABLE existing_data (name TEXT)')
            db.execute('INSERT INTO existing_data VALUES (?)', ('keep',))
        alias = database.with_name('database-alias.nuclemu')
        os.link(database, alias)
        context = self.service.begin_close()
        original = database.read_bytes()
        for target in (database, alias):
            with self.subTest(target=target):
                with self.assertRaisesRegex(ValueError, '工作库'):
                    self.service.save_close(context, target)
                self.assertEqual(database.read_bytes(), original)
                self.assertEqual(self.app.lab.confirmation_id, context.confirmation_id)
                self.assertEqual(self.service.status().phase, 'ready')
        self.service.save_close(context, self.target)
        self.assertTrue(self.service.join(3))
        self.assertEqual(len(load_package(self.target)['items']), 2)

    def test_exit_save_protects_database_file_symlink_target(self):
        self.open_cached()
        self.app.store.database_path.write_bytes(b"reserved working database")
        backing = Path(self.folder.name) / 'actual-database.sqlite3'
        database = self.app.store.database_path
        database.rename(backing)
        try:
            database.symlink_to(backing)
        except OSError as error:
            backing.rename(database)
            self.skipTest(f'Cannot create database symlink on this filesystem: {error}')
        context = self.service.begin_close()
        original = backing.read_bytes()
        with self.assertRaisesRegex(ValueError, '工作库'):
            self.service.save_close(context, backing)
        self.assertEqual(backing.read_bytes(), original)
        self.service.cancel_close(context)
        self.assertFalse(self.app.lab.frozen)

    def test_exit_save_does_not_create_the_working_database(self):
        self.open_cached()
        database = self.app.store.database_path
        self.assertFalse(database.exists())
        context = self.service.begin_close()
        self.service.save_close(context, self.target)
        self.assertFalse(database.exists())
        self.assertEqual(len(load_package(self.target)['items']), 2)

    def test_database_path_keeps_relative_folder_binding_without_creating_a_database(self):
        import os
        from nuclemu.web_store import WorkbenchStore
        original = Path.cwd()
        try:
            os.chdir(self.folder.name)
            store = WorkbenchStore('relative-workbench')
        finally:
            os.chdir(original)
        expected = Path(self.folder.name) / 'relative-workbench' / 'workbench.sqlite3'
        self.assertEqual(store.database_path, expected)
        self.assertFalse(expected.parent.exists())

    def test_exit_save_rechecks_database_alias_after_slow_file_write(self):
        import os
        self.open_cached()
        self.app.store.database_path.write_bytes(b"reserved working database")
        context = self.service.begin_close()
        database = self.app.store.database_path
        original = database.read_bytes()
        sync = os.fsync
        def alias_during_write(fd):
            os.link(database, self.target)
            sync(fd)
        with patch('os.fsync', side_effect=alias_during_write):
            with self.assertRaisesRegex(ValueError, '工作库'):
                self.service.save_close(context, self.target)
        self.assertEqual(database.read_bytes(), original)
        self.assertEqual(self.target.read_bytes(), original)
        self.assertFalse(list(self.target.parent.glob('.*.tmp')))
        self.service.cancel_close(context)
        self.assertFalse(self.app.lab.frozen)

if __name__ == '__main__':
    unittest.main()
