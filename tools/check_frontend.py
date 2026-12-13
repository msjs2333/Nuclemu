"""Build in a clean directory and compare only Vite-owned files."""

from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]


def check_assets(built, static):
    # draw.js, style.css, images and fonts live alongside the build, not in assets/.
    expected = {p.relative_to(built) for p in built.rglob('*') if p.is_file()}
    tracked = {Path('app.js'), Path('index.html')}
    tracked.update(p.relative_to(static) for p in (static / 'assets').rglob('*') if p.is_file())
    for name in sorted(expected | tracked):
        source, target = built / name, static / name
        if not source.is_file():
            raise SystemExit(f'Stale generated file: {name}')
        if not target.is_file() or target.read_bytes() != source.read_bytes():
            raise SystemExit(f'Missing or outdated generated file: {name}')
        print(f'OK {name}')


def main():
    with TemporaryDirectory() as folder:
        root = Path(folder)
        frontend = root / 'frontend'
        shutil.copytree(ROOT / 'frontend', frontend, ignore=shutil.ignore_patterns('node_modules', 'dist'))
        shutil.copytree(ROOT / 'docs/student', root / 'docs/student')
        npm = shutil.which('npm.cmd') or shutil.which('npm')
        subprocess.run([npm, 'ci', '--no-audit', '--no-fund'], cwd=frontend, check=True)
        subprocess.run([npm, 'run', 'build'], cwd=frontend, check=True)
        check_assets(root / 'nuclemu/static', ROOT / 'nuclemu/static')


if __name__ == '__main__':
    main()
