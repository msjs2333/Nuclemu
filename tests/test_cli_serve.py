"""Explicit server modes keep desktop dependencies out of terminal service startup."""
from base64 import b64encode
from contextlib import closing, redirect_stderr, redirect_stdout
from http.client import HTTPConnection
from io import StringIO
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import types
import unittest
from unittest.mock import Mock, patch
from urllib.parse import urlsplit

from nuclemu.cli import main


class ServeCliTests(unittest.TestCase):
    def test_mode_is_required_and_mutually_exclusive_before_starting(self):
        for flags in ([], ['--gui', '--no-gui']):
            with self.subTest(flags=flags), patch('nuclemu.cli.discover') as discover:
                with redirect_stderr(StringIO()), self.assertRaises(SystemExit) as error:
                    main(['serve', *flags])
                self.assertEqual(error.exception.code, 2)
                discover.assert_not_called()

    def test_headless_forwards_both_path_positions_without_browser_or_desktop(self):
        web = types.ModuleType('nuclemu.web')
        web.launch = Mock()
        with patch.dict(sys.modules, {'nuclemu.web': web, 'nuclemu.desktop': None, 'tkinter': None}):
            self.assertEqual(main(['--path', 'first', 'serve', '--no-gui', '--path', 'second']), 0)
        web.launch.assert_called_once_with(paths=['first', 'second'], open_browser=False)

    def test_headless_only_loads_course_directories_from_cli_paths(self):
        from nuclemu.catalog import discover
        from nuclemu.core import Session
        from nuclemu.exchange import capture_session, package_bytes
        from nuclemu.web_service import WorkbenchService

        join = WorkbenchService.join
        with TemporaryDirectory() as folder:
            directory = Path(folder)
            trusted = directory / 'trusted'
            trusted.mkdir()
            course = Path(__file__).resolve().parents[1] / 'examples' / 'courses' / 'split_signal.py'
            (trusted / 'teacher.py').write_bytes(course.read_bytes())
            foreign = directory / 'request-path'
            foreign.mkdir()
            marker = directory / 'unexpected-import'
            (foreign / 'foreign.py').write_text(
                f'from pathlib import Path\nPath({str(marker)!r}).touch()\n', encoding='utf-8')

            package = capture_session(Session(discover()['beta']))
            package['paths'] = [str(foreign)]
            payload = dict(file=b64encode(package_bytes(package)).decode(), paths=[str(foreign)])
            checked = Mock()

            def check_then_stop(service, timeout=None):
                if timeout is not None:
                    try:
                        url = urlsplit(service.wait_ready(3))
                        with closing(HTTPConnection(url.hostname, url.port, timeout=3)) as client:
                            client.request('GET', '/api/catalog')
                            response = client.getresponse()
                            self.assertEqual(response.status, 200)
                            self.assertIn('split-signal', {entry['id'] for entry in json.load(response)['experiments']})
                            client.request('POST', '/api/open_package', json.dumps(payload),
                                           {'Content-Type': 'application/json'})
                            response = client.getresponse()
                            self.assertEqual(response.status, 200)
                            self.assertEqual(json.load(response)['experiment'], 'beta')
                        self.assertFalse(marker.exists())
                        checked()
                    finally:
                        service.stop(force=True)
                    self.assertTrue(join(service, 3))
                    return True
                return join(service, timeout)

            with patch.object(Path, 'home', return_value=directory), redirect_stdout(StringIO()), \
                    patch.object(WorkbenchService, 'join', check_then_stop), patch('nuclemu.web.webbrowser.open') as browser:
                self.assertEqual(main(['serve', '--no-gui', '--path', str(trusted)]), 0)
            checked.assert_called_once_with()
            browser.assert_not_called()

    def test_desktop_forwards_paths_without_entering_the_browser_launcher(self):
        desktop = types.ModuleType('nuclemu.desktop')
        desktop.launch = Mock()
        with patch.dict(sys.modules, {'nuclemu.desktop': desktop, 'nuclemu.web': None}):
            self.assertEqual(main(['serve', '--gui', '--path', 'course']), 0)
        desktop.launch.assert_called_once_with(paths=['course'], new_instance=False, startup_updates=False)

    def test_explicit_new_instance_is_forwarded_only_to_desktop(self):
        desktop = types.ModuleType('nuclemu.desktop')
        desktop.launch = Mock()
        with patch.dict(sys.modules, {'nuclemu.desktop': desktop}):
            self.assertEqual(main(['serve', '--gui', '--new-instance', '--path', 'course']), 0)
        desktop.launch.assert_called_once_with(paths=['course'], new_instance=True, startup_updates=False)
        with redirect_stderr(StringIO()), self.assertRaises(SystemExit) as error:
            main(['serve', '--no-gui', '--new-instance'])
        self.assertEqual(error.exception.code, 2)

    def test_service_interrupt_is_a_clean_exit_and_startup_error_is_nonzero(self):
        for gui in (False, True):
            module = types.ModuleType('nuclemu.desktop' if gui else 'nuclemu.web')
            module.launch = Mock(side_effect=KeyboardInterrupt)
            flags = ['serve', '--gui' if gui else '--no-gui']
            with patch.dict(sys.modules, {module.__name__: module}):
                self.assertEqual(main(flags), 0)
                module.launch.side_effect = OSError('controlled startup failure')
                output = StringIO()
                with redirect_stderr(output), self.assertRaises(SystemExit) as error:
                    main(flags)
                self.assertEqual(error.exception.code, 2)
                self.assertIn('controlled startup failure', output.getvalue())
                if gui:
                    self.assertIn('nuclemu serve --no-gui', output.getvalue())

    def test_old_gui_still_uses_the_browser_launcher_defaults(self):
        web = types.ModuleType('nuclemu.web')
        web.launch = Mock()
        with patch.dict(sys.modules, {'nuclemu.web': web, 'nuclemu.desktop': None}):
            self.assertEqual(main(['gui', '--path', 'course']), 0)
        web.launch.assert_called_once_with(paths=['course'])

    def test_unavailable_desktop_reports_headless_alternative_before_service_start(self):
        tkinter = types.ModuleType('tkinter')
        tkinter.TclError = type('TclError', (Exception,), {})
        tkinter.Tk = Mock(side_effect=tkinter.TclError('display unavailable'))
        output = StringIO()
        with patch.dict(sys.modules, {'tkinter': tkinter, 'nuclemu.web_service': None}):
            with redirect_stderr(output), self.assertRaises(SystemExit) as error:
                main(['serve', '--gui'])
        self.assertEqual(error.exception.code, 2)
        self.assertIn('display unavailable', output.getvalue())
        self.assertIn('nuclemu serve --no-gui', output.getvalue())

    def test_parser_error_does_not_import_window_dependencies(self):
        code = """from nuclemu.cli import main
import sys
try:
    main(['serve'])
except SystemExit as error:
    assert error.code == 2
assert 'nuclemu.desktop' not in sys.modules
assert 'tkinter' not in sys.modules
assert 'nuclemu.web' not in sys.modules
"""
        result = subprocess.run([sys.executable, '-c', code], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
