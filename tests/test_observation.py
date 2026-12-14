"""The Web workbench and CLI share the same native-axis observation."""

from base64 import b64encode
from contextlib import closing
from copy import deepcopy
from hashlib import sha256
from io import BytesIO
import json
import os
import sqlite3
from unittest.mock import patch
from zipfile import ZipFile

import pytest

from nuclemu import web_exchange
from nuclemu.core import Axis, Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.exchange import capture_session, package_bytes
from nuclemu.results import net_count_rate
from nuclemu.web_service import WorkbenchService
from nuclemu.web_session import Application


@pytest.fixture
def bench(tmp_path):
    def measure(settings, start, end, random):
        counts = [0] * 1001
        counts[200 * settings['gain']] = round(end - start)
        return {'signal': counts}

    definition = Experiment('velocity', 'Velocity', '',
        (Parameter('gain', 'Gain', '', 1, 1, 2, integer=True),),
        (Device('spectrum', 'spectrum', 'Spectrum', 1001, ('gain',), input='signal',
                axis=Axis('velocity', 'mm/s')),),
        measure, outputs=(SignalOutput('signal', 'Signal', 1001, response='test velocity response'),))
    now = [0]
    app = Application({definition.id: definition}, tmp_path, lambda: now[0])
    app.open({'experiment': definition.id})

    def act(action, **kwargs):
        return app.request('/api/action', dict(session=app.lab.id, action=action, **kwargs))

    act('output', output='signal', enabled=True)
    return app, now, act


def measurement_package(app):
    session = Session(app.lab.work.session.experiment)
    session.set_output('signal', True)
    session.start(1, device='spectrum')
    session.advance(1)
    session.snapshot('spectrum')
    document = capture_session(session)
    return package_bytes(document), document['items'][0]['id']


def v1_package(package):
    with ZipFile(BytesIO(package)) as archive:
        manifest = json.loads(archive.read('manifest.json'))
        database = archive.read('experiment.sqlite3')
    with closing(sqlite3.connect(':memory:')) as db:
        db.deserialize(database)
        db.execute('PRAGMA user_version=1')
        header = json.loads(db.execute('SELECT data FROM manifest').fetchone()[0])
        header['format'] = 'nuclemu.experiment/1'
        for device in header['definition']['devices']:
            del device['axis']
        db.execute('UPDATE manifest SET data=?', (json.dumps(header),))
        for identity, data in db.execute('SELECT id, data FROM items').fetchall():
            item = json.loads(data)
            product = item['document']
            product['format'] = 'nuclemu.measurement/1'
            for device in product['devices'].values():
                for field in ('axis', 'unit', 'time_unit'):
                    del device[field]
            db.execute('UPDATE items SET data=? WHERE id=?', (json.dumps(item), identity))
        database = db.serialize()
    manifest.update(format='nuclemu.package/1', version=1, schema=header['format'],
                    sha256=sha256(database).hexdigest())
    output = BytesIO()
    with ZipFile(output, 'w') as archive:
        archive.writestr('manifest.json', json.dumps(manifest))
        archive.writestr('experiment.sqlite3', database)
    return output.getvalue()


@pytest.mark.parametrize('route,pending_key', [
    ('inspect_import', '_pending_import'),
    ('inspect_measurement', '_pending_measurement'),
])
def test_old_package_inspection_keeps_current_clock_and_last_valid_choice(bench, route, pending_key):
    app, now, act = bench
    lab = app.lab
    current, _ = measurement_package(app)
    fields = {'session': lab.id, 'device': 'spectrum'}
    act('start')
    app.request(f'/api/{route}', dict(fields, file=b64encode(current).decode()))
    pending = getattr(lab, pending_key)
    old = v1_package(current)
    now[0] = 2
    with pytest.raises(ValueError, match='Unsupported experiment package manifest'):
        app.request(f'/api/{route}', dict(fields, file=b64encode(old).decode()))
    assert lab.time_s() == lab.last_tick == 0
    assert lab.work.session.instrument('spectrum').readable_exposure_s == 0
    assert getattr(lab, pending_key) is pending
    assert app.state()['instrument']['readable_exposure_s'] == 2


