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
| X-ray spectroscopy and attenuation | Calibrate a 1,024-channel Si-PIN spectrum in keV with reference lines, identify 35 kV Mo Kα/Kβ peaks and filtered bremsstrahlung, subtract local continuum to fit narrow-beam attenuation in Al and Cu against NIST SRD 126, and observe Zr K-edge Kβ filtering. | [X-ray spectroscopy](docs/student/xray.md) |
| Mössbauer spectroscopy | Acquire 512-channel transmission spectra with a velocity-driven Co-57(Rh) source: normalize non-uniform dwell baselines, calibrate velocity (mm/s) with α-Fe, test scan ranges and bidirectional mirroring, and extract hyperfine parameters of SS-310, SNP and α-Fe₂O₃. | [Mössbauer spectroscopy](docs/student/mossbauer.md) |
| Activation and half-life | Measure independent empty-position background and timed GM window counts of irradiated enriched ¹⁰⁹Ag and natural Ag foils to extract single- and two-component half-lives and test wait time, re-irradiation, and gate-pause decay. | [Activation and half-life](docs/student/activation.md) |
| Positron annihilation lifetime spectroscopy | Operate separate start/stop 512-channel energy spectra and a 1,024-channel ns time-difference spectrum with same-pair dual energy gates, calibrate time and resolution with 0/4 ns prompt delays, and compare lifetimes of Al, PMMA and PE. | [Positron annihilation lifetime spectroscopy](docs/student/pals.md) |
| Cosmic-ray muon lifetime and angular distribution | Calibrate a 512-channel µs time-difference spectrum with 2/10 µs reference pulses, measure accidental background and finite-window stopping-muon decays to fit τ, and scan 0°–75° relative coincidence rates with an independent dual-paddle telescope. | [Cosmic-ray muons](docs/student/muon.md) |

The source build includes all twelve courses above. The 0.3.4 desktop packages include the first eleven. For the full scope, see the [experiment catalogue](docs/design/experiments.md) and [delivery plan](docs/design/plan.md).

The workbench interface and most experiment guides are currently in Chinese. This page and the installation guide are also available in English.

## Download 0.3.4

