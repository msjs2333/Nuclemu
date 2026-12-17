"""Command-line discovery and reproducible, timed laboratory acquisition."""

from __future__ import annotations

import argparse
from decimal import Decimal
import json
from math import isfinite
from pathlib import Path
import sys

from .bindings import derive_bindings
from .catalog import describe, discover
from .core import Session
from .results import Calibration, MeasurementView, net_count_rate, roi_centroid, save_product


def _assignment(text):
    try:
        key, raw = text.split("=", 1)
        value = float(raw)
        if not key or not isfinite(value):
            raise ValueError
        return key, value
    except ValueError:
        raise ValueError(f"Expected KEY=NUMBER, got {text!r}") from None


def _step(text):
    fields = text.split(",")
    try:
        duration = float(fields[0])
        if not isfinite(duration) or duration <= 0:
            raise ValueError
    except ValueError:
        raise ValueError(f"Expected a positive exposure in seconds, got {fields[0]!r}") from None
    return duration, [_assignment(field) for field in fields[1:]]


def _device(experiment, selector):
    if selector is None:
        return None
    matches = [d for d in experiment.devices if selector == d.id]
    if not matches:
        matches = [d for d in experiment.devices if selector in (d.kind, f"{d.kind}:{d.id}")]
    if len(matches) != 1:
        raise ValueError(f"Device {selector!r} must identify one instrument; use KIND:ID")
    return matches[0]


def parser():
    root = argparse.ArgumentParser(prog="nuclemu", description="A Virtual Nuclear Physics Lab")
    path_help = "additional trusted local experiment directory (repeatable)"
    root.add_argument("--path", action="append", default=[], dest="root_paths",
                      metavar="DIRECTORY", help=path_help)
    commands = root.add_subparsers(dest="command", required=True)
    for name in ("gui", "serve", "list", "validate", "run"):
        command = commands.add_parser(name)
        command.add_argument("--path", action="append", default=[], dest="paths",
                             metavar="DIRECTORY", help=path_help)
        if name == "serve":
            mode = command.add_mutually_exclusive_group(required=True)
            mode.add_argument("--gui", action="store_true", help="open the desktop service launcher")
            mode.add_argument("--no-gui", action="store_false", dest="gui",
                              help="serve in this terminal without opening a browser; Ctrl+C stops without saving")
            command.add_argument("--new-instance", action="store_true",
                                 help="offer a separate desktop workbench even when a matching one exists")
        if name in ("list", "validate"):
            command.add_argument("experiment", nargs="?")
        if name == "run":
            command.add_argument("experiment")
            command.add_argument("--set", action="append", default=[], metavar="KEY=VALUE",
                                 help="initial setting, in the unit shown by list")
            exposure = command.add_mutually_exclusive_group(required=True)
            exposure.add_argument("--duration", metavar="SECONDS", type=float)
            exposure.add_argument("--step", action="append", metavar="SECONDS[,KEY=VALUE,...]",
                                  help="timed gate; use wait:SECONDS for a closed gate in a timeline course (repeatable)")
            command.add_argument("--seed", type=int, default=0)
            command.add_argument("--change", action="append", default=[], metavar="SECONDS,KEY=VALUE,...",
                                 help="change settings within one --duration round, without closing gates")
            command.add_argument("--window", action="append", default=[], metavar="DEVICE=SECONDS",
                                 help="instrument window length (repeatable)")
            command.add_argument("--device", metavar="KIND:ID", help="select one device by id, unique kind, or kind:id")
            command.add_argument("--enable-output", action="append", default=[], metavar="ID",
                                 help="enable a declared detector output before acquisition (repeatable)")
            command.add_argument("--roi", metavar="FIRST:LAST", help="inclusive spectrum channels")
            command.add_argument("--calibration", metavar="FILE", help="load a two-point spectrum calibration")
            command.add_argument("--background", type=int, metavar="STEP",
                                 help="1-based independent measurement step for counter net rates")
            command.add_argument("--output", action="append", default=[], metavar="FILE",
                                 help="export the measured product to .csv or .json (repeatable)")
            command.add_argument("--package", metavar="FILE", help="save completed steps as a portable .nuclemu experiment")
    calibrate = commands.add_parser("calibrate", help="save a two-point calibration in the instrument's native unit")
    calibrate.add_argument("experiment")
    calibrate.add_argument("--path", action="append", default=[], dest="paths",
                           metavar="DIRECTORY", help=path_help)
    calibrate.add_argument("--device", metavar="KIND:ID", help="select one spectrum instrument")
    calibrate.add_argument("--set", action="append", default=[], metavar="KEY=VALUE",
                           help="instrument settings at which the reference spectrum was measured")
    calibrate.add_argument("--points", nargs=4, type=float, required=True,
                           metavar=("CHANNEL1", "VALUE1", "CHANNEL2", "VALUE2"),
                           help="two channel/value pairs in the selected instrument's native unit")
    calibrate.add_argument("--output", required=True, metavar="FILE", help="save the calibration to a JSON file")
    files = commands.add_parser("files", help="inspect and exchange portable experiment files")
    operations = files.add_subparsers(dest="operation", required=True)
    inspect = operations.add_parser("inspect")
    inspect.add_argument("source")
    export = operations.add_parser("export")
    export.add_argument("source")
    export.add_argument("--item", required=True)
    export.add_argument("--output", required=True)
    merge = operations.add_parser("import")
    merge.add_argument("target")
    merge.add_argument("source")
    merge.add_argument("--item", required=True)
    merge.add_argument("--output", required=True)
    rename = operations.add_parser("rename", help="rename a saved record by stable UUID")
    rename.add_argument("source")
    rename.add_argument("--item", required=True)
    rename.add_argument("--title", required=True)
    rename.add_argument("--output", required=True)
    batch = operations.add_parser("batch-export", help="export selected UUID:FORMAT records")
    batch.add_argument("source")
    batch.add_argument("--item", action="append", required=True, metavar="UUID:FORMAT")
    batch.add_argument("--output", required=True)
    update = commands.add_parser("update", help="check for a release or download a verified package")
    action = update.add_mutually_exclusive_group()
    action.add_argument("--check", action="store_true", help="check only (default)")
    action.add_argument("--download", action="store_true", help="download without installing")
    action.add_argument("--check-tls", action="store_true", help="inspect local TLS trust without connecting")
    update.add_argument("--dir", type=Path, metavar="DIRECTORY", help="parent directory for the download")
    update.add_argument("--prerelease", action="store_true", help="include pre-release versions")
    update.add_argument("--json", action="store_true", help="write one JSON object")
    return root


