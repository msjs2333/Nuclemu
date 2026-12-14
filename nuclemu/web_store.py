"""Identity of the local workbench database reserved by desktop save."""

from pathlib import Path


class WorkbenchStore:
    def __init__(self, directory):
        self.directory = Path(directory).absolute()

    @property
    def database_path(self):
        return self.directory / 'workbench.sqlite3'
