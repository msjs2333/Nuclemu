# Installation acceptance samples

[`recipes.json`](recipes.json) is the release acceptance manifest. Each entry identifies one packaged course and its retained `<short-code>.nuclemu` fixture. The manifest records the seed, exposure, settings, enabled outputs, device window presets, expected window counts, channel counts, axes and any saved calibration. The expected counts are fixed reference measurements. The installed executable supplies the actual readings during acceptance.

The platform scripts check the packaged course catalog against the manifest, then open each retained sample and make a fresh measurement with the same recipe. Both files must match the recorded window counts and exposure boundaries. The checks also compare the retained and fresh channel readings, round-trip CSV and JSON, and reopen the retained measurement and its whole-experiment export through the packaged workbench and CLI. Counter totals are the sums of their windows, including the final partial window.

To add a packaged course, add its fixture and a single entry under `samples`. Record the per-window reference readings and calibration from the reviewed fixture. All three platform checks discover the new entry automatically.

The ZIP manifest uses `nuclemu.package/2` with version 2, the embedded SQLite database uses schema version 2, and saved measurements use `nuclemu.measurement/2`. Exported records use `nuclemu.item/2` in JSON and in the CSV metadata line. Both CSV exports use the `quantity`, `unit` and `coordinate` columns. An uncalibrated spectrum leaves coordinates empty, and a counter leaves all three physical fields empty. Analysis CSV identifies itself as `nuclemu.analysis/1`.

The fixtures retain their original record IDs, timestamps and readings. Their definition and measurement response fields use `sha256:` followed by 64 lowercase hexadecimal digits. See the [response identifier and file validation rules](../../docs/technical/exchange.md#公开响应标识).

Run the [Linux](../linux/README.md), [macOS](../macos/README.md), or [Windows](../windows/README.md) acceptance procedure to reproduce the measurements with an installed executable. The generated experiments, analysis, and CSV/JSON exports are saved in the evidence directory. Fresh acquisitions receive new record IDs.