def _update(args):
    from . import __version__
    report = dict(current=__version__)
    try:
        from . import updater
        if args.check_tls:
            count = updater.tls_context().cert_store_stats()['x509_ca']
            report.update(ca_count=count)
            message = f"TLS CA certificates loaded: {count}"
        else:
            release = updater.check(prerelease=args.prerelease)
            report.update(current=release.current, latest=release.latest, update_available=release.available,
                          target=release.target, release_url=release.page, asset=release.name,
                          guidance=release.guidance)
            status = '发现新版本' if release.available else '已是最新版本'
            message = f"{status}（当前 {release.current}，最新 {release.latest}）\n{release.page}"
            if release.guidance:
                message += f"\n{release.guidance}"
            if args.download:
                saved = updater.download(release, args.dir)
                report.update(path=str(saved.path), sha256=saved.digest)
                message += f"\n已通过 SHA-256 校验：{saved.path}"
    except (ValueError, OSError, ImportError) as error:
        report.update(error=str(error))
        message = f"更新失败：{error}"
    if args.json:
        print(json.dumps(report, ensure_ascii=False))
    else:
        print(message, file=sys.stderr if "error" in report else sys.stdout)
    return int("error" in report)


def _describe(experiment):
    entry = describe(experiment)
    print(f"{experiment.id}: {experiment.title}")
    print(f"  {experiment.description}")
    if entry["question"] != experiment.description:
        print(f"  question: {entry['question']}")
    for index, paragraph in enumerate(entry["guide"], 1):
        print(f"  guide {index}: {paragraph}")
    for p in experiment.parameters:
        print(f"  parameter {p.key}: default={p.default:g}; range=[{p.minimum:g}, {p.maximum:g}]"
              f" {p.unit}; {'integer' if p.integer else 'number'}; {p.label}")
    for d in experiment.devices:
        print(f"  device {d.kind}:{d.id}: {d.channels} channel(s); {d.label}")
        print(f"    input: {d.input}")
        if d.axis is not None:
            print(f"    axis: {d.axis.quantity} ({d.axis.unit})")
        if d.calibration_parameters:
            print(f"    calibration parameters: {', '.join(d.calibration_parameters)}")
    for output in entry["outputs"]:
        print(f"  output {output['id']}: {output['label']}; {output['channels']} channel(s);"
              f" unit={output['unit']}; time_unit={output['time_unit']}")
        print(f"    response: {output['response']}")
    devices = {d.id: d for d in experiment.devices}
    for part in entry["components"]:
        print(f"  component {part['kind']}:{part['id']}: {part['label']}")
        if part["description"]:
            print(f"    {part['description']}")
        if part["parameters"]:
            print(f"    parameters: {', '.join(part['parameters'])}")
        if part["device"] is not None:
            device = devices[part["device"]]
            print(f"    device: {device.kind}:{device.id}")
    for link in entry["connections"]:
        print(f"  connection {link['kind']}: {link['source']} -> {link['target']}; {link['label']}")
    for binding in entry["bindings"]["instruments"]:
        print(f"  instrument {binding['id']}: {binding['label']}; devices: {', '.join(binding['devices'])}")
    for binding in entry["bindings"]["switches"]:
        print(f"  switch {binding['id']}: {binding['label']}; outputs: {', '.join(binding['outputs'])}")


