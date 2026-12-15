"""Size and decorate launcher windows before their first visible frame."""

import sys

from .desktop_dpi import work_area


def fit_dialog(dialog, minimum_width, *, initial):
    root, parent = dialog.root, dialog.launcher.root
    root.update_idletasks()
    area_width, area_height = work_area(parent if initial else root)
    width = min(max(minimum_width, root.winfo_reqwidth()), area_width)
    height = min(root.winfo_reqheight(), area_height)
    geometry = f'{width}x{height}'
    if initial:
        x = parent.winfo_x() + (parent.winfo_width() - width) // 2
        y = parent.winfo_y() + (parent.winfo_height() - height) // 2
        if parent.winfo_y() >= 0:
            y = max(0, y)
        geometry += f'+{x}+{y}'
    if initial or (width, height) != (root.winfo_width(), root.winfo_height()):
        root.geometry(geometry)


def show_window(root):
    # Create the final native wrapper while withdrawn.
    root.update_idletasks()
    blended = blend_windows_caption(root)
    root.deiconify()
    root.update_idletasks()
    return blended


def _defer_first_frame(root, hwnd, dwm):
    """Let Tk map and paint the children before DWM presents the window."""
    import ctypes
    from ctypes import wintypes

    def cloak(enabled):
        value = wintypes.BOOL(enabled)
        return dwm(hwnd, 13, ctypes.byref(value), ctypes.sizeof(value))  # DWMWA_CLOAK

    def reveal():
        if root.winfo_exists():
            try:
                root.update_idletasks()
            finally:
                cloak(False)

    def mapped(event):
        if event.widget == root:
            root.unbind('<Map>', binding)
            # Configure follows Map. Let it run without a nested update()
            # that could re-enter a launcher command during construction.
            (root.master or root).after_idle(reveal)

    if cloak(True) == 0:
        binding = root.bind('<Map>', mapped, add='+')


def blend_windows_caption(root):
    if sys.platform != 'win32':
        return False
    import ctypes
    from ctypes import wintypes
    user32 = ctypes.WinDLL('user32')
    user32.GetAncestor.argtypes, user32.GetAncestor.restype = [wintypes.HWND, wintypes.UINT], wintypes.HWND
    hwnd = user32.GetAncestor(root.winfo_id(), 2)
    class Options(ctypes.Structure):
        _fields_ = [('flags', wintypes.DWORD), ('mask', wintypes.DWORD)]
    theme = ctypes.WinDLL('uxtheme').SetWindowThemeAttribute
    theme.argtypes = [wintypes.HWND, ctypes.c_int, ctypes.c_void_p, wintypes.DWORD]
    theme.restype = ctypes.c_long
    options = Options(3, 3)  # Hide the drawn caption/icon, keeping system commands.
    result = theme(hwnd, 1, ctypes.byref(options), ctypes.sizeof(options))
    dwm = ctypes.WinDLL('dwmapi').DwmSetWindowAttribute
    dwm.argtypes = [wintypes.HWND, wintypes.DWORD, ctypes.c_void_p, wintypes.DWORD]
    for attribute, value in ((20, 0), (34, 0xfffffffe), (35, 0xffffff)):
        color = wintypes.DWORD(value)
        dwm(hwnd, attribute, ctypes.byref(color), ctypes.sizeof(color))
    # Windows 11 can still draw the small icon despite WTNCA_NODRAWICON.
    # Replace only ICON_SMALL; leave the real ICON_BIG and executable resource
    # available to the shell. A transparent monochrome icon scales at any DPI.
    user32.CreateIcon.argtypes = [wintypes.HINSTANCE, ctypes.c_int, ctypes.c_int,
                                 wintypes.BYTE, wintypes.BYTE, ctypes.c_void_p, ctypes.c_void_p]
    user32.CreateIcon.restype = wintypes.HICON
    user32.SendMessageW.argtypes = [wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM]
    user32.SendMessageW.restype = wintypes.LPARAM
    user32.DestroyIcon.argtypes = [wintypes.HICON]
    user32.IsWindow.argtypes = [wintypes.HWND]
    mask = (wintypes.BYTE * 32)(*([255] * 32))
    pixels = (wintypes.BYTE * 32)()
    icon = user32.CreateIcon(None, 16, 16, 1, 1, mask, pixels)
    if not icon:
        raise ctypes.WinError()
    previous = user32.SendMessageW(hwnd, 0x80, 0, icon)  # WM_SETICON / ICON_SMALL

    def release(event):
        nonlocal icon
        if event.widget == root and icon:
            if user32.IsWindow(hwnd):
                user32.SendMessageW(hwnd, 0x80, 0, previous)
            user32.DestroyIcon(icon)
            icon = None

    root.bind('<Destroy>', release, add='+')
    if root.state() == 'withdrawn':
        _defer_first_frame(root, hwnd, dwm)
    return result == 0
