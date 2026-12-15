"""Use a real launcher and workbench with isolated update and OS callbacks."""

from dataclasses import replace
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import sys
import shutil
from tempfile import TemporaryDirectory
from threading import Event, current_thread, main_thread
import time
import unittest
from unittest.mock import Mock, patch
from urllib.request import Request, urlopen

from nuclemu import desktop, desktop_update, updater
from nuclemu.exchange import load_package
from nuclemu.launcher_settings import LauncherSettings, load_settings, save_settings
from nuclemu.web_service import WorkbenchService

WINDOWS = updater.Release("0.1.0", "0.2.0", "windows-x64", "https://example.org/",
                          "Nuclemu-0.2.0-windows-x64-setup.exe", size=4096)


class HandoffTests(unittest.TestCase):
    def test_mac_opens_image_linux_opens_only_parent(self):
        saved = Mock(path=Path("updates") / "image.dmg")
        with patch("subprocess.run") as run:
            desktop_update._reveal(saved, "macos-arm64")
            saved.verify.assert_called_once_with()
            self.assertEqual(run.call_args.args[0], ["/usr/bin/open", str(saved.path)])
            desktop_update._reveal(saved, "linux-deb")
            self.assertEqual(run.call_args.args[0], ["xdg-open", str(saved.path.parent)])

    def test_windows_uses_verified_file_without_silent_flags(self):
        saved = Mock(path=Path("updates") / WINDOWS.name)
        with patch("ctypes.WinDLL", create=True) as dll, patch.object(sys, "_MEIPASS", "bundle", create=True), \
                patch("subprocess.Popen") as launch:
            desktop_update.start_installer(saved)
            saved.verify.assert_called_once_with()
            launch.assert_called_once_with([str(saved.path)], cwd=saved.path.parent)
            self.assertEqual(dll.return_value.SetDllDirectoryW.call_args.args, ("bundle",))


