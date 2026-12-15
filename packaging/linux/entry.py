"""Standalone Linux command line entry point."""
import sys
from nuclemu.cli import main

if __name__ == '__main__':
    if sys.argv[1:2] == ['--desktop-entry']:
        raise SystemExit(main(['serve', '--gui', *sys.argv[2:]], desktop_entry=True))
    raise SystemExit(main())
