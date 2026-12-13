"""Exercise installed or relocated binaries against cross-platform sample files."""
import argparse
import base64
import csv
from hashlib import sha256
import json
from math import isclose
from pathlib import Path
import re
import selectors
import signal
import socket
import subprocess
from urllib.request import Request, urlopen
from zipfile import ZipFile


def read_recipes(samples):
    return json.loads((samples / 'recipes.json').read_text(encoding='utf-8'))


def check_calibration(document):
    assert document == dict(
        format='nuclemu.calibration/3', mapping='linear', domain=[0, 1023],
        experiment='alpha', device='mca', channels=1024, channel1=0, value1=0,
        channel2=1000, value2=6, quantity='energy', unit='MeV', conditions={},
    ), document


def run_sample(invoke, name, recipe, output):
    course = recipe['course']
    settings = [value for setting in recipe['settings'] for value in ('--set', setting)]
    arguments = ['run', course, *settings, '--seed', '187', '--duration', '3']
    for signal in recipe['outputs']:
        arguments.extend(('--enable-output', signal))
    for device, seconds in recipe['windows'].items():
        arguments.extend(('--window', f'{device}={seconds}'))
    if 'points' in recipe:
        calibration = output / f'{name}-calibration.json'
        invoke('calibrate', course, *settings, '--points', *recipe['points'], '--output', calibration)
        check_calibration(json.loads(calibration.read_text(encoding='utf-8')))
        arguments.extend(('--calibration', calibration, '--roi', '0:1023'))
    path = output / (name + '.nuclemu')
    analysis_json = output / f'{name}-analysis.json'
    analysis_csv = output / f'{name}-analysis.csv'
    message = invoke(*arguments, '--package', path, '--output', analysis_json, '--output', analysis_csv)
    if 'points' in recipe:
        assert re.search(r'coordinate=\S+ MeV', message), message
    analysis = json.loads(analysis_json.read_text(encoding='utf-8'))
    devices = tuple(recipe['windows']) or ('mca',)
    check_product(analysis, recipe, devices)
    calibration = analysis.get('calibration')
    if 'points' in recipe:
        check_calibration(calibration)
    else:
        assert calibration is None
    counts = check_csv(analysis_csv, analysis['devices'], calibration, analysis=True)
    assert counts == {
        device: sum(sum(row['readings'].get(device, [])) for row in analysis['segments'])
        for device in devices
    }
    return path


def check_package(path, course):
    with ZipFile(path) as archive:
        assert sorted(archive.namelist()) == ['experiment.sqlite3', 'manifest.json']
        manifest = json.loads(archive.read('manifest.json'))
        database = archive.read('experiment.sqlite3')
    assert manifest['format'] == 'nuclemu.package/2' and manifest['version'] == 2
    assert manifest['schema'] == 'nuclemu.experiment/2' and manifest['experiment'] == course
    assert manifest['database'] == 'experiment.sqlite3'
    assert manifest['sha256'] == sha256(database).hexdigest()
    assert database.startswith(b'SQLite format 3\0') and int.from_bytes(database[60:64], 'big') == 2


def check_product(product, recipe, devices):
    assert product['format'] == 'nuclemu.measurement/2' and product['experiment'] == recipe['course']
    assert product['seed'] == 187 and product['devices'].keys() == set(devices)
    axis = None if recipe['windows'] else dict(quantity='energy', unit='MeV')
    for device in product['devices'].values():
        assert device['axis'] == axis and device['unit'] == 'count' and device['time_unit'] == 's'
        assert device['channels'] == (1 if axis is None else 1024)


def check_csv(path, devices, calibration, *, analysis=False):
    counts = dict.fromkeys(devices, 0)
    with path.open(encoding='utf-8', newline='') as stream:
        if not analysis:
            header = stream.readline()
            assert header.startswith('# ') and json.loads(header[2:])['format'] == 'nuclemu.item/2'
        reader = csv.DictReader(stream)
        assert {'quantity', 'unit', 'coordinate'} <= set(reader.fieldnames)
        assert 'energy_MeV' not in reader.fieldnames
        assert ('format' in reader.fieldnames) == analysis
        for row in reader:
            if analysis:
                assert row['format'] == 'nuclemu.analysis/1'
            device = row['device']
            axis = devices[device]['axis'] or dict(quantity='', unit='')
            assert row['quantity'] == axis['quantity'] and row['unit'] == axis['unit']
            if calibration and device == calibration['device']:
                assert isclose(float(row['coordinate']), int(row['channel']) * 6 / 1000, abs_tol=1e-12)
            else:
                assert row['coordinate'] == ''
            counts[device] += int(row['counts'])
    return counts


