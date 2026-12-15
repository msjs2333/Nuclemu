"""Release selection and verified downloads shared by the desktop and CLI."""

from dataclasses import dataclass
from hashlib import file_digest, sha256
from http.client import HTTPException
import json
import os
from pathlib import Path
import platform
import re
import shutil
import ssl
import sys
import tempfile
from time import monotonic
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, HTTPSHandler, Request, build_opener

from . import __version__

FEED = 'https://api.github.com/repos/msjs2333/Nuclemu/releases?per_page=100'
MAX_PACKAGE = 512 * 1024 * 1024
CHUNK = 128 * 1024
_NUMBER = r'(0|[1-9][0-9]*)'
_IDS = r'[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*'
_VERSION = re.compile(rf'v?{_NUMBER}\.{_NUMBER}\.{_NUMBER}'
                      rf'(?:-({_IDS})|(\.?dev|a|b|rc)([0-9]+))?(?:\+{_IDS})?')


def version_key(tag):
    """SemVer precedence, also accepting compact Python release suffixes."""
    match = _VERSION.fullmatch(tag) if isinstance(tag, str) and len(tag) <= 100 else None
    if not match:
        raise ValueError('无效的版本号。')
    major, minor, patch, pre, stage, serial = match.groups()
    if stage:
        stage = {'a': 'alpha', 'b': 'beta'}.get(stage, stage)
        pre = f'{stage.strip(".")}.{int(serial)}'
    identifiers = []
    for part in pre.split('.') if pre else ():
        if part.isdecimal():
            if part != str(int(part)):
                raise ValueError('预发布版本中的数字不能带前导零。')
            identifiers.append((0, int(part)))
        else:
            identifiers.append((1, part))
    return int(major), int(minor), int(patch), pre is None, tuple(identifiers)


def runtime():
    if not getattr(sys, 'frozen', False):
        return 'python'
    machine = platform.machine().lower()
    x64 = machine in ('amd64', 'x86_64', 'x64')
    if sys.platform == 'win32' and x64:
        return 'windows-x64'
    if sys.platform == 'darwin':
        if x64:
            return 'macos-x86_64'
        if machine in ('arm64', 'aarch64'):
            return 'macos-arm64'
    if sys.platform == 'linux' and x64:
        return 'linux-deb' if sys.executable == '/opt/nuclemu/nuclemu' else 'linux-tar'
    return 'unsupported'


def _package_name(names, version, target):
    if target == 'windows-x64':
        return f'Nuclemu-{version}-windows-x64-setup.exe'
    if target in ('macos-arm64', 'macos-x86_64'):
        return f'Nuclemu-{version}-{target}.dmg'
    if target in ('linux-tar', 'linux-deb'):
        pattern = (rf'nuclemu_{re.escape(version)}-([0-9]+)_amd64\.deb' if target == 'linux-deb'
                   else rf'nuclemu-{re.escape(version)}-([0-9]+)-linux-amd64\.tar\.gz')
        return max(((int(m[1]), name) for name in names if (m := re.fullmatch(pattern, name))),
                   default=(0, None))[1]


def tls_context():
    context = ssl.create_default_context()
    # python.org's OpenSSL may default to a build-host Python.framework path.
    if (sys.platform == 'darwin' and getattr(sys, 'frozen', False)
            and not os.getenv('SSL_CERT_FILE')):
        context.load_verify_locations(cafile='/etc/ssl/cert.pem')
    if not context.cert_store_stats()['x509_ca'] and not ssl.get_default_verify_paths().capath:
        raise OSError('未找到受信任的 CA 证书，请检查系统证书或 SSL_CERT_FILE。')
    return context


