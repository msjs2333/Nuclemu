"""Small desktop owner for the local workbench service."""

from queue import Empty, SimpleQueue
from threading import Event, Thread
from pathlib import Path
import sys
import webbrowser

from .desktop_dpi import enable_windows_dpi_awareness, window_dpi, work_area
from .desktop_chrome import show_window

INK, MUTED, EDGE = '#101010', '#46525b', '#c8d1d6'
ACCENT, HOVER, PLANE, FOCUS = '#2956a1', '#204984', '#f7f9fa', '#376cc2'


class _Launcher:
    def __init__(self, root, service, *, settings=None, settings_path=None,
                 settings_error=None, service_factory=None, instance=None, startup=None,
                 startup_updates=True):
        if root.state() != 'withdrawn':
            root.withdraw()
        import tkinter as tk
        from tkinter import font
        from .launcher_settings import LauncherSettings
        from .desktop_update import Updates

        self.root, self.service = root, service
        self.settings = settings if settings is not None else LauncherSettings()
        self.settings_path, self.settings_error = settings_path, settings_error
        self.service_factory, self.instance = service_factory, instance
        self.startup = startup
        self.startup_updates = startup_updates
        self.pending_installer = None
        self.start_plan = self.startup_window = None
        self._planning = self._startup_error = False
        self._startup_cancel = Event()
        self._startup_worker = None
        self.settings_window = None
        self.close_window = None
        self.close_context = None
        self._close_busy = self._choosing_path = False
        self._auto_pending = self.settings.open_browser
        self._automatic_opened = False
        self.closed = self.closing = self.checking_close = False
        self.messages = SimpleQueue()
        self.url = None
        self._jobs = set()
        self._fit_pending = False
        self._fitting = True
        self._logical_width = 500
        self.dpi = window_dpi(root)
        self.scale = self.dpi / 96
        root.title('Nuclemu')
        root.configure(background='white')
        root.resizable(sys.platform == 'win32', sys.platform == 'win32')
        root.columnconfigure(0, weight=1)
        families = {name.casefold(): name for name in font.families(root)}
        preferred = (['Microsoft YaHei UI', 'Microsoft YaHei', 'Segoe UI'] if sys.platform == 'win32'
                     else ['PingFang SC', 'Helvetica Neue'] if sys.platform == 'darwin'
                     else ['Noto Sans CJK SC', 'Noto Sans SC', 'DejaVu Sans'])
        default = font.nametofont('TkDefaultFont', root)
        family = next((families[name.casefold()] for name in preferred if name.casefold() in families), default.actual('family'))
        size = default.cget('size')
        self._body_size = max(14, size * 96 / 72 if size > 0 else abs(size) / self.scale)
        self.fonts = {name: font.Font(root, family=family, weight=weight)
                      for name, weight in [('body', 'normal'), ('small', 'normal'), ('brand', 'bold')]}
        self.body = tk.Frame(root, background='white')
        self.body.grid(sticky='ew')
        self.body.columnconfigure(0, weight=1)
        self.header = tk.Frame(self.body, background='white')
        self.header.grid(row=0, sticky='ew')
        self.header.columnconfigure(0, weight=1)
        tk.Label(self.header, text='Nuclemu', font=self.fonts['brand'], background='white', foreground=INK).grid(row=0, column=0, sticky='w')
        self.status = tk.StringVar(value='正在启动…')
        self.status_label = tk.Label(self.header, textvariable=self.status, font=self.fonts['body'], background='white', foreground=MUTED)
        self.status_label.grid(row=0, column=1, sticky='e')
        self.message = tk.StringVar(value='本机工作台就绪后，可在浏览器中进入实验。')
        self.message_box = tk.Frame(self.body, background='white')
        self.message_box.grid(row=1, sticky='ew')
        self.message_box.columnconfigure(0, weight=1)
        self.message_text = tk.Text(self.message_box, font=self.fonts['body'], foreground=MUTED,
            background='white', wrap='word', borderwidth=0, highlightthickness=0, height=2,
            cursor='arrow', state='disabled', selectbackground=ACCENT, selectforeground='white')
        self.message_text.grid(row=0, column=0, sticky='ew')
        self.message_scroll = tk.Scrollbar(self.message_box, command=self.message_text.yview)
        self.message_text.configure(yscrollcommand=self.message_scroll.set)
        self.ready = tk.Frame(self.body, background=PLANE)
        self.ready.columnconfigure(0, weight=1)
        self.address_label = tk.Label(self.ready, text='工作台地址', font=self.fonts['small'], foreground=MUTED, background=PLANE)
        self.address_label.grid(row=0, column=0, columnspan=2, sticky='w')
        self.address = tk.StringVar()
        self.address_shell = tk.Frame(self.ready, background=EDGE)
        self.address_shell.grid(row=1, column=0, sticky='nsew')
        self.address_inner = tk.Frame(self.address_shell, background='white')
        self.address_inner.pack(fill='both', expand=True)
        self.address_entry = tk.Entry(self.address_inner, textvariable=self.address, state='readonly',
            font=self.fonts['body'], foreground=INK, readonlybackground='white', relief='flat',
            borderwidth=0, highlightthickness=0,
            selectbackground=ACCENT, selectforeground='white')
        self.address_entry.pack(fill='both', expand=True)
        self.address_entry.bind('<FocusIn>', lambda event: self.address_shell.configure(background=FOCUS))
        self.address_entry.bind('<FocusOut>', lambda event: self.address_shell.configure(background=EDGE))
        self.copy_button = self.button(self.ready, '复制地址', self.copy_address)
        self.copy_button.shell.grid(row=1, column=1, sticky='ns')
        self.actions = tk.Frame(self.body, background='white')
        self.actions.grid(row=3, sticky='ew')
        self.actions.columnconfigure(0, weight=1)
        self.open_button = self.button(self.actions, '在浏览器中打开', self.open_browser, primary=True)
        self.open_button.shell.grid(row=0, column=0, sticky='w')
        self.open_button.shell.grid_remove()
        self.retry_button = self.button(self.actions, '重试', self.retry, primary=True)
        self.retry_button.shell.grid(row=0, column=0, sticky='w')
        self.retry_button.shell.grid_remove()
        self.updates = Updates(self)
        self.settings_button = self.button(self.actions, '设置', self.show_settings)
        self.settings_button.shell.grid(row=0, column=2, sticky='e')
        self.close_button = self.button(self.actions, '关闭', self.request_close)
        self.close_button.shell.grid(row=0, column=3, sticky='e')
        if sys.platform == 'win32':
            self.close_button.shell.grid_remove()
        self.message.trace_add('write', self._message_changed)
        if self.settings_error:
            self._notice(self.settings_error, error=True)
        else:
            self._message_changed()
        self._apply_dpi(self.dpi)
        self._load_icon()
        self._fitting = False
        self._fit(initial=True)
        root.bind('<Destroy>', self._destroyed, add='+')
        root.protocol('WM_DELETE_WINDOW', self.request_close)
        if root.tk.call('tk', 'windowingsystem') == 'aqua':
            root.createcommand('::tk::mac::Quit', self.request_close)
        self.blended_caption = show_window(root)
        root.bind('<Configure>', self._configured, add='+')
        self._later(0, self.start)
        self._later(50, self.poll)
        self._later(250, self._check_dpi)

    def _later(self, delay, callback):
        def run():
            self._jobs.discard(job)
            callback()
        job = self.root.after_idle(run) if delay is None else self.root.after(delay, run)
        self._jobs.add(job)

    def _destroyed(self, event):
        if event.widget == self.root:
            self.closed = True
            if self.updates.cancel:
                self.updates.cancel.set()
            for job in self._jobs:
                self.root.after_cancel(job)
            self._jobs.clear()

    def shutdown(self):
        """Finish only this launch's service and any claim still being prepared."""
        self._startup_cancel.set()
        self.service.stop(force=True)
        self.service.join()
        self.updates.finish_download(wait=True)
        if self._startup_worker is not None:
            self._startup_worker.join()
        while not self.messages.empty():
            action, plan, _ = self.messages.get_nowait()
            if action == 'plan' and plan is not None and plan.owner is not None:
                plan.owner.close()
        if self.instance is not None:
            self.instance.close()

    def px(self, value):
        return max(1, round(value * self.scale))

    def button(self, parent, text, command, primary=False):
        import tkinter as tk
        background = ACCENT if primary else 'white'
        shell = tk.Frame(parent, background=ACCENT if primary else EDGE)
        button = tk.Button(shell, text=text, command=command, font=self.fonts['body'],
            background=background, foreground='white' if primary else INK,
            activebackground=HOVER if primary else PLANE, activeforeground='white' if primary else INK,
            relief='flat', borderwidth=0, highlightthickness=0, cursor='hand2', takefocus=True)
        button.shell = shell
        button.pack(fill='both', expand=True)
        button.primary = primary
        button.bind('<FocusIn>', lambda event: shell.configure(background=FOCUS))
        button.bind('<FocusOut>', lambda event: shell.configure(background=ACCENT if primary else EDGE))
        button.bind('<Return>', lambda event: (button.invoke(), 'break')[1])
        button.bind('<Enter>', lambda event: button.configure(background=HOVER if primary else PLANE)
                    if str(button['state']) != 'disabled' else None)
        button.bind('<Leave>', lambda event: button.configure(background=background)
                    if str(button['state']) != 'disabled' else None)
        return button

    def _enable(self, button, enabled):
        button.configure(state='normal' if enabled else 'disabled',
            background=ACCENT if enabled and button.primary else 'white' if enabled else PLANE,
            disabledforeground=MUTED)

    def _load_icon(self):
        import tkinter as tk
        folder = Path(__file__).with_name('static')
        if sys.platform == 'win32' and (folder / 'nuclemu.ico').is_file():
            self.root.iconbitmap(str(folder / 'nuclemu.ico'))
        elif (folder / 'nuclemu-mark.png').is_file():
            self._icon_image = tk.PhotoImage(master=self.root, file=str(folder / 'nuclemu-mark.png'))
            self.root.iconphoto(True, self._icon_image)

    def _apply_dpi(self, dpi):
        self.dpi, self.scale = dpi, dpi / 96
        # Negative Tk font sizes are pixels. Apply the window DPI exactly once;
        # do not also multiply tk scaling or the native theme's dimensions.
        for name, size in [('body', self._body_size), ('small', self._body_size - 1), ('brand', self._body_size * 1.4)]:
            self.fonts[name].configure(size=-self.px(size))
        address_width = self.fonts['body'].measure('http://127.0.0.1:65535/')
        copy_width = self.fonts['body'].measure('复制地址')
        self._logical_width = max(500, (address_width + copy_width) / self.scale + 114)
        self.body.grid_configure(padx=self.px(24))
        self.ready.configure(padx=self.px(12), pady=self.px(10))
        self.address_label.grid_configure(pady=(0, self.px(6)))
        self.address_inner.pack_configure(padx=self.px(1), pady=self.px(1))
        self.address_entry.pack_configure(padx=self.px(8), pady=self.px(8))
        self.copy_button.shell.grid_configure(padx=(self.px(8), 0))
        self.updates.layout()
        self.settings_button.shell.grid_configure(padx=(self.px(12), 0))
        self.close_button.shell.grid_configure(padx=(self.px(12), 0))
        if sys.platform == 'win32':
            self.close_button.shell.grid_remove()
        for button in (self.copy_button, self.open_button, self.retry_button, self.settings_button, self.close_button):
            button.configure(padx=self.px(16), pady=self.px(8))
            button.pack_configure(padx=self.px(1), pady=self.px(1))
        self._schedule_fit()

    def _configured(self, event):
        if event.widget != self.root or self._fitting:
            return
        dpi = window_dpi(self.root)
        if abs(dpi - self.dpi) > .5:
            self._apply_dpi(dpi)

    def _check_dpi(self):
        if self.closed:
            return
        dpi = window_dpi(self.root)
        if abs(dpi - self.dpi) > .5:
            self._apply_dpi(dpi)
        self._later(250, self._check_dpi)

    def _message_changed(self, *args):
        if self.message.get():
            self.message_box.grid()
        else:
            self.message_box.grid_remove()
        self.message_text.configure(state='normal')
        self.message_text.delete('1.0', 'end')
        self.message_text.insert('1.0', self.message.get())
        self.message_text.configure(state='disabled')
        self.message_text.yview_moveto(0)
        self._schedule_fit()

    def _schedule_fit(self):
        if not self._fit_pending and not self._fitting and not self.closed:
            self._fit_pending = True
            self._later(None, self._fit)

    def _vertical_spacing(self, compact=False):
        gap = self.px(6 if compact else 16)
        self.body.grid_configure(pady=self.px(8 if compact else 22))
        self.header.grid_configure(pady=(0, gap))
        if self.message.get():
            self.message_box.grid_configure(pady=(0, gap))
        self.actions.grid_configure(pady=(gap, 0))
        if self.updates.panel.winfo_manager():
            self.updates.panel.grid_configure(pady=(gap, 0))

    def _fit(self, *, initial=False):
        self._fit_pending = False
        if self.closed or self._fitting:
            return
        self._fitting = True
        try:
            area_width, area_height = work_area(self.root)
            minimum = min(self.px(460), area_width - self.px(32))
            width = min(max(minimum, round(self._logical_width * self.scale)), area_width - self.px(32))
            resizing = initial or width != self.root.winfo_width()
            if resizing:
                # The native wrapper may still have its old width (200 pixels
                # on first show). Give wrapped text the target column width.
                self.root.columnconfigure(0, minsize=width)
            self._vertical_spacing()
            self.root.update_idletasks()
            # The startup notice occupies the space of the pending address
            # panel, so a fast service start doesn't resize the first frame.
            pending = self.ready.winfo_reqheight() if not self.url else 0
            self.body.rowconfigure(1, minsize=0 if self.settings_error else pending)
            self.body.rowconfigure(2, minsize=pending if self.settings_error else 0)
            lines = (self.message_text.count('1.0', 'end-1c', 'displaylines') or (0,))[0] + 1
            maximum = max(2, min(8, int(area_height * .4 / self.fonts['body'].metrics('linespace'))))
            self.message_text.configure(height=min(lines, maximum))
            if lines > maximum:
                self.message_scroll.grid(row=0, column=1, sticky='ns', padx=(self.px(8), 0))
            else:
                self.message_scroll.grid_remove()
            self.root.update_idletasks()
            limit = area_height - self.px(64)
            if self.root.winfo_reqheight() > limit and self.updates.panel.winfo_manager():
                self._vertical_spacing(compact=True)
                self.root.update_idletasks()
            height = min(self.root.winfo_reqheight(), limit)
            self.root.minsize(minimum, height)
            self.root.maxsize(area_width, area_height)
            if initial:
                x = (area_width - width) // 2
                y = (area_height - height - self.px(48)) // 2  # Leave room for the native frame.
                self.root.geometry(f'{width}x{height}+{x}+{y}')
            elif (width, height) != (self.root.winfo_width(), self.root.winfo_height()):
                self.root.geometry(f'{width}x{height}')
            if resizing:
                self.root.update_idletasks()
                self.root.columnconfigure(0, minsize=0)
        finally:
            self._fitting = False

    def start(self):
        if not self.closing and not self.checking_close and self.service.status().phase == 'new':
            if self.startup is None:
                self.service.start()
            else:
                self._prepare_start(self.service.port)

    def _startup_call(self, action, operation):
        self._planning = True
        self._enable(self.settings_button, False)
        self._enable(self.retry_button, False)
        if self.startup_window is not None:
            self.startup_window.set_busy(True)
        def run():
            try:
                self.messages.put((action, operation(), None))
            except Exception as error:
                self.messages.put((action, None, error))
        self._startup_worker = Thread(target=run, name=f'nuclemu-desktop-{action}', daemon=True)
        self._startup_worker.start()

    def _prepare_start(self, port):
        previous = self.instance
        self.instance = None
        self._startup_error = False
        self._startup_cancel.clear()
        if self.startup_window is not None:
            self.startup_window.destroy()
        self.start_plan = None
        if self.settings_window is not None:
            self.settings_window.root.withdraw()
        def prepare():
            if previous is not None:
                previous.close()
            return self.startup(port)
        self._startup_call('plan', prepare)

    def choose_start(self, existing=None):
        if self._planning or self.checking_close or self.closing or self.start_plan is None:
            return
        if existing is None:
            self._startup_call('start-new', self.start_plan.start_new)
        else:
            def reuse():
                url = self.start_plan.use_existing(existing)
                if self._startup_cancel.is_set():
                    return None
                if not webbrowser.open(url):
                    raise OSError(f'无法打开浏览器。可复制已有工作台地址：{url}')
                return url
            self._startup_call('reuse', reuse)

    def _startup_result(self, action, result, error):
        self._planning = False
        if action == 'plan' and result is not None:
            self.start_plan, self.instance = result, result.owner
        if self._startup_cancel.is_set() or self.closing or self.checking_close:
            return
        if error is not None:
            if action == 'reuse' and self.startup_window is not None:
                self.startup_window.set_busy(False)
                self.startup_window.notice(str(error))
            else:
                if self.startup_window is not None:
                    self.startup_window.destroy()
                self._startup_error = True
                self.status.set('启动失败')
                self.status_label.configure(foreground='#9b2c21')
                self._notice(f'{error} 可在设置中修改后重试。', error=True)
                self.retry_button.shell.grid()
                self._enable(self.retry_button, True)
                self._enable(self.settings_button, True)
                if self.settings_window is not None:
                    self.settings_window.root.deiconify()
            return
        if action == 'plan':
            if result.kind == 'activated':
                self.request_close()
            elif result.kind == 'choose':
                from .desktop_startup import StartupWindow
                self.startup_window = StartupWindow(self, result.existing)
                self.startup_window.activate()
            else:
                self.choose_start()
        elif action == 'start-new':
            if self.startup_window is not None:
                self.startup_window.destroy()
            self.start_plan = None
            self.service = self.service_factory(result)
            self._enable(self.settings_button, True)
            if self.settings_window is not None:
                self.settings_window.root.deiconify()
            self.status.set('正在启动…')
            self.status_label.configure(foreground=MUTED)
            self.service.start()
        elif action == 'reuse':
            self.request_close()

    def show_settings(self):
        if self.closing or self.checking_close or self._planning or self.startup_window is not None:
            return
        if self.settings_window is None:
            from .desktop_settings import SettingsWindow
            self.settings_window = SettingsWindow(self)
        self.settings_window.activate()

    def save_settings(self, settings):
        from .launcher_settings import save_settings
        self.settings = save_settings(settings, self.settings_path, retain_check_time=True)
        self.settings_error = None
        self._notice('设置已保存，下次启动或重试时生效。当前工作台继续运行。'
                     if self.url else '设置已保存，下一次启动或重试时生效。')

    def retry(self):
        if (self.closing or self.checking_close or self.service_factory is None
                or self._planning or not (self._startup_error or self.service.status().phase == 'failed')
                or not self.service.join(0)):
            return
        self.url = None
        self.address.set('')
        self._auto_pending = self.settings.open_browser and not self._automatic_opened
        self.status.set('正在启动…')
        self.status_label.configure(foreground=MUTED)
        self._notice(self.settings_error or '正在重新启动本机工作台…', error=bool(self.settings_error))
        self.retry_button.shell.grid_remove()
        self.settings_button.configure(text='设置')
        self.ready.grid_remove()
        self.open_button.shell.grid_remove()
        if self.startup is not None:
            self._prepare_start(self.settings.port)
        else:
            self.service = self.service_factory(self.settings.port)
            self.start()

    def activate(self):
        if self.closed or self._choosing_path:
            return
        self.root.deiconify()
        self.root.lift()
        self.root.focus_force()
        if self.close_window is not None:
            self.close_window.activate()
        elif self.startup_window is not None:
            self.startup_window.activate()
        elif self.settings_window is not None and not self.checking_close:
            self.settings_window.activate()

    def open_browser(self):
        if not self.url or self.closing or self.checking_close:
            return
        try:
            if not webbrowser.open(self.url):
                raise OSError('系统未能打开默认浏览器。')
        except Exception as error:
            self._notice(f'无法打开浏览器：{error} 可复制地址后在浏览器中打开。', error=True)

    def _notice(self, text, *, error=False):
        self.message_text.configure(foreground='#9b2c21' if error else MUTED)
        self.message.set(text)

    def copy_address(self):
        if self.url and not self.closing and not self.checking_close:
            self.root.clipboard_clear()
            self.root.clipboard_append(self.url)
            self._notice('地址已复制，可粘贴到浏览器中打开。')

    def request_close(self):
        if self.closing:
            return
        if self.checking_close:
            self.activate()
            return
        self.checking_close = True
        self.updates.hide()
        self._startup_cancel.set()
        self._auto_pending = False
        self._close_controls(False)
        if self.settings_window is not None:
            self.settings_window.root.withdraw()
        self._close_call('begin', self.service.begin_close)

    def _close_controls(self, enabled):
        for button in (self.close_button, self.settings_button, self.retry_button,
                       self.open_button, self.copy_button):
            self._enable(button, enabled)
        self._enable(self.updates.check_button, enabled and bool(self.url) and self.updates.action is None)

    def _close_call(self, action, operation):
        self._close_busy = True
        if self.close_window is not None:
            self.close_window.set_busy(True)
        def run():
            try:
                self.messages.put((action, operation(), None))
            except Exception as error:
                self.messages.put((action, None, error))
        Thread(target=run, name=f'nuclemu-desktop-{action}', daemon=True).start()

    def close_action(self, action, path=None):
        if self._close_busy or self._choosing_path or self.close_context is None or self.closing:
            return
        context = self.close_context
        operations = {'cancel': lambda: self.service.cancel_close(context),
                      'discard': lambda: self.service.discard_close(context),
                      'save': lambda: self.service.save_close(context, path)}
        self._close_call(action, operations[action])

    def _return_from_close(self, notice, *, error=False):
        if self.pending_installer is not None:
            self.updates.show_download()
        self.pending_installer = None
        if self.close_window is not None:
            self.close_window.destroy()
        self.close_context = None
        self.checking_close = self._close_busy = False
        self._close_controls(True)
        self._notice(notice, error=error)
        if self.settings_window is not None:
            self.settings_window.root.deiconify()

    def _closing_service(self):
        if self.close_window is not None:
            self.close_window.destroy()
        self.close_context = None
        self.checking_close = False
        self.closing = True
        self.status.set('正在关闭…')
        self._close_controls(False)

    def _close_result(self, action, result, error):
        from .web_service import StaleCloseError
        self._close_busy = False
        if action == 'install':
            if error is not None:
                from tkinter.messagebox import showerror
                showerror('Nuclemu 更新', f'工作台已关闭，未能启动安装程序：{error}', parent=self.root)
            return
        if error is not None:
            if action == 'begin' or isinstance(error, StaleCloseError):
                self._return_from_close(f'未关闭：{error}', error=True)
            elif self.close_window is not None:
                self.close_window.set_busy(False)
                self.close_window.notice(f'未能完成：{error} 可重试，或取消关闭返回实验。', error=True)
            return
        if action == 'begin' and result is not None:
            from .desktop_exit import ExitWindow
            self.close_context = result
            self.close_window = ExitWindow(self, result)
            self.close_window.activate()
        elif action == 'cancel':
            self._return_from_close('已取消关闭，实验继续运行。')
        else:
            self._closing_service()

    def poll(self):
        while True:
            try:
                action, result, error = self.messages.get_nowait()
            except Empty:
                break
            if action in ('plan', 'start-new', 'reuse'):
                self._startup_result(action, result, error)
            else:
                self._close_result(action, result, error)
        self.updates.poll()
        state = self.service.status()
        if self.closing:
            if (state.phase in ('stopped', 'failed') and self.service.join(0)
                    and not self._planning and not self._close_busy and self.updates.finish_download()):
                if self.pending_installer is not None:
                    from .desktop_update import start_installer
                    saved, self.pending_installer = self.pending_installer, None
                    if state.phase == 'stopped':
                        self._close_call('install', lambda: start_installer(saved))
                        self._later(50, self.poll)
                        return
                    from tkinter.messagebox import showerror
                    showerror('Nuclemu 更新', '无法确认服务已正常停止，未启动安装程序。', parent=self.root)
                self.closed = True
                self.root.destroy()
                return
        elif state.phase == 'ready' and not self.url:
            self.url = state.url
            self.address.set(state.url)
            self.status.set('已就绪')
            self.status_label.configure(foreground=ACCENT)
            self._notice(self.settings_error or '', error=bool(self.settings_error))
            self.ready.grid(row=2, sticky='ew')
            self.open_button.shell.grid()
            if not self.checking_close:
                self.updates.ready()
            self._schedule_fit()
        elif (state.phase == 'failed' and self.status.get() != '启动失败'
              and not self._planning and self.start_plan is None):
            self.status.set('启动失败')
            self.status_label.configure(foreground='#9b2c21')
            self._notice(f'{state.error} 可修改端口后重试，或使用 nuclemu serve --no-gui。', error=True)
            self.settings_button.configure(text='修改端口')
            self.retry_button.shell.grid()
            self._enable(self.retry_button, self.service_factory is not None)
        if self.url and self._auto_pending and not self.closing and not self.checking_close:
            self._auto_pending = False
            self._automatic_opened = True
            self.open_browser()
        if self.instance is not None and self.instance.take_activation():
            self.activate()
        self._later(50, self.poll)


