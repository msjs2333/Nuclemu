"""A rejected file or calibration leaves unprocessed wall time pending."""

from base64 import b64encode
from copy import deepcopy
from dataclasses import replace
import json

import pytest

from nuclemu.core import Axis, Component, Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.exchange import (cache_calibration, capture_session, export_item, import_item,
                              link_measurements, package_bytes)
from nuclemu.results import Calibration
from nuclemu.web_session import Application


@pytest.fixture
def bench(tmp_path, request):
    kind = getattr(request, 'param', 'spectrum')
    axis = Axis('energy', 'keV') if kind == 'spectrum' else None
    channels = 4 if axis else 1
    course = Experiment(
        'preflight', 'Preflight', '', (Parameter('gain', 'Gain', '', 1, 1, 3, integer=True),),
        tuple(Device(d, kind, d, channels, input='signal', axis=axis,
                     calibration_parameters=('gain',)) for d in ('a', 'b')),
        lambda settings, start, end, rng: {'signal': (1 + rng.randrange(10),) + (0,) * (channels - 1)},
        outputs=(SignalOutput('signal', 'Signal', channels=channels, response='signal v1'),),
        components=(Component('pair', 'instrument', 'Pair', parameters=('gain',), device='a', devices=('a', 'b')),),
    )
    now = [0]
    app = Application({course.id: course}, tmp_path, lambda: now[0])
    opened = app.open({'experiment': course.id})

    def request(route, **data):
        return app.request('/api/' + route, dict(session=opened['id'], **data))

    def act(action, **data):
        return request('action', action=action, **data)

    act('output', output='signal', enabled=True)
    return app, now, request, act


def lab_state(lab):
    w = lab.work
    session = w.session
    return (lab.last_tick, session.time_s, session.records, session.snapshots, session.rounds,
            session._rng.getstate(), lab.settings(), dict(session.output_enabled),
            tuple(session.instrument(d.id) for d in session.experiment.devices),
            tuple(session.instrument_windows(d.id) for d in session.experiment.devices),
            deepcopy(lab.exchange.document), lab.product_generation, lab.edits, w.lab.view,
            w.lab.selected, deepcopy(lab.analysis), deepcopy(lab.saved_analysis),
            deepcopy(lab.saved_selection), dict(lab._decoded_items), dict(w.lab.calibrations),
            dict(lab._live_calibrations), dict(lab._loaded_calibration_items),
            getattr(lab, '_pending_import', None), getattr(lab, '_pending_measurement', None))


def upload(data):
    return b64encode(data).decode('ascii')


def saved_measurements(course, devices=('a',), *, group=False):
    session = Session(course)
    session.start_group(devices)
    session.advance(1)
    session.snapshot_group(devices)
    doc = capture_session(session)
    if group:
        link_measurements(doc, [item['id'] for item in doc['items']], members=devices)
    return doc


def calibration_for(course, device='a'):
    spec = next(d for d in course.devices if d.id == device)
    return Calibration(course.id, device, spec.channels, 0, 0, 3, 9,
                       quantity=spec.axis.quantity, unit=spec.axis.unit, conditions=(('gain', 1),))


def verify_refresh(app):
    state = app.state()
    assert app.lab.last_tick == state['time_s'] == 3
    assert state['instrument']['stop_reason'] == 'time_limit'
    assert not state['instrument']['running']
    assert state['instrument']['readable_exposure_s'] == 2
    assert sum(state['instrument']['counts']) > 0
    assert app.lab.work.session.records


@pytest.mark.parametrize('case', ['stale', 'context_type', 'points', 'legacy', 'axis', 'conditions', 'saved_item',
                                  'cache_title', 'cache_missing'])