def _https(url):
    if not isinstance(url, str) or any(ord(c) <= 32 or ord(c) == 127 for c in url):
        raise ValueError('无效的 HTTPS 地址。')
    parts = urlsplit(url)
    if parts.scheme != 'https' or not parts.hostname or parts.username is not None or '\\' in parts.netloc:
        raise ValueError('更新源和下载地址必须使用 HTTPS。')
    return url


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def _open(url):
    # Check every hop before sending even the first byte to a redirect target.
    opener = build_opener(HTTPSHandler(context=tls_context()), _NoRedirect())
    for _ in range(6):
        try:
            return opener.open(Request(url, headers={'User-Agent': f'Nuclemu/{__version__}'}), timeout=8)
        except HTTPError as error:
            with error:
                if error.code not in (301, 302, 303, 307, 308) or not error.headers.get('Location'):
                    raise
                url = _https(urljoin(url, error.headers['Location']))
    raise OSError('更新地址重定向次数过多。')


class Cancelled(Exception):
    """The user cancelled a transfer."""


def _check_cancel(cancel):
    if cancel is not None and cancel.is_set():
        raise Cancelled('已取消。')


class _CopySource:
    """Check for cancellation between local writes, including the last one."""

    def __init__(self, stream, cancel):
        self.stream, self.cancel = stream, cancel

    def read(self, size):
        _check_cancel(self.cancel)
        return self.stream.read(size)


def _read(url, limit, *, cancel, open_url, output=None, progress=None, expected_size=None):
    _check_cancel(cancel)
    deadline = monotonic() + (900 if output else 30)
    total = 0
    data = bytearray()
    digest = sha256()
    try:
        with (open_url or _open)(_https(url)) as response:
            size = response.headers.get('Content-Length')
            size = int(size) if size is not None else expected_size
            if size is not None and not 0 < size <= limit:
                raise ValueError('更新文件为空或超过大小限制。')
            while True:
                _check_cancel(cancel)
                if monotonic() > deadline:
                    raise TimeoutError('读取更新超时。')
                chunk = response.read1(CHUNK)
                _check_cancel(cancel)
                if not chunk:
                    break
                total += len(chunk)
                if total > limit:
                    raise ValueError('更新文件超过大小限制。')
                if output is None:
                    data.extend(chunk)
                else:
                    output.write(chunk)
                    digest.update(chunk)
                    if progress:
                        progress(total, size)
            _check_cancel(cancel)
            if not total or any(n is not None and n != total for n in (size, expected_size)):
                raise ValueError('更新文件长度与预期不符。')
            return data if output is None else digest.hexdigest()
    except HTTPException as error:
        raise OSError(f'无法读取更新响应：{error}') from error


@dataclass(frozen=True)
class Release:
    current: str
    latest: str
    target: str
    page: str
    name: str | None = None
    url: str | None = None
    sums: str | None = None
    size: int | None = None

    @property
    def available(self):
        return version_key(self.latest) > version_key(self.current)

    @property
    def guidance(self):
        if self.target == 'python':
            return ('当前为 Python 环境。请从发布页获取新版源码。源码或可编辑安装请更新项目目录，'
                    'pip 安装请在新版目录运行 python -m pip install --upgrade .')
        if self.target == 'unsupported':
            return '当前平台或架构没有适用的安装包。'
        if self.available and not self.name:
            return '本次发布缺少适用于当前系统的安装包。'
        return ''