@unittest.skipUnless(os.environ.get("NUCLEMU_TEST_TK") == "1", "Set NUCLEMU_TEST_TK=1 with a display")
class UpdateTkTests(unittest.TestCase):
    def setUp(self):
        import tkinter as tk
        desktop.enable_windows_dpi_awareness()
        self.folder = TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.path = Path(self.folder.name) / "launcher.json"
        self.root = tk.Tk()
        self.service = WorkbenchService(directory=self.folder.name)
        self.addCleanup(self.cleanup)
        self.errors = []
        self.root.report_callback_exception = lambda *args: self.errors.append(args)
        self.check = self.enterContext(patch.object(updater, "check", return_value=WINDOWS))
        self.real_download = updater.download
        self.saved = updater.Download(self.path.with_name(WINDOWS.name), "mock")
        self.download = self.enterContext(patch.object(updater, "download", return_value=self.saved))
        self.install = self.enterContext(patch.object(desktop_update, "start_installer"))
        self.enterContext(patch.dict(os.environ, NUCLEMU_DISABLE_UPDATE_CHECK="0"))

    def cleanup(self):
        if self.root and not getattr(self.window, "closed", False):
            self.root.destroy()
        self.service.stop(force=True)
        self.assertTrue(self.service.join(5))
        self.assertFalse(self.errors)

    def until(self, done):
        end = time.monotonic() + 6
        while time.monotonic() < end:
            self.root.update()
            if done():
                return
            time.sleep(.01)
        self.fail(f"Tk condition timed out: {self.errors}")

    def launch(self, enabled=False, **kwargs):
        settings = LauncherSettings(check_updates=enabled)
        save_settings(settings, self.path)
        self.window = desktop._Launcher(self.root, self.service, settings=settings,
                                        settings_path=self.path, **kwargs)
        self.updates = self.window.updates
        self.until(lambda: self.window.url)

    def prepare(self):
        self.updates.check_button.invoke()
        self.until(lambda: self.updates.action is None)
        self.assertIn("发现新版本", self.updates.label["text"])
        self.updates.next.invoke()
        self.until(lambda: self.updates.saved is not None)
        self.assertEqual(self.updates.label["text"], "安装前请保存实验并关闭其他工作台。")
        self.assertNotIn("SHA-256", self.updates.label["text"])
        self.assertNotIn(str(self.updates.saved.path), self.updates.label["text"])
        self.assertIn("退出并启动", self.updates.next["text"])
        self.install.assert_not_called()

    def open_lab(self):
        request = Request(self.window.url + "api/open", json.dumps({"experiment": "beta"}).encode(),
                          {"Content-Type": "application/json"})
        with urlopen(request, timeout=3) as response:
            return json.load(response)["id"]

    def test_silent_offline_check_is_background_and_manual_errors_are_visible(self):
        entered, release = Event(), Event()
        threads = []

        def offline(**kwargs):
            threads.append(current_thread())
            entered.set()
            release.wait(4)
            raise TimeoutError("offline")

        self.check.side_effect = offline
        self.launch(enabled=True)
        self.until(entered.is_set)
        self.assertNotEqual(threads[0], main_thread())
        self.assertEqual(self.service.status().phase, "ready")
        self.assertFalse(self.updates.panel.winfo_ismapped())
        self.assertGreater(load_settings(self.path).last_update_check_utc, 0)
        release.set()
        self.until(lambda: self.updates.action is None)
        self.assertFalse(self.updates.panel.winfo_ismapped())
        self.assertEqual(self.window.message.get(), "")
        self.updates.check_button.invoke()
        self.until(lambda: self.updates.action is None)
        self.assertIn("offline", self.updates.label["text"])

    def test_automatic_success_is_passive_and_toggle_persists(self):
        self.launch(enabled=True)
        self.until(lambda: self.updates.action is None)
        self.assertEqual(self.updates.check_button["text"], "发现新版")
        self.assertFalse(self.updates.panel.winfo_ismapped())
        self.download.assert_not_called()
        self.updates.check_button.invoke()
        self.assertIn(WINDOWS.name, self.updates.label["text"])
        with patch("webbrowser.open", return_value=True) as browser:
            self.updates.page.invoke()
            self.until(lambda: self.updates.action is None)
            browser.assert_called_once_with(WINDOWS.page)
        self.check.assert_called_once()
        self.window.settings_button.invoke()
        dialog = self.window.settings_window
        self.assertEqual(dialog.update_check["text"], "开启")
        dialog.update_check.invoke()
        dialog.save_button.invoke()
        saved = load_settings(self.path)
        self.assertFalse(saved.check_updates)
        self.assertGreater(saved.last_update_check_utc, 0)

    def test_serve_gui_suppresses_automatic_check_even_if_enabled(self):
        self.launch(enabled=True, startup_updates=False)
        self.assertIsNone(self.updates.action)
        self.check.assert_not_called()
        self.assertEqual(load_settings(self.path).last_update_check_utc, 0)

    def test_cancel_download_and_close_ignore_late_results(self):
        finished = Event()

        def delayed(release, *, cancel, progress):
            progress(2048, 4096)
            cancel.wait(4)
            finished.set()
            return self.saved

        self.launch()
        self.check.assert_not_called()
        self.download.side_effect = delayed
        self.updates.check_button.invoke()
        self.until(lambda: self.updates.action is None)
        self.updates.next.invoke()
        self.until(lambda: "50%" in self.updates.label["text"])
        self.updates.dismiss.invoke()
        self.until(finished.is_set)
        self.assertFalse(self.updates.panel.winfo_ismapped())
        self.window.request_close()
        self.until(lambda: self.window.closed)
        self.install.assert_not_called()

    def test_cancel_install_leaves_session_and_does_not_arm_later_exit(self):
        self.launch()
        session = self.open_lab()
        self.download.return_value = updater.Download(
            Path.home() / ".nuclemu/updates/nuclemu-12345678" / WINDOWS.name, "mock")
        self.prepare()
        self.updates.next.invoke()
        self.until(lambda: self.window.close_window)
        self.install.assert_not_called()
        self.window.close_window.cancel_button.invoke()
        self.until(lambda: not self.window.checking_close)
        self.assertEqual(self.service.active_session(), session)
        self.assertIn("已取消关闭", self.window.message.get())
        with patch("nuclemu.desktop.window_dpi", return_value=144), \
                patch("nuclemu.desktop.work_area", return_value=(1366, 708)):
            self.window._apply_dpi(144)
            self.root.update_idletasks()
            for button in (self.window.copy_button, self.window.open_button, self.window.settings_button,
                           self.updates.check_button, self.updates.next, self.updates.dismiss):
                self.assertTrue(button.winfo_ismapped())
                bottom = button.winfo_rooty() - self.root.winfo_rooty() + button.winfo_height()
                self.assertLessEqual(bottom, self.root.winfo_height(), button["text"])
        self.window.request_close()
        self.until(lambda: self.window.close_window)
        self.window.close_window.discard_button.invoke()
        self.until(lambda: self.window.closed)
        self.install.assert_not_called()

    def test_close_waits_for_cancelled_file_copy_without_blocking_tk(self):
        self.launch()
        parent = self.path.parent / "updates"
        payload = b"." * (2 * updater.CHUNK)
        release = replace(WINDOWS, size=len(payload), url="https://example.org/setup",
                          sums="https://example.org/SHA256SUMS.txt")
        manifest = f"{sha256(payload).hexdigest()}  {release.name}\n".encode()
        entered, resume = Event(), Event()
        writes = []
        copy = shutil.copyfileobj

        def response(url):
            stream = BytesIO(payload if url == release.url else manifest)
            stream.headers = {}
            return stream

        def slow_copy(source, output, length):
            def write(chunk):
                writes.append(output.write(chunk))
                entered.set()
                resume.wait(3)
            copy(source, Mock(write=write), length)

        self.check.return_value = release
        self.download.side_effect = lambda data, **kw: self.real_download(data, parent, open_url=response, **kw)
        self.updates.check_button.invoke()
        self.until(lambda: self.updates.action is None)
        with patch.object(shutil, "copyfileobj", slow_copy):
            self.updates.next.invoke()
            self.until(entered.is_set)
            worker = self.updates.download_worker
            self.assertEqual(len(list(parent.rglob("download.part"))), 1)
            self.window.request_close()
            self.until(lambda: self.window.closing and self.service.join(0))
            self.assertFalse(self.window.closed)
            self.root.after(50, resume.set)
            self.until(lambda: self.window.closed)
            self.assertTrue(resume.is_set())
            self.assertFalse(worker.is_alive())
            self.window.shutdown()
        self.assertEqual(writes, [updater.CHUNK])
        self.assertEqual(list(parent.iterdir()), [])
        self.install.assert_not_called()

    def test_windows_install_follows_save_stop_and_join(self):
        self.launch()
        self.open_lab()
        self.prepare()
        for dpi in (96, 144, 192):
            with patch("nuclemu.desktop.window_dpi", return_value=dpi):
                self.window._apply_dpi(dpi)
                self.root.update_idletasks()
                for control in (self.updates.check_button, self.updates.next, self.updates.dismiss):
                    self.assertTrue(control.winfo_ismapped())
                    right = control.winfo_rootx() - self.root.winfo_rootx() + control.winfo_width()
                    self.assertLessEqual(right, self.root.winfo_width())
        target = self.path.with_name("saved.nuclemu")
        observed = []

        def installed(saved):
            observed.append((self.service.status().phase, self.service.join(0),
                             load_package(target)["definition"]["id"]))

        self.install.side_effect = installed
        self.updates.next.invoke()
        self.until(lambda: self.window.close_window)
        self.install.assert_not_called()
        with patch("tkinter.filedialog.asksaveasfilename", return_value=str(target)), \
                patch("tkinter.messagebox.showerror") as error:
            self.window.close_window.save_button.invoke()
            self.until(lambda: self.window.closed)
            error.assert_not_called()
        self.install.assert_called_once_with(self.saved)
        self.assertEqual(observed, [("stopped", True, "beta")])
