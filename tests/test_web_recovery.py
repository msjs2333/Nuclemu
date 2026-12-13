"""Clock recovery and explicit instrument targets across workbench pages."""

from base64 import b64encode

import pytest

from nuclemu.core import Axis, Component, Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.exchange import capture_session, link_measurements, load_package, package_bytes
from nuclemu.web_session import Application
from tests.test_web_instrument_records import course


@pytest.fixture
def boxes(tmp_path):
    now = [0]
    app = Application({'boxes': course()}, tmp_path, lambda: now[0])
    opened = app.open({'experiment': 'boxes'})

    def request(route, **fields):
        return app.request('/api/' + route, dict(session=opened['id'], **fields))

    def act(action, **fields):
        return request('action', action=action, **fields)

    act('output', output='detector', enabled=True)
    return app, now, request, act


def test_failed_clock_can_resume_same_round_with_longer_window(boxes):
    app, now, _, act = boxes
    now[0] = 2
    act('start', device='a', window_s=2.23e-16)
    now[0] = 3
    state = app.state()
    assert state['clock_error'] and state['paused']
    assert [w['complete'] for w in state['counter_windows']['a']] == [True]
    act('window_config', component='pair', device='a', window_s=1, expected=2.23e-16)
    assert act('pause', paused=False)['clock_error'] is None
    now[0] += 1
    resumed = app.state()
    assert resumed['instruments']['a']['acquisition'] == 1
    assert [w['complete'] for w in resumed['counter_windows']['a']] == [True, True]


def test_web_sync_bounds_tiny_windows_at_the_last_sample(boxes):
    app, now, _, act = boxes
    act('start', device='a', window_s=1e-25)
    now[0] = 1
    stopped = app.state()
    assert '过多采样区间' in stopped['clock_error']
    assert stopped['paused']
    assert stopped['time_s'] == stopped['instruments']['a']['readable_exposure_s'] == 1e-21
    assert len(stopped['counter_windows']['a']) == 10_000
    now[0] = 2
    assert app.state()['time_s'] == stopped['time_s']
    act('window_config', component='pair', device='a', window_s=1, expected=1e-25)
    act('pause', paused=False)
    now[0] += 1
    state = app.state()
    assert state['clock_error'] is None
    assert state['instruments']['a']['readable_exposure_s'] == 1


def test_two_tiny_windows_reach_count_limit_before_web_budget(tmp_path):
    definition = Experiment('pulse', 'Pulse', '', (),
        (Device('counter', 'counter', 'Counter', input='detector'),),
        lambda settings, start, end, rng: {'detector': (1,)},
        outputs=(SignalOutput('detector', 'Detector'),))
    now = [0]
    app = Application({'pulse': definition}, tmp_path, lambda: now[0])
    opened = app.open({'experiment': 'pulse'})
    app.request('/api/action', dict(session=opened['id'], action='output', output='detector', enabled=True))
    app.request('/api/action', dict(session=opened['id'], action='start', count_limit=2, window_s=1e-25))
    now[0] = 1
    state = app.state()
    assert state['clock_error'] is None
    assert state['instrument']['stop_reason'] == 'count_limit'
    assert state['instrument']['counts'] == (2,)
    assert len(state['counter_windows']['counter']) == 2


def test_clock_error_keeps_stop_exit_download_and_reopen_available(boxes):
    app, now, request, act = boxes
    act('start', device='b')
    now[0] = 2
    act('snapshot', device='b')
    act('start', device='a', window_s=2.23e-16)
    now[0] = 3
    state = app.state()
    assert state['clock_error'] and state['paused']
    assert len(state['counter_windows']['a']) == 1
    tick = state['time_s']
    now[0] = 10
    assert app.state()['time_s'] == tick

    state = act('stop', device='a', acquisition=1, cycle=1)
    assert not state['gates']['a'] and state['gates']['b']
    first = act('freeze')['confirmation_id']
    download = request('download', scope='experiment', confirmation_id=first)[2]
    assert len(load_package(download)['items']) == 1
    act('continue', confirmation_id=first)
    assert act('pause', paused=False)['clock_error'] is None
    now[0] = 11
    assert app.state()['instruments']['b']['readable_exposure_s'] == 3

    second = act('freeze')['confirmation_id']
    with pytest.raises(ValueError, match='退出确认已过期'):
        request('download', scope='experiment', confirmation_id=first)
    assert app.state()['confirmation_id'] == second
    act('discard', confirmation_id=second)
    reopened = app.request('/api/open_package', {'file': b64encode(download).decode()})
    assert reopened['clock_error'] is None
    assert reopened['snapshots'][0]['exposure_s'] == 2


