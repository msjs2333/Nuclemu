# Nuclemu

*A Virtual Nuclear Physics Lab*

[简体中文](README.zh-CN.md)

Nuclemu is a local nuclear physics simulator for undergraduate laboratories. Students operate sources, aluminium foils, detectors and instruments in a browser, save their readings, and use the recorded exposures and counts to analyse their own measurements. The workbench and experiment models run locally.

## Experiments you can use

| Experiment | What students measure | Student guide |
|---|---|---|
| Alpha energy loss in aluminium | Acquire a 1,024-channel spectrum, select a peak ROI, establish a two-point energy calibration, and follow the peak shift as foil thickness changes. | [Alpha energy loss](docs/student/alpha.md) |
| Beta absorption | Measure background and transmitted counts with separate A/B windows for virtual repeated observations. Export integer counts and actual exposures, then calculate net rates and uncertainties locally. | [Beta absorption](docs/student/beta.md) |
| Radioactive counting statistics | Record repeated counts at fixed conditions, compare sample mean and variance, and study how exposure changes relative fluctuations. | [Counting statistics](docs/student/counting.md) |
| Compton scattering | Calibrate a 1,024-channel gamma spectrum with reference lines, acquire target-out background and multi-angle scattered spectra, estimate m_e c², and test the Klein-Nishina angular distribution after efficiency correction. | [Compton scattering](docs/student/compton.md) |
| Rutherford scattering | Scan scattered alpha counts across 10°–45° on thin Au and Al foils, test the sin⁻⁴(θ/2) law, finite circular aperture effects, and Z² scaling. | [Rutherford scattering](docs/student/rutherford.md) |
| Relativistic electrons | Calibrate a 1,024-channel energy spectrum with γ reference lines, select β electron momentum with a magnetic spectrometer, apply entrance-window energy-loss correction, and compare relativistic vs. classical kinetic energy to estimate m_e c². | [Relativistic electrons](docs/student/relativistic.md) |
| Gamma scintillation counting | Operate a NaI(Tl) scintillation detector with both an integral counter and a 1,024-channel MCA: scan HV plateau and discrimination threshold, verify HV-bound energy calibration, and measure exponential attenuation of the Cs-137 photopeak in lead. | [Gamma scintillation counting](docs/student/scintillation.md) |

These are the seven built-in courses in the current source tree. For the full scope, see the [experiment catalogue](docs/design/experiments.md) and [delivery plan](docs/design/plan.md).

The workbench interface and most experiment guides are currently in Chinese. This page and the installation guide are also available in English.

## Download 0.1.0

