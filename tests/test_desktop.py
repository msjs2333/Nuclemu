"""Desktop import stays headless; optional real Tk checks exercise its service owner."""

import json
import os
from pathlib import Path
import socket
import subprocess
import sys
from tempfile import TemporaryDirectory
import time
import unittest
from unittest.mock import patch
from urllib.request import Request, urlopen

from nuclemu import desktop
from nuclemu import desktop_dpi
from nuclemu import desktop_chrome


class DesktopImportTests(unittest.TestCase):
    def test_caption_icon_is_owned_until_root_destroy_and_big_icon_is_untouched(self):
        from types import SimpleNamespace
        from unittest.mock import Mock
        root, library = Mock(), Mock()
        library.CreateIcon.return_value = 123
        library.SendMessageW.return_value = 456
        library.IsWindow.return_value = True
        library.SetWindowThemeAttribute.return_value = 0
        with patch('sys.platform', 'win32'), patch('ctypes.WinDLL', return_value=library, create=True):
            self.assertTrue(desktop_chrome.blend_windows_caption(root))
        release = root.bind.call_args.args[1]
        self.assertEqual(library.SendMessageW.call_args.args[1:], (0x80, 0, 123))
        release(SimpleNamespace(widget=object()))
        library.DestroyIcon.assert_not_called()
        release(SimpleNamespace(widget=root))
        self.assertEqual(library.SendMessageW.call_args.args[1:], (0x80, 0, 456))
        library.DestroyIcon.assert_called_once_with(123)
        release(SimpleNamespace(widget=root))
        library.DestroyIcon.assert_called_once_with(123)

    def test_other_platforms_do_not_load_windows_caption_apis(self):
        with patch('sys.platform', 'linux'), patch('ctypes.WinDLL', create=True) as load:
            self.assertFalse(desktop_chrome.blend_windows_caption(None))
            load.assert_not_called()

    def test_windows_waits_for_first_map_and_idle_paint_only(self):
        from types import SimpleNamespace
        from unittest.mock import Mock
        root = Mock(master=None)
        transitions = []
        def attribute(hwnd, key, value, size):
            self.assertEqual((hwnd, key), (123, 13))
            transitions.append(bool(value._obj.value))
            return 0
        desktop_chrome._defer_first_frame(root, 123, attribute)
        mapped = root.bind.call_args.args[1]
        mapped(SimpleNamespace(widget=object()))
        root.after_idle.assert_not_called()
        mapped(SimpleNamespace(widget=root))
        root.unbind.assert_called_once_with('<Map>', root.bind.return_value)
        self.assertEqual(transitions, [True])
        root.after_idle.call_args.args[0]()
        self.assertEqual(transitions, [True, False])
        root.update_idletasks.assert_called_once()
        root.update.assert_not_called()

        unavailable = Mock()
        desktop_chrome._defer_first_frame(unavailable, 123, Mock(return_value=-1))
        unavailable.bind.assert_not_called()

    def test_import_does_not_initialize_tk_or_the_web_service(self):
        result = subprocess.run([sys.executable, '-c',
            "import sys; import nuclemu.desktop; "
            "assert 'tkinter' not in sys.modules; assert 'nuclemu.web_service' not in sys.modules"],
            cwd=Path(__file__).resolve().parents[1], capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_other_platforms_do_not_load_windows_dpi_apis(self):
        with patch('sys.platform', 'linux'), patch('ctypes.WinDLL', create=True) as load:
            self.assertEqual(desktop_dpi.enable_windows_dpi_awareness(), 'platform')
            load.assert_not_called()

    def test_manifest_owned_dpi_context_is_not_overridden(self):
        from unittest.mock import Mock
        library = Mock()
        library.SetProcessDpiAwarenessContext.return_value = False
        with patch('sys.platform', 'win32'), patch('ctypes.WinDLL', return_value=library, create=True) as load, \
                patch('ctypes.get_last_error', return_value=5, create=True):
            self.assertEqual(desktop_dpi.enable_windows_dpi_awareness(), 'host')
            self.assertEqual(library.SetProcessDpiAwarenessContext.call_count, 1)
            self.assertEqual(load.call_count, 1)

    def test_unsupported_per_monitor_v2_falls_back_to_per_monitor(self):
        from ctypes import c_void_p
        from unittest.mock import Mock
        library = Mock()
        library.SetProcessDpiAwarenessContext.side_effect = [False, True]
        with patch('sys.platform', 'win32'), patch('ctypes.WinDLL', return_value=library, create=True), \
                patch('ctypes.get_last_error', return_value=87, create=True):
            self.assertEqual(desktop_dpi.enable_windows_dpi_awareness(), 'per-monitor')
            self.assertEqual([c.args[0].value for c in library.SetProcessDpiAwarenessContext.call_args_list],
                             [c_void_p(-4).value, c_void_p(-3).value])


@unittest.skipUnless(os.environ.get('NUCLEMU_TEST_TK') == '1', 'Set NUCLEMU_TEST_TK=1 with a display')
class DesktopTkTests(unittest.TestCase):
    def setUp(self):
        desktop.enable_windows_dpi_awareness()
        import tkinter as tk
        from nuclemu.web_service import WorkbenchService
        self.folder = TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.root = tk.Tk()
        self.addCleanup(self.destroy)
        self.now = 0
        self.service = WorkbenchService(directory=self.folder.name, clock=lambda: self.now)
        self.addCleanup(self.stop)

    def destroy(self):
        try:
            self.root.destroy()
        except Exception:
            pass

    def stop(self):
        self.service.stop(force=True)
        self.assertTrue(self.service.join(5))

    def until(self, predicate, timeout=5):
        end = time.monotonic() + timeout
        while time.monotonic() < end:
            if predicate():
                return
            self.root.update()
            time.sleep(.01)
        self.fail('Tk/service condition did not complete')

    def post(self, route, data):
        request = Request(self.service.status().url + 'api/' + route,
                          json.dumps(data).encode(), {'Content-Type':'application/json'})
        with urlopen(request, timeout=3) as response:
            return json.load(response)

    def window(self):
        window = desktop._Launcher(self.root, self.service)
        self.root.update_idletasks()
        return window

    def test_four_windows_set_final_geometry_and_caption_before_showing(self):
        import tkinter as tk
        from types import SimpleNamespace
        from nuclemu.desktop_exit import ExitWindow
        from nuclemu.desktop_startup import StartupWindow

        calls = []
        geometry, blend = tk.Wm.geometry, desktop_chrome.blend_windows_caption
        def resize(root, spec=None):
            if spec:
                calls.append((root, 'geometry', root.state()))
                self.assertRegex(spec, r'^\d+x\d+\+-?\d+\+-?\d+$')
            return geometry(root, spec)
        def caption(root):
            calls.append((root, 'caption', root.state()))
            self.assertFalse(root.winfo_ismapped())
            return blend(root)
        def check(dialog):
            root = dialog.root
            self.assertEqual(root.state(), 'normal')
            self.until(lambda: dialog.actions.winfo_ismapped())
            self.assertEqual(calls, [(root, 'geometry', 'withdrawn'), (root, 'caption', 'withdrawn')])
            calls.clear()

        with patch.object(tk.Wm, 'geometry', resize), patch.object(desktop_chrome, 'blend_windows_caption', caption):
            window = self.window()
            self.until(lambda: window.url is not None)
            check(window)
            window.show_settings()
            check(window.settings_window)
            window.settings_window.cancel()
            closing = ExitWindow(window, SimpleNamespace(has_uncached=True, physical_progress=False))
            check(closing)
            closing.destroy()
            existing = StartupWindow(window, [SimpleNamespace(paths=(), url=window.url)])
            check(existing)
            existing.destroy()

    def test_first_frame_then_ready_copy_open_and_idle_close(self):
        with patch.object(self.service, 'start', wraps=self.service.start) as start:
            window = self.window()
            self.assertTrue(self.root.winfo_ismapped())
            self.assertEqual(window.status.get(), '正在启动…')
            self.assertFalse(start.called)
            self.until(lambda: window.url is not None)
        with urlopen(window.url + 'api/catalog', timeout=3) as response:
            self.assertEqual({c['id'] for c in json.load(response)['experiments']},
                             {'activation', 'alpha', 'beta', 'compton', 'counting', 'mossbauer', 'muon', 'pals', 'relativistic',
                              'rutherford', 'scintillation', 'xray'})
        window.copy_button.invoke()
        self.assertEqual(self.root.clipboard_get(), window.url)
        with patch('nuclemu.desktop.webbrowser.open', return_value=False) as opened:
            window.open_button.invoke()
            self.assertEqual(opened.call_args.args, (window.url,))
            self.assertIn('复制地址', window.message.get())
        window.close_button.invoke()
        self.until(lambda: window.closed)
        self.assertTrue(self.service.join(0))

    def test_ready_layout_and_long_error_remain_readable_across_simulated_dpi_changes(self):
        window = self.window()
        self.until(lambda: window.url is not None)
        self.assertEqual(window.message.get(), '')
        self.assertFalse(window.message_box.winfo_ismapped())
        self.assertEqual(window.status.get(), '已就绪')
        tk_scaling = float(self.root.tk.call('tk', 'scaling'))
        ready_height = self.root.winfo_height() / window.scale
        heights = {}
        for dpi in (192, 144, 192, 144, 96):
            with self.subTest(dpi=dpi), patch('nuclemu.desktop.window_dpi', return_value=dpi):
                window._apply_dpi(dpi)
                self.root.update_idletasks()
                self.assertAlmostEqual(self.root.winfo_width(), round(window._logical_width * dpi / 96), delta=2)
                self.assertEqual(window.fonts['body'].cget('size'), -round(window._body_size * dpi / 96))
                self.assertEqual(float(self.root.tk.call('tk', 'scaling')), tk_scaling)
                self.assertFalse(window.message_box.winfo_ismapped())
                logical_height = self.root.winfo_height() / window.scale
                self.assertLess(abs(logical_height - ready_height), window.fonts['body'].metrics('linespace') / window.scale)
                if dpi in heights:
                    self.assertEqual(self.root.winfo_height(), heights[dpi])
                heights[dpi] = self.root.winfo_height()
                inset = window.address_entry.winfo_rootx() - window.address_shell.winfo_rootx()
                self.assertGreaterEqual(inset, round(8 * dpi / 96))
                self.assertLess(window.open_button.shell.winfo_width(), self.root.winfo_width() * .7)
                window.copy_button.event_generate('<FocusIn>')
                self.assertEqual(window.copy_button.shell.cget('background'), desktop.FOCUS)
        long_error = '课程目录不可读取，请检查路径及读取权限。' * 100
        window._notice(long_error, error=True)
        self.root.update_idletasks()
        self.assertEqual(window.message_text.get('1.0', 'end-1c'), long_error)
        self.assertTrue(window.message_scroll.winfo_ismapped())
        self.assertLessEqual(self.root.winfo_height(), desktop.work_area(self.root)[1])
        window.message_text.yview_moveto(1)
        self.assertAlmostEqual(window.message_text.yview()[1], 1)

    def test_active_session_close_cancel_preserves_data_then_workbench_exit_allows_close(self):
        window = self.window()
        self.until(lambda: window.url is not None)
        opened = self.post('open', {'experiment':'beta'})
        self.post('action', {'session':opened['id'], 'action':'output', 'output':'beta_detector', 'enabled':True})
        self.post('action', {'session':opened['id'], 'action':'start_group', 'component':'counter'})
        self.now = 3
        with urlopen(window.url + 'api/state', timeout=3) as response:
            before = json.load(response)
        self.assertGreater(sum(before['instruments']['counter']['counts']), 0)
        window.close_button.invoke()
        self.until(lambda: window.close_window is not None)
        self.assertFalse(window.closed)
        with urlopen(window.url + 'api/state', timeout=3) as response:
            after = json.load(response)
        self.assertEqual(after['id'], opened['id'])
        self.assertEqual(after['instruments'], before['instruments'])
        self.assertTrue(after['any_running'])
        self.assertTrue(after['frozen'])
        window.close_window.cancel_button.invoke()
        self.until(lambda: not window.checking_close)
        frozen = self.post('action', {'session':opened['id'], 'action':'freeze'})
        self.post('action', {'session':opened['id'], 'action':'discard', 'confirmation_id':frozen['confirmation_id']})
        window.close_button.invoke()
        self.until(lambda: window.closed)

    def test_startup_cancel_does_not_publish_ready_or_open_browser(self):
        from threading import Event
        from nuclemu.web import make_server
        entered, release = Event(), Event()
        def delayed(*args, **kwargs):
            entered.set()
            release.wait(3)
            return make_server(*args, **kwargs)
        with patch('nuclemu.web.make_server', side_effect=delayed), patch('nuclemu.desktop.webbrowser.open') as opened:
            window = self.window()
            self.until(entered.is_set)
            window.close_button.invoke()
            self.until(lambda: window.closing)
            self.assertIsNone(window.url)
            release.set()
            self.until(lambda: window.closed)
            opened.assert_not_called()

    def test_startup_failure_stays_visible_and_can_close(self):
        from nuclemu.web_service import WorkbenchService
        occupied = socket.socket()
        self.addCleanup(occupied.close)
        occupied.bind(('127.0.0.1', 0))
        occupied.listen()
        self.service = WorkbenchService(port=occupied.getsockname()[1], directory=self.folder.name)
        window = self.window()
        self.until(lambda: window.status.get() == '启动失败')
        self.assertIn('no-gui', window.message.get())
        self.assertIsNone(window.url)
        window.close_button.invoke()
        self.until(lambda: window.closed)


if __name__ == '__main__':
    unittest.main()
