"""Inline launcher updates. Only the launcher thread touches Tk."""

import os
from queue import Empty, SimpleQueue
import subprocess
import sys
import webbrowser
from threading import Event, Thread
from time import monotonic


def start_installer(saved):
    """Called only after the service has stopped and its worker has exited."""
    saved.verify()
    import ctypes
    # Do not pass PyInstaller's DLL search directory to the installer.
    set_directory = ctypes.WinDLL('kernel32', use_last_error=True).SetDllDirectoryW
    if not set_directory(None):
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        subprocess.Popen([str(saved.path)], cwd=saved.path.parent)
    finally:
        set_directory(sys._MEIPASS)


def _reveal(saved, target, cancel=None):
    if target.startswith('macos-'):
        saved.verify()
        if cancel and cancel.is_set():
            return
        subprocess.run(['/usr/bin/open', str(saved.path)], check=True, timeout=15)
    else:
        env = os.environ.copy()
        env['LD_LIBRARY_PATH'] = env.get('LD_LIBRARY_PATH_ORIG', '')
        subprocess.run(['xdg-open', str(saved.path.parent)], env=env, check=True, timeout=15)


def _worker(queue, cancel, action, data):
    """Keep Tk objects out of worker closures, including during teardown."""
    last = 0

    def progress(done, total):
        nonlocal last
        if monotonic() - last >= .1:
            last = monotonic()
            queue.put(('progress', (done, total), None))

    try:
        from . import updater
        if action == 'automatic':
            from .launcher_settings import begin_update_check
            if not begin_update_check(data):
                queue.put(('skipped', None, None))
                return
        if action == 'download':
            result = updater.download(data, cancel=cancel, progress=progress)
        elif action == 'open':
            result = _reveal(*data, cancel=cancel)
        elif action == 'page':
            if not webbrowser.open(data):
                raise OSError(f'请在浏览器中打开 {data}')
            result = None
        else:
            result = updater.check(cancel=cancel)
        queue.put((action, result, None))
    except Exception as error:
        queue.put((action, None, str(error)))