def inspect_sample(invoke, source, name, recipe, output):
    check_package(source, recipe['course'])
    listing = json.loads(invoke('files', 'inspect', source))
    assert listing['format'] == 'nuclemu.experiment/2' and listing['experiment'] == recipe['course']
    record, = (row for row in listing['records'] if row['kind'] == 'measurement')
    json_path = output / f'{name}.json'
    csv_path = output / f'{name}.csv'
    for path in (json_path, csv_path):
        invoke('files', 'export', source, '--item', record['id'], '--output', path)
    bundle = json.loads(json_path.read_text(encoding='utf-8'))
    from_csv = output / f'{name}-from-csv.json'
    invoke('files', 'export', csv_path, '--item', record['id'], '--output', from_csv)
    assert json.loads(from_csv.read_text(encoding='utf-8')) == bundle
    assert bundle['format'] == 'nuclemu.item/2' and bundle['definition']['id'] == recipe['course']
    assert bundle['definition']['short_code'] == name
    axis = None if recipe['windows'] else dict(quantity='energy', unit='MeV')
    assert all(device['axis'] == axis for device in bundle['definition']['devices'])
    calibrations = [row['document'] for row in bundle['items'] if row['kind'] == 'calibration']
    calibration = None
    if 'points' in recipe:
        calibration, = calibrations
        check_calibration(calibration)
    else:
        assert not calibrations

    measurements = [row['document'] for row in bundle['items'] if row['kind'] == 'measurement']
    devices = tuple(recipe['windows']) or ('mca',)
    assert tuple(row['snapshot']['device'] for row in measurements) == devices
    readings, metadata = {}, {}
    for product, device in zip(measurements, devices):
        check_product(product, recipe, (device,))
        metadata.update(product['devices'])
        assert product['snapshot']['exposure_s'] == 3
        windows = product['windows']
        if device in recipe['windows']:
            preset = recipe['windows'][device]
            assert [row['complete'] for row in windows] == ([True] * 3 if preset == 1 else [False])
            assert [row['end_exposure_s'] - row['start_exposure_s'] for row in windows] == [min(preset, 3)] * len(windows)
        counts = [sum(row['counts'][i] for row in windows) for i in range(metadata[device]['channels'])]
        assert sum(counts) > 0
        readings[device] = counts
    assert check_csv(csv_path, metadata, calibration) == {device: sum(counts) for device, counts in readings.items()}
    return listing, record, bundle, calibration, readings