See the [v0.1.0 release page](https://github.com/msjs2333/Nuclemu/releases/tag/v0.1.0) for desktop packages and release notes. The published v0.1.0 packages include the first five courses above, support teacher-defined external courses, and use the v2/v3 file formats (incompatible with v0.0.1-pre.1 files). Relativistic electrons (REL) and gamma scintillation counting (GSC) are available from the current source tree. The planned v0.3.0 release will package all seven courses. Choose the package for your system below.

| Your system | Download |
|---|---|
| Windows x64 | [Nuclemu-0.1.0-windows-x64-setup.exe](https://github.com/msjs2333/Nuclemu/releases/download/v0.1.0/Nuclemu-0.1.0-windows-x64-setup.exe) |
| macOS · Intel | [Nuclemu-0.1.0-macos-x86_64.dmg](https://github.com/msjs2333/Nuclemu/releases/download/v0.1.0/Nuclemu-0.1.0-macos-x86_64.dmg) |
| macOS · Apple Silicon | [Nuclemu-0.1.0-macos-arm64.dmg](https://github.com/msjs2333/Nuclemu/releases/download/v0.1.0/Nuclemu-0.1.0-macos-arm64.dmg) |
| Linux · Debian 12 amd64 | [nuclemu_0.1.0-1_amd64.deb](https://github.com/msjs2333/Nuclemu/releases/download/v0.1.0/nuclemu_0.1.0-1_amd64.deb) or [nuclemu-0.1.0-1-linux-amd64.tar.gz](https://github.com/msjs2333/Nuclemu/releases/download/v0.1.0/nuclemu-0.1.0-1-linux-amd64.tar.gz) |

Use [SHA256SUMS.txt](https://github.com/msjs2333/Nuclemu/releases/download/v0.1.0/SHA256SUMS.txt) to verify the downloaded files.

The packages include Python and the workbench resources. Target machines need a suitable browser, and Linux also needs the listed system libraries. Windows packages have no publisher signature. macOS packages use ad-hoc signing without notarization. Read [installation and startup](docs/guides/installation.md) for installation steps, tested systems, remaining platform checks, upgrades and removal.

### First start

1. Install the package for your system. Open **Nuclemu** from the Start menu, Applications or the Linux application menu. For the Linux portable archive, run `./nuclemu-desktop` in the extracted application directory.
2. When the launcher shows **已就绪** (ready), choose **在浏览器中打开** (open in the default browser). Automatic browser opening is off by default. Keep the launcher open while working.
3. Choose an experiment from the catalogue. In the apparatus view, set the source and, where available, the foil. Switch on the detector output, then open the instrument and start measuring. Open **实验资料** (experiment materials) for the procedure and blank tables.
4. Use **保存** (save) on the instrument to keep readings in the current experiment. In **实验记录** (experiment records), download the selected readings or the whole `.nuclemu` file to take your work away.

The four spectrum courses use energy in MeV. Exports retain every channel and its count, and include physical coordinates when the selected calibration applies. Use files from the current format to reopen an experiment or import a record. [Workbench guide](docs/student/gui.md)

### Run from source

From a source checkout, use Python 3.11 or later with Tk support for the desktop launcher:

```sh
python -m nuclemu serve --gui
```

For a terminal-only service, use `python -m nuclemu serve --no-gui` and open the printed local URL. The existing `python -m nuclemu gui` command starts a terminal-managed service and opens a browser. Stop terminal services with Ctrl+C after downloading your work. Interrupting the service does not save it for you.

### Check for updates

In this source tree, run `python -m nuclemu update --check --json` or choose **检查更新** in the launcher. Startup checks are off by default. In builds with update support, `nuclemu update --download` saves a SHA-256 verified package for your platform. Installation is a separate step. [Update options](docs/guides/cli.md#检查更新)

## Command-line measurements

The CLI and workbench share the simulation clock, instrument models and measured counts. For example, list the courses, then measure 10 seconds of background and 20 seconds with the beta source behind four foils. The final option calculates the net rate using the first measurement as background.

```sh
python -m nuclemu list
python -m nuclemu run beta --device counter --enable-output beta_detector --step 10,source_present=0 --step 20,source_present=1,foil_count=4 --background 1
```

The [CLI guide](docs/guides/cli.md) covers scripted measurements, trusted course directories, calibration and file import/export.

## Add a course

Course authors can add trusted Python modules through `--path`, reusing the existing apparatus and instrument interfaces. Start with the [course interfaces](docs/design/architecture.md) and [runnable course examples](examples/courses). For example, validate the example courses and open them in the workbench:

```sh
python -m nuclemu validate --path examples/courses
python -m nuclemu serve --gui --path examples/courses
```

Course modules execute Python code. Load only directories you trust. The [technical reference](docs/technical/README.md) describes the physics models, units, acquisition semantics and validation examples.

## Documentation

[Documentation index](docs/README.md)

| Reader or task | Entry points |
|---|---|
| Students | [Student handbook](docs/student/README.md) · [Alpha](docs/student/alpha.md) · [Beta](docs/student/beta.md) · [Counting statistics](docs/student/counting.md) · [Compton scattering](docs/student/compton.md) · [Rutherford scattering](docs/student/rutherford.md) · [Relativistic electrons](docs/student/relativistic.md) · [Gamma scintillation](docs/student/scintillation.md) · [Workbench operations](docs/student/gui.md) |
| Teachers | [Teacher handbook](docs/teacher/README.md) · [Alpha](docs/teacher/alpha.md) · [Beta](docs/teacher/beta.md) · [Counting statistics](docs/teacher/counting.md) · [Compton scattering](docs/teacher/compton.md) · [Rutherford scattering](docs/teacher/rutherford.md) · [Relativistic electrons](docs/teacher/relativistic.md) · [Gamma scintillation](docs/teacher/scintillation.md) |
| Course authors and maintainers | [Technical reference](docs/technical/README.md) · [Architecture and interfaces](docs/design/architecture.md) · [CLI](docs/guides/cli.md) |
| Scope and future experiments | [Delivery plan](docs/design/plan.md) · [Experiment catalogue](docs/design/experiments.md) |
| Artwork contributors | [Contribution guide](docs/art/art-contributing.md) · [Asset notes](docs/art/art-assets.md) (English) |

Nuclemu is licensed under the [GNU General Public License, version 3](LICENSE).