def _run(args, experiment):
    if args.calibration:
        source = Path(args.calibration).resolve()
        for output in [*args.output, *([args.package] if args.package else [])]:
            target = Path(output).resolve()
            if target == source or (target.exists() and target.samefile(source)):
                raise ValueError("Output must not overwrite the input calibration file")
    if args.package:
        if any(_same_path(args.package, path) for path in args.output):
            raise ValueError("Package and measurement outputs must use different files")
    selected = _device(experiment, args.device)
    devices = [selected] if selected else list(experiment.devices)
    roi = None
    if args.roi is not None:
        try:
            first, last = map(int, args.roi.split(":"))
        except ValueError:
            raise ValueError("ROI must be FIRST:LAST, inclusive integer channels") from None
        if len(devices) != 1 or devices[0].kind != "spectrum":
            raise ValueError("ROI requires one selected spectrum device")
        if not 0 <= first <= last < devices[0].channels:
            raise ValueError("ROI channels must lie within the selected spectrum")
        roi = first, last
    calibration = Calibration.load(args.calibration) if args.calibration else None
    if calibration:
        bound = _device(experiment, calibration.device)
        if bound.axis is None or (selected and selected.id != bound.id):
            raise ValueError("Calibration requires its bound spectrum device")
        calibration.check(experiment.id, bound.id, bound.channels, bound.calibration_parameters, bound.axis)
    if args.background is not None and not any(d.kind == "counter" for d in devices):
        raise ValueError("Net rate requires a counter device")
    if args.background is not None and len(devices) > 1:
        raise ValueError("Select one instrument with --device when using --background")
    steps = [(step.startswith("wait:"), *_step(step.removeprefix("wait:")))
             for step in args.step or [str(args.duration)]]
    exposures = sum(not waiting for waiting, _, _ in steps)
    if exposures == 0:
        raise ValueError("At least one step must open an acquisition gate")
    if exposures != len(steps) and experiment.timeline is None:
        raise ValueError("Closed-gate wait steps require a laboratory timeline")
    changes = [_step(change) for change in args.change]
    if changes and (args.step or args.background is not None):
        raise ValueError("--change requires one --duration round without --background")
    if any(not settings or time >= steps[0][1] for time, settings in changes):
        raise ValueError("Each change requires settings and a time strictly inside the duration")
    if len({time for time, _ in changes}) != len(changes):
        raise ValueError("Combine settings at the same change time into one --change")
    changes.sort(key=lambda change: change[0])
    if args.background is not None and not 1 <= args.background <= exposures:
        raise ValueError("Background segment is outside the acquisition plan")
    session = Session(experiment, seed=args.seed)
    session.configure(dict(_assignment(setting) for setting in args.set))
    for output in args.enable_output:
        session.set_output(output, True)
    for setting in args.window:
        selector, seconds = _assignment(setting)
        instrument = _device(experiment, selector)
        if instrument not in devices:
            raise ValueError("Window requires an instrument in the acquisition plan")
        session.configure_acquisition(instrument.id, window_s=seconds)
    view = MeasurementView(session)
    saved_steps = []
    measured = False
    for waiting, duration, settings in steps:
        if waiting:
            session.configure(dict(settings))
            session.advance(Decimal(str(duration)))
            continue
        if measured:
            session.clear(device=selected.id if selected else None)
        measured = True
        session.configure(dict(settings))
        session.start(duration, device=selected.id if selected else None)
        elapsed = Decimal(0)
        for time, values in changes:
            change_at = Decimal(str(time))
            session.advance(change_at - elapsed)
            session.configure(dict(values))
            elapsed = change_at
        session.advance(Decimal(str(duration)) - elapsed)
        if args.package:
            saved_steps.append({instrument.id: session.snapshot(instrument.id).id for instrument in devices})
    product = view.product()
    if selected:
        product = dict(product, segments=[s for s in product["segments"] if selected.id in s["readings"]])
    print(f"{experiment.id}; seed={args.seed}; {len(product['segments'])} segment(s)")
    for output, enabled in session.output_enabled.items():
        print(f"detector output {output}: {'on' if enabled else 'off (zero input)'}")
    for index, segment in enumerate(product["segments"], 1):
        exposure = segment["end_s"] - segment["start_s"]
        settings = ", ".join(f"{key}={value:g}" for key, value in segment["settings"].items())
        print(f"segment {index}: {segment['start_s']:g}..{segment['end_s']:g} s; exposure={exposure:g} s; {settings}")
        for d in devices:
            if d.id not in segment["readings"]:
                continue
            counts = segment["readings"][d.id]
            print(f"  {d.kind}:{d.id}: counts={sum(counts)}; rate={sum(counts) / exposure:.6g} 1/s")
            if roi:
                centroid = roi_centroid(counts, *roi)
                detail = "None" if centroid is None else f"{centroid:.6g}"
                print(f"    ROI {roi[0]}:{roi[1]}: counts={sum(counts[roi[0]:roi[1]+1])}; centroid={detail} channel")
                if calibration and not calibration.applies_to(segment["settings"]):
                    print("    calibration does not apply to this segment; channel axis retained")
                elif centroid is not None and calibration:
                    print(f"    coordinate={calibration.coordinate(centroid):.6g} {calibration.unit}")
            if args.background is not None and d.kind == "counter" and index != args.background:
                background = product["segments"][args.background - 1]
                net, uncertainty = net_count_rate(sum(counts), exposure,
                    sum(background["readings"][d.id]), background["end_s"] - background["start_s"])
                print(f"    net={net:.6g} +/- {uncertainty:.6g} 1/s (background segment {args.background})")
    for path in args.output:
        save_product(path, product, device=selected.id if selected else None, calibration=calibration)
        print(f"saved {path}")
    if args.package:
        from .exchange import bind_calibration, cache_calibration, capture_session, link_measurements, save_package
        document = capture_session(session, device=selected.id if selected else None)
        if selected is None:
            identities = {item['document']['snapshot']['id']: item['id'] for item in document['items']
                          if item['kind'] == 'measurement'}
            groups = [binding['devices'] for binding in derive_bindings(experiment)['instruments']
                      if len(binding['devices']) > 1]
            for step in saved_steps:
                for members in groups:
                    link_measurements(document, [identities[step[device]] for device in members], members=members)
        if args.background is not None:
            counter = next(d for d in devices if d.kind == "counter")
            item_ids = {(item["document"]["snapshot"]["device"], item["document"]["snapshot"]["id"]): item["id"]
                        for item in document["items"] if item["kind"] == "measurement"}
            background_step = args.background - 1
            sample_step = next((i for i in reversed(range(exposures)) if i != background_step), background_step)
            document["analysis"][counter.id] = dict(
                background=item_ids[counter.id, saved_steps[background_step][counter.id]],
                selected=item_ids[counter.id, saved_steps[sample_step][counter.id]], reference=None,
                roi=[0, counter.channels - 1], physical_axis=False, rate_axis=False)
        if calibration:
            identity = cache_calibration(document, calibration)
            for item in document["items"]:
                if (item["kind"] == "measurement" and calibration.device in item["document"]["devices"]
                        and all(calibration.applies_to(s["settings"]) for s in item["document"]["segments"])):
                    bind_calibration(document, item["id"], identity)
        save_package(args.package, document)
        print(f"saved {args.package}")


