"""Run one repeatable Web workbench workload per process, outside the test suite."""

import argparse
from base64 import b64encode
import json
from pathlib import Path
from statistics import median
import sys
from tempfile import TemporaryDirectory
from time import perf_counter

from nuclemu.core import Axis, Device, Experiment, Parameter, SignalOutput
from nuclemu.experiments.counting import EXPERIMENT as COUNTING
from nuclemu.web import WorkbenchHandler
from nuclemu.web_session import Application


def spectra(size):
    # Exercise the shared readout path independently of any particular detector model.
    names = ('left', 'right')[:size]

    def measure(settings, start, end, rng):
        return {name: list(rng.randbytes(1024)) for name in names}

    return Experiment('spectra', 'Spectra', 'Acquisition workload',
                      (Parameter('position', 'Position', 'mm', 0, 0, 1, True),),
                      tuple(Device(name, 'spectrum', name, 1024, input=name, axis=Axis('energy', 'keV'))
                            for name in names), measure,
                      outputs=tuple(SignalOutput(name, name, 1024) for name in names))


def peak_mib():
    if sys.platform == 'win32':
        import psutil
        return psutil.Process().memory_info().peak_wset / 2**20
    import resource
    return resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / (2**20 if sys.platform == 'darwin' else 1024)


def measure(case, folder):
    course = COUNTING if case == 'windows' else spectra(1 if case == 'single' else 2)
    now = 0
    definitions = {course.id: course}
    app = Application(definitions, folder, lambda: now)
    session = app.open(dict(experiment=course.id, seed=187))['id']

    def act(action, **fields):
        return app.request('/api/action', dict(action=action, session=session, **fields))

    if case == 'windows':
        act('configure', values={'source_present': 1})
    for output in course.outputs:
        act('output', output=output.id, enabled=True)
    for device in course.devices:
        act('start', device=device.id)
    started = perf_counter()
    saves = []
    if case == 'snapshots':
        for now in range(1, 241):
            act('configure', values={'position': now % 2})
            if now % 30 == 0:
                start = perf_counter()
                for device in course.devices:
                    act('snapshot', device=device.id)
                saves.append(perf_counter() - start)
    else:
        now = 3600 if case == 'windows' else 600
        app.state()
        for device in course.devices:
            act('snapshot', device=device.id)
    elapsed = perf_counter() - started
    full = app.state()
    assert not full['clock_error'] and full['time_s'] == now
    cursor = {key: full[key] for key in ('product_cursor', 'window_cursor')}
    encode = WorkbenchHandler.encode
    timings = []
    for _ in range(21):
        start = perf_counter()
        delta = encode(app.state(**cursor))
        timings.append(perf_counter() - start)
    start = perf_counter()
    raw = app.request('/api/download', dict(scope='experiment', session=session))[2]
    download = perf_counter() - start
    path = Path(folder, 'measurement.nuclemu')
    path.write_bytes(raw)
    payload = {'file': b64encode(path.read_bytes()).decode('ascii')}
    expected = app.lab.exchange.document['items']
    other = Application(definitions, folder, lambda: now + 1000)
    start = perf_counter()
    restored = other.request('/api/open_package', payload)
    opened_bytes = len(encode(restored))
    reopen = perf_counter() - start
    assert restored['time_s'] == now and not any(restored['gates'].values())
    assert not any(restored['output_enabled'].values())
    assert expected and other.lab.exchange.document['items'] == expected
    return dict(case=case, seconds=now, records=len(expected), setup_s=round(elapsed, 3),
                last_pair_s=round(saves[-1], 3) if saves else None,
                poll_ms=round(1000 * median(timings), 2), full_bytes=len(encode(full)),
                delta_bytes=len(delta), package_bytes=len(raw), download_s=round(download, 3),
                reopen_s=round(reopen, 3), opened_bytes=opened_bytes, peak_MiB=round(peak_mib(), 1))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('case', choices=('single', 'double', 'windows', 'snapshots'))
    with TemporaryDirectory() as directory:
        print(json.dumps(measure(parser.parse_args().case, directory)))
