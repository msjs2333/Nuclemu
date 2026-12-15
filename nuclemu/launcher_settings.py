"""User preferences read only by the desktop launcher."""

from dataclasses import asdict, dataclass, replace
import json
import os
from pathlib import Path
import tempfile
from threading import Lock
from time import time

_write_lock = Lock()


@dataclass(frozen=True)
class LauncherSettings:
    port: int = 0
    open_browser: bool = False
    check_updates: bool = False
    last_update_check_utc: int = 0

    def __post_init__(self):
        if type(self.port) is not int or not 0 <= self.port <= 65535:
            raise ValueError('端口须为 0（自动）或 1–65535 的整数。')
        if type(self.open_browser) is not bool:
            raise ValueError('自动打开浏览器须为布尔值。')
        if type(self.check_updates) is not bool:
            raise ValueError('启动时检查更新须为布尔值。')
        if type(self.last_update_check_utc) is not int or self.last_update_check_utc < 0:
            raise ValueError('上次检查时间须为非负整数。')


def _path(path):
    return Path.home() / '.nuclemu' / 'launcher.json' if path is None else Path(path)


def load_settings(path=None):
    """Return defaults only for a missing file; leave damaged files untouched."""
    target = _path(path)
    try:
        text = target.read_text(encoding='utf-8')
    except FileNotFoundError:
        return LauncherSettings()
    except UnicodeError as error:
        raise ValueError(f'启动器设置无效（{target}）：不是 UTF-8 文件。请在设置中保存有效值以恢复。') from error
    except OSError as error:
        raise OSError(f'无法读取启动器设置（{target}）：{error}') from error
    try:
        value = json.loads(text)
        if (not isinstance(value, dict) or not {'port', 'open_browser'} <= value.keys()
                or value.keys() - LauncherSettings.__dataclass_fields__.keys()):
            raise ValueError('缺少 port、open_browser 或包含未知设置。')
        return LauncherSettings(**value)
    except ValueError as error:
        raise ValueError(f'启动器设置无效（{target}）：{error} 请在设置中保存有效值以恢复。') from error


def begin_update_check(path=None):
    """Record even failed attempts, without rewriting preferences from a stale window."""
    if os.getenv('NUCLEMU_DISABLE_UPDATE_CHECK') == '1':
        return False
    with _write_lock:
        settings = load_settings(path)
        now = int(time())
        last = settings.last_update_check_utc
        if not settings.check_updates or (last and 0 <= now - last < 86400):
            return False
        _write(replace(settings, last_update_check_utc=now), path)
        return True


def save_settings(settings: LauncherSettings, path=None, *, retain_check_time=False):
    """An automatic check may have run while the settings editor was open."""
    with _write_lock:
        if retain_check_time:
            try:
                last = load_settings(path).last_update_check_utc
            except (OSError, ValueError):
                last = 0
            settings = replace(settings, last_update_check_utc=last)
        _write(settings, path)
        return settings


def _write(settings, path):
    """Replace the file after a complete write; callers save only on acceptance."""
    if not isinstance(settings, LauncherSettings):
        raise TypeError('settings must be LauncherSettings')
    target = _path(path)
    temporary = None
    try:
        target.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', newline='\n',
                                         dir=target.parent, prefix=f'.{target.name}.',
                                         suffix='.tmp', delete=False) as stream:
            temporary = Path(stream.name)
            data = asdict(settings)
            if not settings.check_updates and not settings.last_update_check_utc:
                del data['check_updates'], data['last_update_check_utc']
            json.dump(data, stream, ensure_ascii=False, indent=2)
            stream.write('\n')
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, target)
    except OSError as error:
        raise OSError(f'无法保存启动器设置（{target}）：{error}；原设置文件保持不变。') from error
    finally:
        if temporary is not None:
            try:
                temporary.unlink(missing_ok=True)
            except OSError:
                pass