def check(*, feed=None, prerelease=False, cancel=None, open_url=None):
    endpoint = feed or os.getenv('NUCLEMU_UPDATE_FEED') or FEED
    best = None
    for page in range(1, 11):
        url = endpoint if page == 1 else f'{endpoint}&page={page}'
        raw = _read(url, 4 * 1024 * 1024, cancel=cancel, open_url=open_url)
        try:
            rows = json.loads(raw)
        except (ValueError, RecursionError) as error:
            raise ValueError('无法解析发布列表。') from error
        if isinstance(rows, dict):
            rows = [rows]
        if not isinstance(rows, list):
            raise ValueError('更新源未返回发布列表。')
        for row in rows:
            if not isinstance(row, dict) or row.get('draft', False) is not False:
                continue
            try:
                key = version_key(row.get('tag_name'))
            except ValueError:
                continue
            if not prerelease and (row.get('prerelease', False) is not False or not key[3]):
                continue
            if best is None or key > best[0]:
                best = key, row
        if endpoint != FEED or len(rows) < 100:
            break
    else:
        raise ValueError('发布列表过长，无法确认最新版本。')
    if not best:
        raise ValueError('没有找到符合条件的发布版本。')
    row = best[1]
    latest = row['tag_name'].removeprefix('v')
    target = runtime()
    page_url = _https(row.get('html_url'))
    result = Release(__version__, latest, target, page_url)
    if not result.available or target in ('python', 'unsupported'):
        return result
    assets = row.get('assets', [])
    if not isinstance(assets, list):
        raise ValueError('无效的发布文件列表。')
    files = {}
    for asset in assets:
        if not isinstance(asset, dict) or not isinstance(asset.get('name'), str):
            raise ValueError('无效的发布文件信息。')
        name = asset['name']
        if name in files:
            raise ValueError('发布文件名重复。')
        files[name] = asset
    name = _package_name(files, latest, target)
    if name not in files:
        return result
    if 'SHA256SUMS.txt' not in files:
        raise ValueError('本次发布缺少 SHA256SUMS.txt，已禁止下载。')
    size = files[name].get('size')
    if size is not None and (type(size) is not int or not 0 < size <= MAX_PACKAGE):
        raise ValueError('安装包大小无效或超过大小限制。')
    return Release(__version__, latest, target, page_url, name, _https(files[name].get('browser_download_url')),
                   _https(files['SHA256SUMS.txt'].get('browser_download_url')), size)


@dataclass(frozen=True)
class Download:
    path: Path
    digest: str

    def verify(self):
        with self.path.open('rb') as stream:
            actual = file_digest(stream, 'sha256').hexdigest()
        if actual != self.digest:
            self.path.unlink()
            raise ValueError('文件已改变，SHA-256 校验失败，已删除。')


def download(release, directory=None, *, cancel=None, progress=None, open_url=None):
    if not release.available:
        raise ValueError('没有更高版本可下载。')
    if release.guidance:
        raise ValueError(release.guidance)
    name = release.name
    if not re.fullmatch(r'[A-Za-z0-9_+.-]+', name) or name in ('.', '..'):
        raise ValueError('无效的文件名。')
    sums = _read(release.sums, 256 * 1024, cancel=cancel, open_url=open_url).decode('utf-8-sig')
    matches = []
    for line in sums.splitlines():
        if not line:
            continue
        match = re.fullmatch(r'([0-9a-fA-F]{64}) [ *](.+)', line)
        if not match:
            raise ValueError('SHA256SUMS.txt 格式无效。')
        if match[2] == name:
            matches.append(match[1].lower())
    if len(matches) != 1:
        raise ValueError('SHA256SUMS.txt 中缺少唯一匹配的文件记录。')
    parent = Path(directory).resolve() if directory is not None else Path.home() / '.nuclemu' / 'updates'
    parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    # Anonymous during network I/O, including if the launcher exits mid-read.
    with tempfile.TemporaryFile(dir=parent) as stream:
        digest = _read(release.url, MAX_PACKAGE, cancel=cancel, open_url=open_url,
                       expected_size=release.size, output=stream, progress=progress)
        if digest != matches[0]:
            raise ValueError('SHA-256 校验失败，已删除下载的文件。')
        stream.seek(0)
        _check_cancel(cancel)
        folder = Path(tempfile.mkdtemp(prefix='nuclemu-', dir=parent))
        partial = folder / 'download.part'
        try:
            with partial.open('xb') as output:
                shutil.copyfileobj(_CopySource(stream, cancel), output, CHUNK)
            _check_cancel(cancel)
            path = partial.rename(folder / name)
            return Download(path, digest)
        except BaseException:
            partial.unlink(missing_ok=True)
            folder.rmdir()
            raise