def test_valid_upload_inspections_parse_once_and_only_measurement_settles_clock(bench):
    app, now, act = bench
    lab = app.lab
    current, identity = measurement_package(app)
    fields = {'session': lab.id, 'device': 'spectrum', 'file': b64encode(current).decode()}
    act('start')
    now[0] = 2
    with patch.object(web_exchange, 'load_package', wraps=web_exchange.load_package) as parse:
        import_choice = app.request('/api/inspect_import', fields)
        parse.assert_called_once_with(current)
        assert import_choice['items'][0]['id'] == identity
        assert lab.time_s() == lab.last_tick == 0

        parse.reset_mock()
        choice = app.request('/api/inspect_measurement', fields)
        parse.assert_called_once_with(current)
        assert choice['items'][0]['id'] == identity
        assert choice['items'][0]['overwrite_required'] is choice['overwrite_required'] is True
        assert lab.time_s() == lab.last_tick == 2
        stopped = app.state()['instrument']
        act('stop', acquisition=stopped['acquisition'], cycle=stopped['cycle'])
        loaded = act('load_measurement', token=choice['token'], item_id=identity, overwrite=True)
        parse.assert_called_once_with(current)
    assert loaded['instrument']['readable_exposure_s'] == 1
    assert sum(loaded['instrument']['counts']) == 1


def test_measurement_inspection_without_matching_records_keeps_clock(bench):
    app, now, act = bench
    lab = app.lab
    empty = package_bytes(capture_session(Session(lab.work.session.experiment)))
    act('start')
    now[0] = 2
    with pytest.raises(ValueError, match='没有适用于'):
        app.request('/api/inspect_measurement', {
            'session': lab.id, 'device': 'spectrum', 'file': b64encode(empty).decode(),
        })
    assert lab.time_s() == lab.last_tick == 0


def test_selecting_saved_counter_item_uses_the_same_background_as_the_segment(tmp_path):
    def measure(settings, start, end, random):
        return {'signal': (round(end - start) * (1 + 3 * settings['source']),)}

    course = Experiment('background', 'Background', '',
        (Parameter('source', 'Source', '', 0, 0, 1, integer=True),),
        (Device('counter', 'counter', 'Counter', background_conditions=(('source', 0),),
                input='signal'),), measure, outputs=(SignalOutput('signal', 'Signal'),))
    now = [0]
    app = Application({course.id: course}, tmp_path, lambda: now[0])
    opened = app.open({'experiment': course.id})

    def act(action, **fields):
        return app.request('/api/action', dict(session=opened['id'], action=action, **fields))

    act('output', output='signal', enabled=True)
    act('start', duration=2)
    now[0] = 2
    act('snapshot')
    clear = act('begin_clear')['clear_confirmation']
    act('finish_clear', token=clear['token'], choice='discard', device='counter')
    act('configure', values={'source': 1})
    act('start', duration=2)
    now[0] = 4
    saved = act('snapshot')['saved_measurements']
    act('analysis', background=0)
    segment = act('select', index=1)['readout']
    sample = act('select', item_id=saved[1]['id'])['readout']
    assert sample == segment
    assert (sample['net_rate'], sample['uncertainty']) == net_count_rate(8, 2, 2, 2)
    control = act('select', item_id=saved[0]['id'])['readout']
    assert control['background_reference'] is True
    assert 'net_rate' not in control


def test_current_round_has_its_own_conditions_and_rejects_old_context(bench):
    app, now, act = bench
    act('start')
    now[0] = 2
    first = app.state()
    clearing = act('begin_clear')['clear_confirmation']
    act('finish_clear', token=clearing['token'], choice='discard', device='spectrum')
    second = act('start')
    assert second['readout'] is None
    assert second['calibration_context']['selected'] is None
    assert second['calibration_context']['settings'] == first['calibration_context']['settings']
    with pytest.raises(ValueError, match='已改变'):
        act('calibrate', points=[0, -5, 1000, 5], calibration_context=first['calibration_context'])
    act('configure', values={'gain': 2})
    current = app.lab.work.observation()
    assert current.exposure_s == 0
    assert current.conditions == app.state()['calibration_context']['settings'] == {'gain': 2}
    assert current.counts == (0,) * 1001


def test_mixed_live_and_saved_observations_keep_channels_and_centroid(bench):
    app, now, act = bench
    started = act('start')
    calibrated = act('calibrate', points=[0, -5, 1000, 5], calibration_context=started['calibration_context'])
    doc = calibrated['calibration']
    assert doc['format'] == 'nuclemu.calibration/3'
    assert doc['conditions'] == {'gain': 1}
    now[0] = 2
    first = app.state()
    assert act('calculate_roi', roi=[0, 1000], roi_context=first['roi_context'])['roi_result']['readout'] == {
        'counts': 2, 'exposure_s': 2, 'rate': 1, 'roi_counts': 2, 'centroid': 200,
        'quantity': 'velocity', 'unit': 'mm/s', 'coordinate': -3,
    }
    act('configure', values={'gain': 2})
    now[0] = 4
    live = app.state()
    obs = app.lab.work.observation()
    assert tuple(dict(setting) for setting in obs.settings) == ({'gain': 1}, {'gain': 2})
    assert live['calibration_context']['settings'] is obs.conditions is None
    live_roi = act('calculate_roi', roi=[0, 1000], roi_context=live['roi_context'])['roi_result']
    assert live_roi['counts'] == obs.counts
    assert live_roi['readout']['centroid'] == 300
    assert live_roi['readout']['coordinate'] is None
    saved = act('snapshot')
    identity = saved['saved_measurements'][0]['id']
    selected = act('select', item_id=identity)
    snapshot = app.lab.saved_measurement(identity).snapshot
    assert selected['selected_observation']['counts'] == app.lab.work.observation(snapshot).counts
    assert selected['calibration_context']['settings'] is None
    assert selected['calibration_context']['record_id'] == identity
    saved_roi = act('calculate_roi', roi=[0, 1000], roi_context=selected['roi_context'])['roi_result']
    assert saved_roi['readout'] == live_roi['readout']