class Updates:
    def __init__(self, launcher):
        import tkinter as tk
        from .desktop import PLANE, MUTED
        self.launcher = launcher
        self.queue = self.cancel = self.action = None
        self.download_worker = self.close_deadline = None
        self.release = self.saved = None
        self.offered = None
        self.check_button = launcher.button(launcher.actions, '检查更新', self.check)
        self.check_button.shell.grid(row=0, column=1, sticky='e')
        launcher._enable(self.check_button, False)
        self.panel = tk.Frame(launcher.body, background=PLANE)
        self.panel.grid(row=4, sticky='ew')
        self.panel.columnconfigure(0, weight=1)
        self.label = tk.Label(self.panel, background=PLANE, foreground=MUTED,
                              font=launcher.fonts['body'], justify='left', anchor='w')
        self.label.grid(row=0, column=0, columnspan=3, sticky='ew')
        self.page = launcher.button(self.panel, '发布说明', self.open_page)
        self.page.shell.grid(row=1, column=1, sticky='e')
        self.dismiss = launcher.button(self.panel, '收起', self.hide)
        self.dismiss.shell.grid(row=1, column=2, sticky='e')
        self.next = launcher.button(self.panel, '', self.proceed, primary=True)
        self.next.shell.grid(row=1, column=0, sticky='w')
        self.panel.grid_remove()

    def layout(self):
        px = self.launcher.px
        self.check_button.shell.grid_configure(padx=(px(8), 0))
        self.panel.configure(padx=px(12), pady=px(10))
        self.label.configure(wraplength=px(380))
        self.label.grid_configure(pady=(0, px(10)))
        self.dismiss.shell.grid_configure(padx=(px(8), 0))
        for button in (self.check_button, self.next, self.page, self.dismiss):
            button.configure(padx=px(12), pady=px(8))
            button.pack_configure(padx=px(1), pady=px(1))

    def _show(self, text, button=None, *, error=False):
        from .desktop import MUTED
        self.label.configure(text=text, foreground='#9b2c21' if error else MUTED)
        self.dismiss.configure(text='取消' if self.action else '收起')
        if self.release and not self.action and not self.saved:
            self.page.shell.grid()
        else:
            self.page.shell.grid_remove()
        if button:
            self.next.configure(text=button)
            self.next.shell.grid()
        else:
            self.next.shell.grid_remove()
        self.panel.grid()
        self.launcher._schedule_fit()

    def _start(self, action, data=None):
        self.queue, self.cancel, self.action = SimpleQueue(), Event(), action
        self.launcher._enable(self.check_button, action == 'automatic')
        worker = Thread(target=_worker, args=(self.queue, self.cancel, action, data),
                        name='nuclemu-update', daemon=True)
        worker.start()
        if action == 'download':
            self.download_worker = worker
            self.close_deadline = None

    def finish_download(self, *, wait=False):
        """Poll while Tk is running. Teardown uses the same bounded wait if Tk was lost."""
        worker = self.download_worker
        if worker is None:
            return True
        if self.action == 'download':
            self.cancel.set()
        if self.close_deadline is None:
            # Allow an outstanding socket read (8 s) to return and release the file.
            self.close_deadline = monotonic() + 10
        remaining = max(0, self.close_deadline - monotonic())
        worker.join(remaining if wait else 0)
        if not worker.is_alive():
            self.download_worker = None
            return True
        return monotonic() >= self.close_deadline

    def ready(self):
        self.launcher._enable(self.check_button, True)
        if self.launcher.startup_updates and self.launcher.settings.check_updates:
            self._start('automatic', self.launcher.settings_path)

    def check(self):
        if self.offered:
            self.release, self.offered = self.offered, None
            self.check_button.configure(text='检查更新')
            self._details()
            return
        if self.action == 'automatic':
            self.action = 'check'
            self.launcher._enable(self.check_button, False)
        elif self.action is None:
            self.release = self.saved = None
            self._start('check')
        self.check_button.configure(text='检查更新')
        self._show('正在检查更新…')

    def hide(self):
        if self.cancel:
            self.cancel.set()
        self.label.configure(text='')
        self.panel.grid_remove()
        self.launcher._enable(self.check_button, self.action is None and bool(self.launcher.url))
        self.launcher._schedule_fit()

    def open_page(self):
        self._start('page', self.release.page)
        self._show('正在打开发布说明…')

    def proceed(self):
        if self.action or self.launcher.checking_close or self.launcher.closing:
            return
        if self.saved is None:
            self._start('download', self.release)
            self._show('正在读取校验清单…')
        elif self.release.target == 'windows-x64':
            self.launcher.pending_installer = self.saved
            self.launcher.request_close()
        else:
            self._start('open', (self.saved, self.release.target))
            self._show('正在打开…')

    def poll(self):
        while self.queue is not None:
            try:
                action, result, error = self.queue.get_nowait()
            except Empty:
                return
            if action == 'progress':
                if self.cancel.is_set():
                    continue
                done, total = result
                percent = f'（{done / total:.0%}）' if total else ''
                self._show(f'已下载 {done / 1048576:.1f} MiB{percent}')
                continue
            silent, cancelled = self.action == 'automatic', self.cancel.is_set()
            self.action = self.queue = self.cancel = None
            if self.launcher.closing or self.launcher.checking_close:
                return
            self.launcher._enable(self.check_button, True)
            if cancelled:
                return
            if silent:
                if not error and result and result.available:
                    self.offered = result
                    self.check_button.configure(text='发现新版')
            elif action == 'skipped':
                self.check()
            elif error is not None:
                operation = {'download': '下载', 'open': '打开', 'page': '打开发布说明'}.get(action, '检查更新')
                path = f'\n{self.saved.path}' if self.saved else ''
                self._show(f'{operation}失败：{error[:220]}{path}', error=True)
            elif action in ('download', 'open'):
                if result:
                    self.saved = result
                self.show_download()
            else:
                if action != 'page':
                    self.release = result
                self._details()

    def _details(self):
        result = self.release
        status = '发现新版本' if result.available else '已是最新版本'
        text = f'{status}（当前 {result.current}，最新 {result.latest}）'
        if result.name:
            size = f' · {result.size / 1048576:.1f} MiB' if result.size else ''
            self._show(f'{text}\n{result.name}{size}', '下载并校验')
        else:
            self._show(f'{text}\n{result.guidance}'.strip())

    def show_download(self):
        target = self.release.target
        if target == 'windows-x64':
            text, button = '安装前请保存实验并关闭其他工作台。', '退出并启动安装程序'
        elif target.startswith('macos-'):
            text, button = '打开映像后，退出应用并将新版拖入应用程序文件夹。', '打开磁盘映像'
        else:
            text, button = '退出后请按原安装方式升级。', '打开所在文件夹'
        self._show(f'已通过 SHA-256 校验。{text}\n{self.saved.path}', button)