See the [v0.3.4 release page](https://github.com/msjs2333/Nuclemu/releases/tag/v0.3.4) for desktop packages and release notes. The v0.3.4 desktop packages include the first eleven courses above and support teacher-defined external courses (run from source to try the twelfth course, cosmic-ray muons). The launcher and CLI can check for updates and verify downloads with SHA-256. The v2/v3 file formats are incompatible with v0.0.1-pre.1 files. Choose the package for your system below.

| Your system | Download |
|---|---|
| Windows x64 | [Nuclemu-0.3.4-windows-x64-setup.exe](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/Nuclemu-0.3.4-windows-x64-setup.exe) |
| macOS · Intel | [Nuclemu-0.3.4-macos-x86_64.dmg](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/Nuclemu-0.3.4-macos-x86_64.dmg) |
| macOS · Apple Silicon | [Nuclemu-0.3.4-macos-arm64.dmg](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/Nuclemu-0.3.4-macos-arm64.dmg) |
| Linux · Debian 12 amd64 | [nuclemu_0.3.4-1_amd64.deb](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/nuclemu_0.3.4-1_amd64.deb) or [nuclemu-0.3.4-1-linux-amd64.tar.gz](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/nuclemu-0.3.4-1-linux-amd64.tar.gz) |

Use [SHA256SUMS.txt](https://github.com/msjs2333/Nuclemu/releases/download/v0.3.4/SHA256SUMS.txt) to verify the downloaded files.

The packages include Python and the workbench resources. Target machines need a suitable browser, and Linux also needs the listed system libraries. Windows packages have no publisher signature. macOS packages use ad-hoc signing without notarization. Read [installation and startup](docs/guides/installation.md) for installation steps, tested systems, remaining platform checks, upgrades and removal.

### First start

1. Install the package for your system. Open **Nuclemu** from the Start menu, Applications or the Linux application menu. For the Linux portable archive, run `./nuclemu-desktop` in the extracted application directory.
2. When the launcher shows **已就绪** (ready), choose **在浏览器中打开** (open in the default browser). Automatic browser opening is off by default. Keep the launcher open while working.
3. In the source build, choose **查看文档** to read a guide without starting an experiment. Use **对照阅读** to compare two courses side by side. Choose an experiment from the catalogue. In the apparatus view, set the source and, where available, the foil. Switch on the detector output, then open the instrument and start measuring. Open **实验资料** (experiment materials) for the procedure and blank tables.
4. Use **保存** (save) on the instrument to keep readings in the current experiment. In **实验记录** (experiment records), download the selected readings or the whole `.nuclemu` file to take your work away.

The five single-arm energy-spectrum courses use 1,024 channels (energy in MeV for the first four, and keV for X-ray spectroscopy and attenuation), Mössbauer spectroscopy uses 512 channels (velocity in mm/s), positron annihilation lifetime spectroscopy pairs two 512-channel energy spectra (keV) with a 1,024-channel time-difference spectrum (ns), and cosmic-ray muons pairs a 512-channel time-difference spectrum (µs) with an independent single-channel zenith-angle coincidence counter. Exports retain every channel and its count, and include physical coordinates when the selected calibration applies. Use files from the current format to reopen an experiment or import a record. [Workbench guide](docs/student/gui.md)

### Run from source

From a source checkout, use Python 3.11 or later with Tk support for the desktop launcher:

```sh
python -m nuclemu serve --gui
```

For a terminal-only service, use `python -m nuclemu serve --no-gui` and open the printed local URL. The existing `python -m nuclemu gui` command starts a terminal-managed service and opens a browser. Stop terminal services with Ctrl+C after downloading your work. Interrupting the service does not save it for you.

### Check for updates

Run `nuclemu update --check --json` (or `python -m nuclemu update --check --json` from source) or choose **检查更新** in the launcher. Startup checks are off by default. On packaged builds, `nuclemu update --download` saves a SHA-256 verified package for your platform; installation is a separate step. [Update options](docs/guides/cli.md#检查更新)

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
| Students | [Student handbook](docs/student/README.md) · [Alpha](docs/student/alpha.md) · [Beta](docs/student/beta.md) · [Counting statistics](docs/student/counting.md) · [Compton scattering](docs/student/compton.md) · [Rutherford scattering](docs/student/rutherford.md) · [Relativistic electrons](docs/student/relativistic.md) · [Gamma scintillation](docs/student/scintillation.md) · [X-ray spectroscopy](docs/student/xray.md) · [Mössbauer spectroscopy](docs/student/mossbauer.md) · [Activation and half-life](docs/student/activation.md) · [Positron annihilation lifetime spectroscopy](docs/student/pals.md) · [Cosmic-ray muons](docs/student/muon.md) · [Workbench operations](docs/student/gui.md) |
| Teachers | [Teacher handbook](docs/teacher/README.md) · [Alpha](docs/teacher/alpha.md) · [Beta](docs/teacher/beta.md) · [Counting statistics](docs/teacher/counting.md) · [Compton scattering](docs/teacher/compton.md) · [Rutherford scattering](docs/teacher/rutherford.md) · [Relativistic electrons](docs/teacher/relativistic.md) · [Gamma scintillation](docs/teacher/scintillation.md) · [X-ray spectroscopy](docs/teacher/xray.md) · [Mössbauer spectroscopy](docs/teacher/mossbauer.md) · [Activation and half-life](docs/teacher/activation.md) · [Positron annihilation lifetime spectroscopy](docs/teacher/pals.md) · [Cosmic-ray muons](docs/teacher/muon.md) |
| Course authors and maintainers | [Technical reference](docs/technical/README.md) · [Architecture and interfaces](docs/design/architecture.md) · [CLI](docs/guides/cli.md) |
| Scope and future experiments | [Delivery plan](docs/design/plan.md) · [Experiment catalogue](docs/design/experiments.md) |
| Artwork contributors | [Contribution guide](docs/art/art-contributing.md) · [Asset notes](docs/art/art-assets.md) (English) |

Nuclemu is licensed under the [GNU General Public License, version 3](LICENSE).
