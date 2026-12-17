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


def read_manifest(samples):
    manifest = json.loads((samples / 'recipes.json').read_text(encoding='utf-8'))
    for recipe in manifest['samples'].values():
        recipe.setdefault('duration_s', manifest['duration_s'])
    return manifest


def check_catalog(catalog, manifest):
    courses = catalog['experiments']
    expected = {name: recipe['course'] for name, recipe in manifest['samples'].items()}
    assert len(courses) == len(expected) and {
        row['short_code']: row['id'] for row in courses
    } == expected, courses


def calibration_coordinate(calibration, channel):
    slope = ((calibration['value2'] - calibration['value1'])
             / (calibration['channel2'] - calibration['channel1']))
    return calibration['value1'] + slope * (channel - calibration['channel1'])


def run_sample(invoke, name, recipe, manifest, output):
    course = recipe['course']
    settings = [value for setting in recipe['settings'] for value in ('--set', setting)]
    arguments = ['run', course, *settings, '--seed', manifest['seed']]
    if 'steps' in recipe:
        arguments.extend(value for step in recipe['steps'] for value in ('--step', step))
    else:
        arguments.extend(('--duration', recipe['duration_s']))
    for signal in recipe['outputs']:
        arguments.extend(('--enable-output', signal))
    for device, expected in recipe['devices'].items():
        arguments.extend(('--window', f"{device}={expected['window_s']}"))
    expected_calibration = recipe.get('calibration')
    if expected_calibration:
        calibration = output / f'{name}-calibration.json'
        points = [expected_calibration[key] for key in ('channel1', 'value1', 'channel2', 'value2')]
        invoke('calibrate', course, *settings, '--device', expected_calibration['device'],
               '--points', *points, '--output', calibration)
        assert json.loads(calibration.read_text(encoding='utf-8')) == expected_calibration, name
        arguments.extend(('--calibration', calibration))
        if len(recipe['devices']) == 1:
            arguments.extend(('--roi', ':'.join(map(str, expected_calibration['domain']))))
    path = output / (name + '.nuclemu')
    analysis_json = output / f'{name}-analysis.json'
    analysis_csv = output / f'{name}-analysis.csv'
    message = invoke(*arguments, '--package', path, '--output', analysis_json, '--output', analysis_csv)
    if expected_calibration and len(recipe['devices']) == 1:
        assert re.search(r'coordinate=\S+ ' + re.escape(expected_calibration['unit']), message), message
    analysis = json.loads(analysis_json.read_text(encoding='utf-8'))
    devices = recipe['devices']
    check_product(analysis, recipe, manifest, devices)
    if expected_calibration and expected_calibration['conditions']:
        assert analysis.get('conditional_calibration') == expected_calibration, name
        assert analysis.get('calibration') is None, name
    else:
        assert analysis.get('calibration') == expected_calibration, name
        assert analysis.get('conditional_calibration') is None, name
    counts = check_csv(analysis_csv, devices, expected_calibration, analysis=True)
    expected_counts = {device: sum(expected['window_counts']) for device, expected in devices.items()}
    assert counts == expected_counts == {
        device: sum(sum(row['readings'].get(device, [])) for row in analysis['segments'])
        for device in devices
    }, name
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


def check_product(product, recipe, manifest, devices):
    assert product['format'] == 'nuclemu.measurement/2' and product['experiment'] == recipe['course']
    assert product['seed'] == manifest['seed'] and product['devices'].keys() == set(devices)
    for device, actual in product['devices'].items():
        expected = recipe['devices'][device]
        assert actual['unit'] == 'count' and actual['time_unit'] == 's'
        assert all(actual[field] == expected[field] for field in ('kind', 'channels', 'axis')), device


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
                assert isclose(float(row['coordinate']),
                               calibration_coordinate(calibration, int(row['channel'])), abs_tol=1e-12)
            else:
                assert row['coordinate'] == ''
            counts[device] += int(row['counts'])
    return counts


