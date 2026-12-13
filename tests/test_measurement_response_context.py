"""Saved response contracts stay attached to readings across containers."""

from copy import deepcopy
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from nuclemu.core import Device, Experiment, Session, SignalOutput
from nuclemu.exchange import (capture_session, decode_measurement, export_item, import_item,
    load_item, load_package, package_bytes, reopen_session, validate_document)


FORMER = Experiment('response', 'Response', '', (), (Device('a', 'counter', 'A', input='out'),),
    lambda settings, start, end, rng: {'out': (round(10 * (end - start)),)},
    outputs=(SignalOutput('out', 'Output', response='former fixed response'),))
CURRENT = replace(FORMER, outputs=(replace(FORMER.outputs[0], response='current fixed response'),))


def saved(course):
    s = Session(course)
    s.set_output('out', True)
    s.start(device='a')
    s.advance(1)
    s.snapshot('a')
    return capture_session(s)


class MeasurementResponseContextTests(unittest.TestCase):
    def test_changed_response_is_record_only_and_survives_import_and_reexport(self):
        original = saved(FORMER)
        item = original['items'][0]
        context = dict(input='out', response='former fixed response')
        self.assertEqual(item['response_context'], context)
        with TemporaryDirectory() as folder:
            for fmt in ('json', 'csv', 'nuclemu'):
                with self.subTest(format=fmt):
                    path = Path(folder) / ('former.' + fmt)
                    path.write_bytes(package_bytes(original) if fmt == 'nuclemu'
                                     else export_item(original, item['id'], fmt))
                    source = load_package(path) if fmt == 'nuclemu' else load_item(path)
                    with self.assertRaises(ValueError):
                        decode_measurement(path, CURRENT, 'a')
                    self.assertEqual(decode_measurement(path, CURRENT, 'a', purpose='record').source, item['source'])
                    if fmt == 'nuclemu':
                        with self.assertRaises(ValueError):
                            reopen_session(source, CURRENT)
                    target = capture_session(Session(CURRENT))
                    identity = import_item(target, source, item['id'])
                    self.assertEqual(load_package(package_bytes(target))['items'][0]['response_context'], context)
                    for out_fmt in ('json', 'csv'):
                        reexport = Path(folder) / ('reexported.' + out_fmt)
                        reexport.write_bytes(export_item(target, identity, out_fmt))
                        restored = load_item(reexport)['items'][0]
                        self.assertEqual(restored['source'], item['source'])
                        self.assertEqual(restored['response_context'], context)
                        self.assertEqual(restored['document'], item['document'])
                        with self.assertRaises(ValueError):
                            decode_measurement(reexport, CURRENT, 'a')
                        reference = decode_measurement(reexport, CURRENT, 'a', purpose='record')
                        self.assertEqual((reference.snapshot.counts, reference.snapshot.exposure_s), ((10,), 1))

    def test_missing_or_conflicting_response_is_never_inferred_for_continuation(self):
        source = saved(FORMER)
        target = capture_session(Session(CURRENT))
        identity = import_item(target, source, source['items'][0]['id'])
        del target['items'][0]['response_context']
        with self.assertRaises(ValueError):
            decode_measurement(target, CURRENT, 'a', identity)

        forged = deepcopy(source)
        forged['items'][0]['response_context']['response'] = 'current fixed response'
        with self.assertRaises(ValueError):
            decode_measurement(forged, CURRENT, 'a')

    def test_malformed_context_is_rejected_at_file_boundary(self):
        for context in (None, {}, {'input': 'out', 'response': 1}, {'input': '', 'response': 'known'}):
            with self.subTest(context=context):
                doc = saved(CURRENT)
                doc['items'][0]['response_context'] = context
                with self.assertRaisesRegex(ValueError, 'response'):
                    validate_document(doc)


if __name__ == '__main__':
    unittest.main()