def test_group_actions_follow_binding_after_another_page_selects_device(boxes):
    app, now, _, act = boxes
    act('device', device='c')
    act('start_group', component='pair')
    act('window_config', component='pair', device='b', window_s=2, expected=1)
    previous_tick = app.lab.last_tick
    now[0] = 1
    with pytest.raises(ValueError, match='统计窗设置已改变'):
        act('window_config', component='pair', device='b', window_s=3, expected=1)
    assert app.lab.last_tick == previous_tick

    saved = act('begin_snapshot_group', component='pair', device='a', acquisitions={'a': 1, 'b': 1})
    pending = saved['pending_snapshot']
    assert saved['device'] == 'c'
    assert saved['gates'] == {'a': True, 'b': True, 'c': False}
    exit_token = act('freeze')['confirmation_id']
    act('continue', confirmation_id=exit_token)
    protected = act('commit_snapshot_group', token=pending['token'], title='First window')
    assert [(s['device'], s['exposure_s']) for s in protected['snapshots']] == [('a', 1), ('b', 1)]
    left = act('begin_clear_group', component='pair', device='a')['clear_confirmation']
    cleared = act('finish_clear_group', component='pair', device='c', token=left['token'], choice='discard')
    assert cleared['device'] == 'c'
    assert not any(cleared['gates'].values())


def test_mixed_chassis_exposes_independent_action_ids(tmp_path):
    definition = Experiment('mixed', 'Mixed', '', (
        Parameter('gain', 'Gain', '', 1, 1, 3, integer=True),
        Parameter('bias', 'Bias', '', 1, 1, 3, integer=True),
    ),
        (Device('counter', 'counter', 'Counter', input='pulses'),
         Device('mca', 'spectrum', 'Spectrum', channels=4, input='spectrum', axis=Axis('energy', 'keV'))),
        lambda settings, start, end, rng: {'pulses': (1,), 'spectrum': (1, 0, 0, 0)},
        outputs=(SignalOutput('pulses', 'Pulses'), SignalOutput('spectrum', 'Spectrum', channels=4)),
        components=(Component('mixed-box', 'instrument', 'Mixed', devices=('counter', 'mca')),))
    now = [0]
    app = Application({'mixed': definition}, tmp_path, lambda: now[0])
    opened = app.open({'experiment': 'mixed'})

    def act(action, **fields):
        return app.request('/api/action', dict(session=opened['id'], action=action, **fields))

    instrument_ids = {item['devices'][0]: item['id'] for item in opened['definition']['bindings']['instruments']}
    assert len(instrument_ids) == 2
    for device in ('counter', 'mca'):
        assert instrument_ids[device] in opened['instrument_groups']
    act('device', device='mca')
    act('start_group', component=instrument_ids['counter'])
    act('configure', values={'gain': 2}, expected={'gain': 1})
    act('configure', values={'bias': 2}, expected={'bias': 1})
    now[0] = 1
    with pytest.raises(ValueError, match='实验设置已改变'):
        act('configure', values={'gain': 3}, expected={'gain': 1})
    assert app.lab.time_s() == 0
    captured = act('begin_snapshot_group', component=instrument_ids['counter'],
                   device='counter', acquisitions={'counter': 1})
    assert captured['pending_snapshot']['devices'] == ['counter']
    assert captured['device'] == 'mca'
    assert captured['gates'] == {'counter': True, 'mca': False}
    assert captured['settings'] == {'gain': 2, 'bias': 2}

    legacy = Session(definition)
    legacy.start_group(('counter', 'mca'))
    legacy.advance(1)
    legacy.snapshot_group(('counter', 'mca'))
    archive = capture_session(legacy)
    link_measurements(archive, [item['id'] for item in archive['items']], members=('counter', 'mca'))
    preview = app.request('/api/inspect_measurement', dict(session=opened['id'], component=instrument_ids['mca'],
        file=b64encode(package_bytes(archive)).decode()))
    assert [item['device'] for item in preview['items']] == ['mca']
    loaded = act('load_measurement', token=preview['token'], item_id=preview['items'][0]['id'])
    assert loaded['instruments']['mca']['readable_exposure_s'] == 1
    assert loaded['gates'] == captured['gates']
