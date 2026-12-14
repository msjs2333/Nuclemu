"""Python entry point for the local browser workbench."""

from .workbench import Workbench as Workbench


def launch(paths=()):
    """Open the local Web workbench with the requested trusted course directories."""
    from .web import launch as launch_web

    return launch_web(paths=paths)