def test_calibration_rejections_leave_due_gate_pending(bench, case):
    app, now, _, act = bench
    lab = app.lab
    course = lab.work.session.experiment
    previous = app.state()['calibration_context']
    started = act('start', device='a', duration=2)
    context = started['calibration_context']
    calibration = calibration_for(course)
    if case in ('cache_title', 'axis', 'conditions', 'legacy', 'saved_item'):
        act('load_calibration', device='a', calibration_context=context, calibration=calibration.document())
    if case in ('stale', 'context_type', 'points'):
        action = 'calibrate'
        data = dict(points=[0, 0, 3, 9])
        if case == 'stale':
            context = previous
        elif case == 'context_type':
            context = dict(context, acquisition=True)
        else:
            data['points'] = [0, None, 3, 9]
    elif case.startswith('cache'):
        action, data = 'cache_calibration', dict(title='  ' if case == 'cache_title' else 'Calibration')
    else:
        action = 'load_calibration'
        doc = calibration.document()
        if case == 'legacy':
            doc['format'] = 'nuclemu.calibration/2'
        elif case == 'axis':
            doc['unit'] = 'MeV'
        elif case == 'conditions':
            doc['conditions']['gain'] = 2
        else:
            wrong_axis = replace(course, devices=(replace(course.devices[0], axis=Axis('energy', 'MeV')),
                                                  course.devices[1]))
            archive = capture_session(Session(wrong_axis))
            identity = cache_calibration(archive, calibration_for(wrong_axis))
            doc = json.loads(export_item(archive, identity))
        data = dict(calibration=doc)
    now[0] = 3
    before = lab_state(lab)
    with pytest.raises(ValueError):
        act(action, device='a', calibration_context=context, **data)
    assert lab_state(lab) == before
    verify_refresh(app)


@pytest.mark.parametrize('action', ['calibrate', 'load_calibration', 'cache_calibration'])
def test_pending_mixed_conditions_make_existing_context_stale_at_sample_boundary(bench, action):
    app, now, _, act = bench
    lab = app.lab
    act('start', device='a', duration=2)
    now[0] = 1
    state = act('configure', values={'gain': 2})
    context = state['calibration_context']
    assert context['settings'] == {'gain': 1}
    calibration = calibration_for(lab.work.session.experiment).document()
    act('load_calibration', device='a', calibration_context=context, calibration=calibration)
    before = lab_state(lab)
    now[0] = 3
    with pytest.raises(ValueError, match='工况已改变'):
        act(action, device='a', calibration_context=context,
            points=[0, 0, 3, 9], calibration=calibration)
    assert lab_state(lab) == before
    verify_refresh(app)
    assert app.state()['calibration_context']['settings'] is None


@pytest.mark.parametrize(('bench', 'route', 'target', 'field'), [
    ('spectrum', 'inspect_import', {}, 'axis'),
    ('spectrum', 'inspect_measurement', {'device': 'a'}, 'axis'),
    ('counter', 'inspect_measurement', {'component': 'pair'}, 'axis'),
    ('spectrum', 'inspect_measurement', {'device': 'a'}, 'response'),
    ('counter', 'inspect_measurement', {'component': 'pair'}, 'response'),
], indirect=['bench'])
def test_incompatible_upload_leaves_due_gate_and_existing_choice_pending(bench, route, target, field):
    app, now, request, act = bench
    lab = app.lab
    course = lab.work.session.experiment
    devices = ('a', 'b') if 'component' in target else ('a',)
    original = saved_measurements(course, devices, group=len(devices) > 1)
    request(route, file=upload(package_bytes(original)), **target)
    if field == 'axis':
        selected = len(devices) - 1
        devices_copy = tuple(replace(d, kind='spectrum', axis=Axis('energy', 'MeV')) if index == selected else d
                             for index, d in enumerate(course.devices))
        wrong = replace(course, devices=devices_copy)
    else:
        wrong = replace(course, outputs=(replace(course.outputs[0], response='signal v2'),))
    raw = package_bytes(saved_measurements(wrong, devices, group=len(devices) > 1))
    act('start', device='a', duration=2)
    now[0] = 3
    before = lab_state(lab)
    with pytest.raises(ValueError, match=field):
        request(route, file=upload(raw), **target)
    assert lab_state(lab) == before
    verify_refresh(app)