def _calibrate(args, experiment):
    from .workbench import Workbench

    device = _device(experiment, args.device or "spectrum")
    workbench = Workbench(definitions={experiment.id: experiment})
    workbench.bind_device(device.id)
    workbench.configure(dict(_assignment(setting) for setting in args.set))
    workbench.calibrate(*args.points).save(args.output)
    print(f"saved {args.output}")


def _same_path(left, right):
    left, right = Path(left).resolve(), Path(right).resolve()
    return left == right or (left.exists() and right.exists() and left.samefile(right))


def _files(args):
    from .exchange import (FORMAT, batch_download, import_item, list_items, list_records, load_item,
                           load_package, rename_record, save_item, save_package, _save_bytes)
    raw = Path(args.source).read_bytes()
    document = load_package(raw) if raw.startswith((b"SQLite format 3\0", b"PK\x03\x04")) else load_item(raw)
    if args.operation == "inspect":
        print(json.dumps(dict(format=document["format"], experiment=document["definition"]["id"],
                              items=list_items(document), records=list_records(document), rounds=document.get("rounds", [])),
                         ensure_ascii=False, indent=2))
    elif args.operation == "rename":
        if document["format"] != FORMAT:
            raise ValueError("Rename requires a portable experiment package")
        rename_record(document, args.item, args.title)
        save_package(args.output, document)
        print(f"saved {args.output}")
    elif args.operation == "batch-export":
        if _same_path(args.source, args.output):
            raise ValueError("Export must not overwrite its input package")
        choices = []
        for selector in args.item:
            identity, separator, format = selector.rpartition(":")
            if not separator or not identity or format not in ("csv", "json"):
                raise ValueError("Batch selection must be UUID:csv or UUID:json")
            choices.append(dict(id=identity, format=format))
        _, _, data = batch_download(document, choices)
        _save_bytes(args.output, data)
        print(f"saved {args.output}")
    elif args.operation == "export":
        if _same_path(args.source, args.output):
            raise ValueError("Item export must not overwrite its input package")
        save_item(args.output, document, args.item)
        print(f"saved {args.output}")
    else:
        if _same_path(args.source, args.output) and not _same_path(args.target, args.source):
            raise ValueError("Import must not overwrite its source file")
        target = load_package(args.target)
        identity = import_item(target, document, args.item)
        save_package(args.output, target)
        print(f"imported {identity}; saved {args.output}")