def reopen_sample(post, source, record, calibration, readings):
    state = post('open_package', file=base64.b64encode(source.read_bytes()).decode())
    session = state['id']
    assert state['portable_loaded'] and len(state['saved_measurements']) == len(readings)
    for member in record.get('measurements', [record]):
        device = member['device']
        post('action', session=session, action='device', device=device)
        selected = post('action', session=session, action='select', device=device, item_id=member['id'])
        observation = selected['selected_observation']
        assert observation['counts'] == readings[device] and observation['exposure_s'] == 3
        assert selected['calibration'] == calibration
        assert selected['calibration_context']['settings'] == {}
        assert 'physical_axis' in selected['analysis'] and 'energy_axis' not in selected['analysis']
        if device == 'mca':
            readout = selected['readout']
            assert (readout['counts'], readout['quantity'], readout['unit'], readout['coordinate']) == (
                sum(readings[device]), 'energy', 'MeV', None,
            )
            result = post('action', session=session, action='calculate_roi', device=device,
                          roi=[0, 1023], roi_context=selected['roi_context'])['roi_result']
            roi = result['readout']
            assert result['calibration'] == calibration
            assert (roi['roi_counts'], roi['quantity'], roi['unit']) == (sum(readings[device]), 'energy', 'MeV')
            if calibration:
                assert isclose(roi['coordinate'], roi['centroid'] * 0.006)
            else:
                assert roi['coordinate'] is None
    return session


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--cli', required=True, type=Path)
    parser.add_argument('--samples', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    cli = str(args.cli.resolve())
    samples = args.samples.resolve()
    recipes = read_recipes(samples)
    args.output = args.output.resolve()
    args.output.mkdir(parents=True, exist_ok=False)

    def invoke(*arguments):
        result = subprocess.run([cli, *map(str, arguments)], cwd=args.output,
                                capture_output=True, encoding='utf-8', timeout=30)
        if result.returncode:
            raise AssertionError(result.stderr)
        return result.stdout

    invoke('validate')
    process = subprocess.Popen([cli, 'serve', '--no-gui'], cwd=args.output,
                               stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    try:
        with selectors.DefaultSelector() as selector:
            selector.register(process.stdout, selectors.EVENT_READ)
            if not selector.select(20):
                raise AssertionError('No ready URL')
            line = process.stdout.readline()
        match = re.search(r'http://127\.0\.0\.1:(\d+)/', line)
        if match is None:
            raise AssertionError(line + process.stderr.read())
        url, port = match[0], int(match[1])

        def post(route, **data):
            request = Request(url + 'api/' + route, json.dumps(data).encode(),
                              {'Content-Type': 'application/json'})
            with urlopen(request, timeout=10) as response:
                return json.load(response)

        with urlopen(url + 'api/catalog', timeout=10) as response:
            catalog = json.load(response)
        assert {r['id'] for r in catalog['experiments']} == {'alpha', 'beta', 'counting', 'compton', 'rutherford'}
        with urlopen(url, timeout=10) as response:
            html = response.read().decode()
        assets = set(re.findall(r'(?:href|src)="(/[^"]+)"', html))
        assets.update(('/draw.js', '/cover-beta-absorption.webp', '/lab-sans.woff'))
        for asset in assets:
            with urlopen(url.rstrip('/') + asset, timeout=10) as response:
                assert response.read(), asset
        measurements = {}
        generated = args.output / 'measured'
        generated.mkdir()
        for name, recipe in recipes.items():
            source = samples / (name + '.nuclemu')
            listing, record, bundle, calibration, readings = inspect_sample(invoke, source, name, recipe, args.output)
            fresh = run_sample(invoke, name, recipe, generated)
            _, _, _, _, fresh_readings = inspect_sample(invoke, fresh, name, recipe, generated)
            assert fresh_readings == readings, name
            session = reopen_sample(post, source, record, calibration, readings)
            # Re-export all items through this binary's service and reopen with CLI.
            request = Request(url + 'api/download', json.dumps(dict(session=session, scope='experiment')).encode(),
                              {'Content-Type': 'application/json'})
            copied = args.output / (name + '.nuclemu')
            with urlopen(request, timeout=10) as response:
                copied.write_bytes(response.read())
            check_package(copied, recipe['course'])
            copied_listing = json.loads(invoke('files', 'inspect', copied))
            assert copied_listing['items'] == listing['items']
            copied_json = args.output / (name + '-reopened.json')
            invoke('files', 'export', copied, '--item', record['id'], '--output', copied_json)
            assert json.loads(copied_json.read_text(encoding='utf-8'))['items'] == bundle['items']
            measurements[name] = [dict(device=device, exposure_s=3, counts=sum(counts))
                                  for device, counts in readings.items()]
            token = post('action', session=session, action='freeze')['confirmation_id']
            post('action', session=session, action='discard', confirmation_id=token)
        process.send_signal(signal.SIGINT)
        stdout, stderr = process.communicate(timeout=10)
        assert process.returncode == 0, (process.returncode, stderr)
        with socket.socket() as listener:
            listener.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            listener.bind(('127.0.0.1', port))
            listener.listen()
        report = dict(passed=True, cli=cli, samples=measurements, assets=len(assets),
                      interrupt_exit=process.returncode, port_rebound=port)
        (args.output / 'report.json').write_text(json.dumps(report, indent=2))
        print(json.dumps(report, indent=2))
    finally:
        if process.poll() is None:
            process.kill()
            process.wait()


if __name__ == '__main__':
    main()
