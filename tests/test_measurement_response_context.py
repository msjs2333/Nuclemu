"""Saved response contracts stay attached to readings across containers."""

from copy import deepcopy
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from nuclemu.core import Device, Experiment, Session, SignalOutput
from nuclemu.exchange import (capture_session, decode_measurement, export_item, import_item,
    load_item, load_package, package_bytes, reopen_session, validate_document)
from nuclemu.responses import response_id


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
        context = dict(input='out', response=response_id(FORMER.outputs[0].response))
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
                    record = decode_measurement(path, CURRENT, 'a', purpose='record')
                    self.assertEqual(record.source, item['source'])
                    self.assertEqual(record.snapshot.response, context['response'])
                    with self.assertRaises(ValueError):
                        Session(CURRENT).load_measurement('a', record.snapshot)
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
        forged['items'][0]['response_context']['response'] = response_id(CURRENT.outputs[0].response)
        with self.assertRaises(ValueError):
            decode_measurement(forged, CURRENT, 'a')

    def test_malformed_context_is_rejected_at_file_boundary(self):
        for context in (None, {}, {'input': 'out', 'response': 1},
                        {'input': '', 'response': response_id('known')},
                        {'input': 'out', 'response': CURRENT.outputs[0].response}):
            with self.subTest(context=context):
                doc = saved(CURRENT)
                doc['items'][0]['response_context'] = context
                with self.assertRaisesRegex(ValueError, 'response'):
                    validate_document(doc)

    def test_plaintext_response_in_a_current_format_is_rejected(self):
        doc = saved(FORMER)
        item = doc['items'][0]
        plaintext = FORMER.outputs[0].response
        identifier = response_id(plaintext).encode('utf-8')
        for fmt in ('json', 'csv'):
            payload = export_item(doc, item['id'], fmt)
            self.assertEqual(payload.count(identifier), 2)
            before, between, after = payload.split(identifier)
            raw = plaintext.encode('utf-8')
            for invalid in (before + raw + between + identifier + after,
                            before + identifier + between + raw + after):
                with self.subTest(format=fmt), self.assertRaisesRegex(ValueError, 'signal output|response'):
                    load_item(invalid)
        doc['definition']['outputs'][0]['response'] = plaintext
        with self.assertRaisesRegex(ValueError, 'signal output|response'):
            package_bytes(doc)


if __name__ == '__main__':
    unittest.main()
