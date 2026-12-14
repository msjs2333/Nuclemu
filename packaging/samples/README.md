# Installation test files

Each sample was generated with seed 187 and a 3 s exposure. The installers use the same acquisition settings from `recipes.json` to compare new measurements with the retained files.

| File | Saved instrument readings |
|---|---|
| `AEL.nuclemu` | A 1,024-channel spectrum with 221 counts. Calibration maps channels 0 and 1,000 to 0 and 6 MeV. |
| `BABS.nuclemu` | Counter A recorded 11,603, 11,566 and 11,556 counts in three complete 1 s windows. Counter B recorded 34,778 counts in a partial 3 s window with a 5 s preset. |
| `RCS.nuclemu` | Counter A recorded 25, 14 and 18 counts in three complete 1 s windows. Counter B recorded 72 counts in a partial 3 s window with a 5 s preset. |
| `COMP.nuclemu` | A 1,024-channel spectrum with 116 counts and an energy axis in MeV. Calibration is unset. |
| `RUTH.nuclemu` | The scattering counter recorded 131, 140 and 127 counts in three complete 1 s windows. |

The ZIP manifest uses `nuclemu.package/2` with version 2, the embedded SQLite database uses schema version 2, and saved measurements use `nuclemu.measurement/2`. Exported records use `nuclemu.item/2` in JSON and in the CSV metadata line. Both CSV exports use the `quantity`, `unit` and `coordinate` columns. COMP has empty coordinates, and the three counters leave all three physical fields empty. Analysis CSV identifies itself as `nuclemu.analysis/1`.

All five packages retain their original record IDs, timestamps and readings. Their definition and measurement response fields use `sha256:` followed by 64 lowercase hexadecimal digits. The current reader rejects files that contain the earlier response text, even with the same package or item format number. See the [response identifier and file validation rules](../../docs/technical/exchange.md#公开响应标识).

## Reproduce

Run these shell commands from the repository root. The installed CLI can replace `python -B -m nuclemu` in each command.

```sh
out=$(mktemp -d)
python -B -m nuclemu calibrate alpha --set source_present=1 --points 0 0 1000 6 --output "$out/AEL-calibration.json"
python -B -m nuclemu run alpha --set source_present=1 --enable-output alpha_detector --seed 187 --duration 3 --calibration "$out/AEL-calibration.json" --roi 0:1023 --package "$out/AEL.nuclemu" --output "$out/AEL-analysis.json" --output "$out/AEL-analysis.csv"
python -B -m nuclemu run beta --set source_present=1 --enable-output beta_detector --seed 187 --window counter=1 --window counter_b=5 --duration 3 --package "$out/BABS.nuclemu"
python -B -m nuclemu run counting --set source_present=1 --enable-output counting_detector --enable-output counting_detector_b --seed 187 --window counter=1 --window counter_b=5 --duration 3 --package "$out/RCS.nuclemu"
python -B -m nuclemu run compton --set source_mode=1 --set target_present=1 --set scattering_angle_deg=45 --enable-output compton_detector --seed 187 --duration 3 --package "$out/COMP.nuclemu"
python -B -m nuclemu run rutherford --set source_present=1 --set target=1 --set scattering_angle_deg=20 --enable-output rutherford_detector --seed 187 --window counter=1 --duration 3 --package "$out/RUTH.nuclemu"
```

Repeat the export for each sample. Use the measurement record UUID reported by the first command. For BABS and RCS, the record UUID exports both devices together.

```sh
python -B -m nuclemu files inspect "$out/AEL.nuclemu"
python -B -m nuclemu files export "$out/AEL.nuclemu" --item RECORD_UUID --output "$out/AEL.json"
python -B -m nuclemu files export "$out/AEL.nuclemu" --item RECORD_UUID --output "$out/AEL.csv"
python -B -m nuclemu files export "$out/AEL.csv" --item RECORD_UUID --output "$out/AEL-from-csv.json"
```

The two JSON exports should agree, including the AEL `nuclemu.calibration/3` document. A fresh acquisition produces new record IDs.