def check_windows(windows, expected, duration, label):
    counts = [sum(row['counts']) for row in windows]
    assert counts == expected['window_counts'], (label, counts, expected['window_counts'])
    preset = expected['window_s']
    for number, row in enumerate(windows):
        start = number * preset
        end = min(start + preset, duration)
        assert isclose(row['start_exposure_s'], start) and isclose(row['end_exposure_s'], end), (label, row)
        assert isclose(row['window_s'], preset), (label, row)
        assert row['complete'] is (start + preset <= duration), (label, row)
        assert len(row['counts']) == expected['channels'], (label, row)
        if 'lab_start_s' in expected:
            origin = expected['lab_start_s']
            assert isclose(row['parts'][0]['start_s'], origin + start), (label, row)
            assert isclose(row['parts'][-1]['end_s'], origin + end), (label, row)


def inspect_sample(invoke, source, name, recipe, manifest, output):
    check_package(source, recipe['course'])
    listing = json.loads(invoke('files', 'inspect', source))
    assert listing['format'] == 'nuclemu.experiment/2' and listing['experiment'] == recipe['course']
    records = [row for row in listing['records'] if row['kind'] == 'measurement']
    bundles, readings = {}, {}
    for index, record in enumerate(records, 1):
        stem = name if len(records) == 1 else f'{name}-{index}'
        bundle, record_readings = inspect_record(invoke, source, record, name, recipe, manifest, output, stem)
        assert not readings.keys() & record_readings.keys(), (name, record)
        bundles[record['id']] = bundle
        readings.update(record_readings)
    assert readings.keys() == recipe['devices'].keys(), name
    return listing, records, bundles, readings


def inspect_record(invoke, source, record, name, recipe, manifest, output, stem):
    json_path = output / f'{stem}.json'
    csv_path = output / f'{stem}.csv'
    for path in (json_path, csv_path):
        invoke('files', 'export', source, '--item', record['id'], '--output', path)
    bundle = json.loads(json_path.read_text(encoding='utf-8'))
    from_csv = output / f'{stem}-from-csv.json'
    invoke('files', 'export', csv_path, '--item', record['id'], '--output', from_csv)
    assert json.loads(from_csv.read_text(encoding='utf-8')) == bundle
    assert bundle['format'] == 'nuclemu.item/2' and bundle['definition']['id'] == recipe['course']
    assert bundle['definition']['short_code'] == name
    devices = recipe['devices']
    assert {device['id']: device['axis'] for device in bundle['definition']['devices']} == {
        device: expected['axis'] for device, expected in devices.items()
    }, name
    measurements = [row['document'] for row in bundle['items'] if row['kind'] == 'measurement']
    record_devices = {member['device'] for member in record.get('measurements', [record])}
    assert len(measurements) == len(record_devices), (name, record)
    assert {row['snapshot']['device'] for row in measurements} == record_devices <= devices.keys(), name
    calibration = recipe.get('calibration')
    if calibration and calibration['device'] not in record_devices:
        calibration = None
    calibrations = [row['document'] for row in bundle['items'] if row['kind'] == 'calibration']
    assert calibrations == ([calibration] if calibration else []), name

    readings = {}
    for product in measurements:
        device = product['snapshot']['device']
        check_product(product, recipe, manifest, (device,))
        assert product['snapshot']['exposure_s'] == recipe['duration_s'], (name, device)
        windows = product['windows']
        check_windows(windows, devices[device], recipe['duration_s'], f'{name}/{device}')
        readings[device] = [sum(channel) for channel in zip(*(row['counts'] for row in windows))]
    assert check_csv(csv_path, {d: devices[d] for d in record_devices}, calibration) == {
        device: sum(counts) for device, counts in readings.items()
    }, name
    return bundle, readings