def test_old_calibration_and_failed_snapshot_leave_current_state_intact(bench):
    app, now, act = bench
    started = act('start')
    context = started['calibration_context']
    accepted = act('calibrate', points=[0, -5, 1000, 5], calibration_context=context)['calibration']
    legacy = dict(format='nuclemu.calibration/2', unit='MeV', experiment='velocity', device='spectrum',
                  channels=1001, channel1=0, channel2=1000, energy1=0, energy2=10, conditions={'gain': 1})
    with pytest.raises(ValueError):
        act('load_calibration', calibration=legacy, calibration_context=context)
    assert app.state()['calibration'] == accepted

    now[0] = 2
    before = deepcopy(app.lab.exchange.document)
    with patch('nuclemu.web_instrument_records.validate_document', side_effect=ValueError('bad observation')):
        with pytest.raises(ValueError, match='bad observation'):
            act('snapshot')
    assert app.lab.work.session.snapshots == ()
    assert app.lab.exchange.document == before
    assert app.state()['readout']['counts'] == 2


def test_local_archive_routes_neither_read_nor_write_old_database(bench):
    app, now, act = bench
    database = app.store.database_path
    with closing(sqlite3.connect(database)) as db, db:
        db.execute('CREATE TABLE archives (id TEXT PRIMARY KEY, kind TEXT NOT NULL)')
        db.execute('INSERT INTO archives VALUES (?, ?)', ('old', 'archive'))
    original = database.read_bytes()
    for request in ({'archive': 'old'}, {'draft': True}):
        with pytest.raises(ValueError, match='当前格式'):
            app.open(request)
    act('start')
    now[0] = 2
    frozen = act('freeze')
    act('discard', confirmation_id=frozen['confirmation_id'])
    assert app.lab is None
    assert set(app.catalog()) == {'experiments'}
    assert database.read_bytes() == original


def test_desktop_save_keeps_confirmation_and_database_on_failed_replace(tmp_path):
    now = [0]
    service = WorkbenchService(directory=tmp_path, clock=lambda: now[0])
    service.start()
    try:
        service.wait_ready(5)
        # The same application lock guards desktop exit and HTTP requests.
        server = service._server
        app = server.app
        with server.app_lock:
            state = app.open({'experiment': 'alpha', 'seed': 187})
            session = state['id']
            for action, fields in (
                ('configure', {'values': {'source_present': 1}}),
                ('output', {'output': 'alpha_detector', 'enabled': True}),
                ('start', {}),
            ):
                app.request('/api/action', dict(session=session, action=action, **fields))
            now[0] = 3
            saved = app.request('/api/action', {'session': session, 'action': 'snapshot'})
        database = app.store.database_path
        assert not database.exists()
        with closing(sqlite3.connect(database)) as db, db:
            db.execute('CREATE TABLE archives (id TEXT PRIMARY KEY)')
        original = database.read_bytes()
        alias = tmp_path / 'database-alias.nuclemu'
        os.link(database, alias)
        target = tmp_path / 'experiment.nuclemu'
        target.write_bytes(b'previous file')
        context = service.begin_close()
        with pytest.raises(ValueError, match='工作库'):
            service.save_close(context, alias)
        with patch('os.replace', side_effect=OSError('disk replace failed')):
            with pytest.raises(OSError, match='disk replace failed'):
                service.save_close(context, target)
        assert target.read_bytes() == b'previous file'
        assert app.lab.confirmation_id == context.confirmation_id
        assert app.lab.frozen
        assert list(tmp_path.glob('.nuclemu-*.tmp')) == []

        assert service.save_close(context, target).path == str(target)
        assert service.join(5)
        reopened = app.request('/api/open_package', {'file': b64encode(target.read_bytes()).decode()})
        assert reopened['selected_observation']['counts'] == tuple(saved['instrument']['counts'])
        assert reopened['selected_observation']['exposure_s'] == 3
        assert database.read_bytes() == original
    finally:
        service.stop(force=True)
        service.join(5)