@pytest.mark.parametrize('bench', ['counter'], indirect=True)
def test_partial_choices_keep_compatible_rows_and_validate_confirmation_before_sync(bench):
    app, now, request, act = bench
    lab = app.lab
    course = lab.work.session.experiment
    act('start', device='a', duration=2)
    matching = saved_measurements(course, ('a', 'b'), group=True)
    primary = matching['items'][0]['id']
    other = replace(course, outputs=(replace(course.outputs[0], response='signal v2'),))
    different = saved_measurements(other, ('a',))
    independent = import_item(matching, different, different['items'][0]['id'])
    raw = upload(package_bytes(matching))
    imports = request('inspect_import', file=raw)
    assert [item['id'] for item in imports['items']] == [primary, independent]
    preview = request('inspect_measurement', file=raw, component='pair')
    assert [item['id'] for item in preview['items']] == [primary]
    assert not preview['overwrite_required']
    now[0] = 3
    before = lab_state(lab)
    for action, token, identity, fields, message in (
        ('import_item', 'stale', independent, {}, '过期'),
        ('import_item', imports['token'], matching['items'][1]['id'], {}, '所列'),
        ('load_measurement', 'stale', primary, {}, '过期'),
        ('load_measurement', preview['token'], independent, {}, '所列'),
        ('load_measurement', preview['token'], primary, {'overwrite': 'yes'}, 'boolean'),
        ('load_measurement', preview['token'], primary, {'overwrite': False}, 'overwrite'),
    ):
        with pytest.raises(ValueError, match=message):
            act(action, token=token, item_id=identity, **fields)
        assert lab_state(lab) == before
    verify_refresh(app)
    loaded = act('load_measurement', token=preview['token'], item_id=primary, overwrite=True)
    assert [loaded['instruments'][d]['readable_exposure_s'] for d in ('a', 'b')] == [1, 1]
    reference = act('import_item', token=imports['token'], item_id=independent)
    identity = reference['imported_items'][-1]['id']
    assert lab.saved_measurement(identity).snapshot.response != lab.work.snapshot(cache=False).response


def test_import_offers_compatible_record_in_package_with_other_axis(bench):
    app, now, request, act = bench
    lab = app.lab
    course = lab.work.session.experiment
    wrong = replace(course, devices=(course.devices[0], replace(course.devices[1], axis=Axis('energy', 'MeV'))))
    source = saved_measurements(wrong, ('a', 'b'))
    by_device = {item['document']['snapshot']['device']: item['id'] for item in source['items']}
    act('start', device='a', duration=2)
    now[0] = 3
    before = lab_state(lab)
    preview = request('inspect_import', file=upload(package_bytes(source)))
    assert [item['id'] for item in preview['items']] == [by_device['a']]
    assert lab_state(lab)[:-2] == before[:-2]
    before = lab_state(lab)
    with pytest.raises(ValueError, match='所列'):
        act('import_item', token=preview['token'], item_id=by_device['b'])
    assert lab_state(lab) == before
    result = act('import_item', token=preview['token'], item_id=by_device['a'])
    assert result['imported_items'][0]['source']['item'] == by_device['a']
    verify_refresh(app)


@pytest.mark.parametrize('bench', ['counter'], indirect=True)
@pytest.mark.parametrize('scope', [{'device': 'a'}, {'component': 'pair'}])
def test_real_round_change_rejects_stale_confirmation_without_closing_new_gate(bench, scope):
    app, now, request, act = bench
    lab = app.lab
    course = lab.work.session.experiment
    source = saved_measurements(course, ('a', 'b'), group=True)
    preview = request('inspect_measurement', file=upload(package_bytes(source)), **scope)
    act('start', device='a', duration=2)
    now[0] = 3
    before = lab_state(lab)
    with pytest.raises(ValueError, match='轮次.*改变'):
        act('load_measurement', token=preview['token'], item_id=preview['items'][0]['id'], overwrite=True)
    assert lab_state(lab) == before
    verify_refresh(app)