def reopen_sample(post, source, records, recipe, readings):
    state = post('open_package', file=base64.b64encode(source.read_bytes()).decode())
    session = state['id']
    assert state['portable_loaded'] and state['definition']['id'] == recipe['course'], source
    assert len(state['saved_measurements']) == len(readings), source
    calibration = recipe.get('calibration')
    members = [member for record in records for member in record.get('measurements', [record])]
    assert len(members) == len(readings) and {member['device'] for member in members} == readings.keys(), source
    for member in members:
        device = member['device']
        expected = recipe['devices'][device]
        device_calibration = calibration if calibration and calibration['device'] == device else None
        total = sum(expected['window_counts'])
        post('action', session=session, action='device', device=device)
        selected = post('action', session=session, action='select', device=device, item_id=member['id'])
        observation = selected['selected_observation']
        assert observation['counts'] == readings[device] and sum(observation['counts']) == total
        assert observation['exposure_s'] == recipe['duration_s']
        assert selected['calibration'] == device_calibration
        assert selected['calibration_context']['settings'] == (device_calibration or {}).get('conditions', {})
        assert 'physical_axis' in selected['analysis'] and 'energy_axis' not in selected['analysis']
        if expected['kind'] == 'spectrum':
            axis = expected['axis']
            readout = selected['readout']
            assert (readout['counts'], readout['quantity'], readout['unit'], readout['coordinate']) == (
                total, axis['quantity'], axis['unit'], None,
            )
            result = post('action', session=session, action='calculate_roi', device=device,
                          roi=[0, expected['channels'] - 1], roi_context=selected['roi_context'])['roi_result']
            roi = result['readout']
            assert result['calibration'] == device_calibration
            assert (roi['roi_counts'], roi['quantity'], roi['unit']) == (total, axis['quantity'], axis['unit'])
            if device_calibration:
                assert isclose(roi['coordinate'], calibration_coordinate(device_calibration, roi['centroid']))
            else:
                assert roi['coordinate'] is None
    return session


def check_samples(invoke, url, samples, manifest, output):
    def request(route, **data):
        message = Request(url + 'api/' + route, json.dumps(data).encode(),
                          {'Content-Type': 'application/json'})
        with urlopen(message, timeout=15) as response:
            return response.read()

    def post(route, **data):
        return json.loads(request(route, **data))

    generated = output / 'measured'
    generated.mkdir()
    measurements = {}
    for name, recipe in manifest['samples'].items():
        source = samples / (name + '.nuclemu')
        listing, records, bundles, readings = inspect_sample(invoke, source, name, recipe, manifest, output)
        fresh = run_sample(invoke, name, recipe, manifest, generated)
        _, _, _, fresh_readings = inspect_sample(invoke, fresh, name, recipe, manifest, generated)
        assert fresh_readings == readings, name
        session = reopen_sample(post, source, records, recipe, readings)
        copied = output / (name + '.nuclemu')
        copied.write_bytes(request('download', session=session, scope='experiment'))
        check_package(copied, recipe['course'])
        copied_listing = json.loads(invoke('files', 'inspect', copied))
        assert copied_listing['items'] == listing['items'], name
        assert copied_listing['records'] == listing['records'], name
        for index, record in enumerate(records, 1):
            stem = name if len(records) == 1 else f'{name}-{index}'
            copied_json = output / f'{stem}-reopened.json'
            invoke('files', 'export', copied, '--item', record['id'], '--output', copied_json)
            assert json.loads(copied_json.read_text(encoding='utf-8'))['items'] == bundles[record['id']]['items'], name
        measurements[name] = [dict(device=device, exposure_s=recipe['duration_s'], counts=sum(counts))
                              for device, counts in readings.items()]
        token = post('action', session=session, action='freeze')['confirmation_id']
        post('action', session=session, action='discard', confirmation_id=token)
    return measurements


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--cli', required=True, type=Path)
    parser.add_argument('--samples', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    cli = str(args.cli.resolve())
    samples = args.samples.resolve()
    manifest = read_manifest(samples)
    args.output = args.output.resolve()
    args.output.mkdir(parents=True, exist_ok=False)

    def invoke(*arguments):
        result = subprocess.run([cli, *map(str, arguments)], cwd=args.output,
                                capture_output=True, encoding='utf-8', timeout=30)
        if result.returncode:
            raise AssertionError(result.stderr)
        return result.stdout

    invoke('validate')
    assert json.loads(invoke('update', '--check-tls', '--json'))['ca_count'] > 0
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

        with urlopen(url + 'api/catalog', timeout=10) as response:
            check_catalog(json.load(response), manifest)
        with urlopen(url, timeout=10) as response:
            html = response.read().decode()
        assets = set(re.findall(r'(?:href|src)="(/[^"]+)"', html))
        assets.update(('/draw.js', '/cover-beta-absorption.webp', '/lab-sans.woff'))
        for asset in assets:
            with urlopen(url.rstrip('/') + asset, timeout=10) as response:
                assert response.read(), asset
        measurements = check_samples(invoke, url, samples, manifest, args.output)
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