def launch(paths=(), *, port=None, directory=None, settings_path=None, instance_directory=None,
           new_instance=False, startup_updates=True):
    """Show the launcher before discovering courses and starting its service."""
    _launch_owned(paths, port=port, directory=directory, settings_path=settings_path,
                  instance_directory=instance_directory, new_instance=new_instance, startup_updates=startup_updates)


def _launch_owned(paths, *, port, directory, settings_path, instance_directory, new_instance, startup_updates):
    enable_windows_dpi_awareness()
    try:
        import tkinter as tk
        root = tk.Tk()
        root.withdraw()
    except ImportError as error:
        raise ImportError('无法加载桌面窗口，请使用 nuclemu serve --no-gui。') from error
    except tk.TclError as error:
        raise OSError(f'无法创建桌面窗口：{error}；请使用 nuclemu serve --no-gui。') from error
    try:
        from .launcher_settings import LauncherSettings, load_settings
        settings_error = None
        try:
            settings = load_settings(settings_path)
        except (OSError, ValueError) as error:
            settings, settings_error = LauncherSettings(), str(error)
        from .web_service import WorkbenchService
        from .launcher_instance import plan_start
        paths = tuple(paths)
        def factory(selected_port):
            return WorkbenchService(paths, port=selected_port, directory=directory, registration=window.instance)
        def prepare(selected_port):
            return plan_start(paths, port=selected_port, directory=directory,
                registry_directory=instance_directory, new_instance=new_instance)
        initial = WorkbenchService(paths, port=settings.port if port is None else port, directory=directory)
        window = _Launcher(root, initial,
            settings=settings, settings_path=settings_path, settings_error=settings_error,
            service_factory=factory, startup=prepare, startup_updates=startup_updates)
    except Exception:
        root.destroy()
        raise
    try:
        while not window.closed:
            try:
                root.mainloop()
            except KeyboardInterrupt:
                window.request_close()
    finally:
        # Unexpected Tk teardown must not leave a service owned by a released
        # single-instance lock. Normal closing has already joined the worker.
        window.shutdown()