def main(argv=None, *, definitions=None, desktop_entry=False):
    """Run the CLI. Python hosts may supply explicit definitions for experiment commands."""
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    command_parser = parser()
    args = command_parser.parse_args(argv)
    if args.command == 'serve' and args.new_instance and not args.gui:
        command_parser.error('--new-instance requires --gui')
    paths = args.root_paths + getattr(args, "paths", [])
    if args.command == 'update':
        if args.dir is not None and not args.download:
            command_parser.error('--dir requires --download')
        if args.check_tls and args.prerelease:
            command_parser.error('--prerelease cannot be used with --check-tls')
        return _update(args)
    try:
        if args.command == "files":
            _files(args)
            return 0
        if args.command == "gui":
            from .web import launch
            launch(paths=paths)
            return 0
        if args.command == "serve":
            try:
                if args.gui:
                    from .desktop import launch
                    launch(paths=paths, new_instance=args.new_instance, startup_updates=desktop_entry)
                else:
                    from .web import launch
                    launch(paths=paths, open_browser=False)
            except KeyboardInterrupt:
                pass
            return 0
        if definitions is not None and paths:
            raise ValueError("Use --path or supply explicit experiment definitions")
        definitions = discover(paths) if definitions is None else definitions
        name = args.experiment
        if name is not None and name not in definitions:
            raise ValueError(f"Unknown experiment {name!r}; use list to discover experiments")
        if args.command == "run":
            _run(args, definitions[name])
        elif args.command == "calibrate":
            _calibrate(args, definitions[name])
        else:
            for experiment in ([definitions[name]] if name else definitions.values()):
                if args.command == "list":
                    _describe(experiment)
                else:
                    print(f"valid {experiment.id}: {len(experiment.parameters)} parameter(s), {len(experiment.devices)} device(s)")
        return 0
    except (ValueError, OSError, ImportError) as error:
        message = str(error)
        if args.command == "serve" and args.gui:
            message += "; for terminal-only service use nuclemu serve --no-gui"
        command_parser.error(message)


if __name__ == "__main__":
    raise SystemExit(main())
