# Scientific artwork assets

This collection indexes twelve course covers, a dual-window counter and seven transparent apparatus parts (twenty WebP assets in total). This document records exported artwork metadata, provenance, physical scope and visual checks; application bindings and live UI acceptance are tracked separately from the artwork index.

| File | Role | Dimensions | Transparency |
|---|---|---|---|
| [cover-alpha-energy-loss.webp](../../nuclemu/static/cover-alpha-energy-loss.webp) | α energy-loss course cover | 960 × 600 | Opaque |
| [cover-beta-absorption.webp](../../nuclemu/static/cover-beta-absorption.webp) | β transmission/absorption course cover | 960 × 600 | Opaque |
| [cover-counting-statistics.webp](../../nuclemu/static/cover-counting-statistics.webp) | Radioactive counting statistics | 960 × 600 | Opaque |
| [cover-compton-scattering.webp](../../nuclemu/static/cover-compton-scattering.webp) | Compton scattering | 960 × 600 | Opaque |
| [cover-rutherford-scattering.webp](../../nuclemu/static/cover-rutherford-scattering.webp) | Rutherford scattering in gold | 960 × 600 | Opaque |
| [cover-relativistic-electrons.webp](../../nuclemu/static/cover-relativistic-electrons.webp) | Magnetic deflection of a relativistic electron | 960 × 600 | Opaque |
| [cover-gamma-scintillation.webp](../../nuclemu/static/cover-gamma-scintillation.webp) | Gamma attenuation and scintillation | 960 × 600 | Opaque |
| [cover-mossbauer-spectroscopy.webp](../../nuclemu/static/cover-mossbauer-spectroscopy.webp) | Mössbauer transmission spectroscopy | 960 × 600 | Opaque |
| [cover-xray-spectroscopy.webp](../../nuclemu/static/cover-xray-spectroscopy.webp) | X-ray spectroscopy and attenuation | 960 × 600 | Opaque |
| [cover-activation-half-life.webp](../../nuclemu/static/cover-activation-half-life.webp) | Silver activation and half-life | 960 × 600 | Opaque |
| [cover-positron-annihilation-lifetime.webp](../../nuclemu/static/cover-positron-annihilation-lifetime.webp) | Positron annihilation lifetime spectroscopy | 960 × 600 | Opaque |
| [cover-cosmic-ray-muons.webp](../../nuclemu/static/cover-cosmic-ray-muons.webp) | Cosmic-ray muon lifetime and angular distribution | 960 × 600 | Opaque |
| [rig-counter-dual.webp](../../nuclemu/static/rig-counter-dual.webp) | One counter with A/B windows | 426 × 480 | RGBA |
| [part-source-side.webp](../../nuclemu/static/part-source-side.webp) | Loaded source holder, side | 256 × 232 | RGBA |
| [part-source-empty-side.webp](../../nuclemu/static/part-source-empty-side.webp) | Empty source holder, side | 256 × 232 | RGBA |
| [part-source-top.webp](../../nuclemu/static/part-source-top.webp) | Loaded source holder, top | 256 × 160 | RGBA |
| [part-source-empty-top.webp](../../nuclemu/static/part-source-empty-top.webp) | Empty source holder, top | 256 × 160 | RGBA |
| [part-detector-side.webp](../../nuclemu/static/part-detector-side.webp) | Detector probe, side | 320 × 136 | RGBA |
| [part-detector-top.webp](../../nuclemu/static/part-detector-top.webp) | Detector probe, top | 320 × 104 | RGBA |
| [part-holder-side.webp](../../nuclemu/static/part-holder-side.webp) | Empty foil holder, side | 128 × 320 | RGBA |

Machine-readable dimensions, body bounds, display regions and hashes are in [art-assets.json](../../nuclemu/static/art-assets.json). Follow [the contributor guide](art-contributing.md) when extending the family.

## Alpha entering aluminium

The cover shows a compact four-sphere α symbol entering a simplified silver-blue aluminium structure. The two coral spheres represent protons and the two ochre spheres neutrons. An α particle contains two protons and two neutrons; see the [Australian Radiation Protection and Nuclear Safety Agency explanation](https://www.arpansa.gov.au/understanding-radiation/what-is-radiation/ionising-radiation/alpha-particles).

Aluminium is face-centred cubic. The material region uses an offset close-packed visual motif, but this generated perspective is not a verified crystallographic reconstruction and does not specify a crystal plane or lattice constant. The scientific structure reference is Nakashima, *The Crystallography of Aluminum and its Alloys* ([author's preprint](https://arxiv.org/abs/2002.01562)).

The particle-to-atom size ratio and four-sphere nuclear arrangement are schematic. The short streak indicates the intended direction; it does not encode speed, range, angular distribution, channeling or a sampled particle path. The diffuse blue material background is a visual convention, not a calculated electron-density map. The image does not measure or quantify energy loss. For physical definitions of electronic and nuclear stopping, see [NIST's STAR appendix](https://physics.nist.gov/PhysRefData/Star/Text/appendix.html).

Suggested accessible description: “A four-sphere alpha-particle symbol enters a simplified aluminium atomic structure. Qualitative illustration, not to scale.”

## Beta transmission through aluminium

The beta cover uses separate single spheres as electron symbols, rather than the four-sphere alpha symbol. Three separated aluminium sheets and a progressively sparser forward-going stream introduce the absorption experiment. A few curved streaks suggest deflection. Beta-minus particles are electrons, and thin metal layers can reduce their transmission; see the [NRC teaching resource](https://www.nrc.gov/education-regulatory-research/the-student-corner/unit-1-radiation). [NIST ESTAR](https://physics.nist.gov/PhysRefData/Star/Text/ESTAR.html) provides stopping-power and range information for electrons.

The sheets are separated and their apparent thickness exaggerated for readability. Particle sizes, counts, gaps and paths are symbolic. Neither their number nor the spacing of the sheets gives a transmission probability, energy, stopping range, mass thickness or attenuation law. Curved streaks are not sampled scattering angles or locations: the gaps separate the illustration's elements and do not assert specific motion or scattering in air. No measured events, instrument readings or source-energy distribution are encoded in this cover.

Suggested accessible description: “Single-electron symbols pass through aluminium absorber layers; fewer continue forward. Qualitative cross-scale illustration, not to scale.” Keep the complete 16:10 image visible, including both the incoming and transmitted populations. Cropping either side can remove the distinction that explains the experiment.

## Radioactive counting statistics

The uneven gaps suggest the unpredictable timing of individual arrivals. With independent events, a constant rate and negligible dead time, counts in equal exposure windows follow a Poisson distribution. See the [Caltech counting statistics lab](https://www.its.caltech.edu/~derose/labs/exp2.html).

The flashes combine several moments in one scene. Their positions and brightness carry no timing or energy scale. Students need repeated counts to test the distribution. Neither the incoming marks nor the receiving surface specify a particle species or detector type.

Suggested accessible description: “Unevenly spaced pulses approach a circular surface where separate spots light up. Qualitative illustration, not to scale.”

## Compton scattering

The cyan and gold waves show the same γ photon before and after a single collision. For a free electron initially at rest, a photon scattered through a nonzero angle transfers energy to the electron and leaves with a longer wavelength. The coral sphere is the recoiling electron. See the [University of Maryland notes on Compton recoil](https://www.astro.umd.edu/~mcmiller/teaching/astr406/lecture11.pdf#page=2).

The two outgoing directions lie on opposite sides of the incident direction. The colours are symbolic, and the wave crests do not trace the photon’s path. Neither the angles nor the wavelength ratio can be read quantitatively.

Suggested accessible description: “A gamma photon scatters upwards with a longer wavelength as a single electron recoils downwards. Qualitative illustration, not to scale.”

## Rutherford scattering in gold

Each path shows the same four-sphere α symbol at entry and exit. The larger gold spheres stand for nuclei in a thin foil. Most α particles pass with little change in direction. A close approach to a positive nucleus can produce a large deflection by electrostatic repulsion. See the [University of Illinois account of the gold foil experiment](https://www.chem.uiuc.edu/rogers/Text4/Tx42/tx42.html) and [MIT Junior Lab](https://ocw.mit.edu/courses/8-13-14-experimental-physics-i-ii-junior-lab-fall-2016-spring-2017/pages/experiments/rutherford-scattering/).

The view exaggerates the rare turn to make it visible. The two nuclei stand in for the foil without specifying its thickness or atomic arrangement. Particle sizes, separations, relative frequencies and the bend angle cannot be used to infer cross sections or the detector’s angular range.

Suggested accessible description: “Most alpha particles pass between gold nuclei with little deflection. One turns sharply away from a nearby nucleus. Qualitative illustration, not to scale.”

## Magnetic deflection of a relativistic electron

An electron moving perpendicular to a uniform magnetic field follows a circular arc. The field deflects the electron without changing its kinetic energy. The field strength and bending radius select momentum, while a separate detector measures energy. [Marvel and Vineyard](https://arxiv.org/abs/1108.5977) describe this comparison in a teaching laboratory.

The arc has no calibrated radius or field scale. Its shape alone cannot distinguish classical from relativistic motion. The small disc marks the sensitive surface and gives no information about energy loss before detection.

Suggested accessible description: “A single coral electron follows a broad circular arc towards a flat detector surface. Qualitative illustration, not to scale.”

## Gamma attenuation and scintillation

Lead reduces the number of uncollided γ photons in a narrow beam. Those that pass without interacting retain their energy. Inside thallium-activated sodium iodide, energy deposited by charged particles from a γ interaction produces scintillation light. See the [NIST attenuation table for lead](https://physics.nist.gov/PhysRefData/XrayMassCoef/ElemTab/z82.html) and the [NaI(Tl) detector description in the Capintec manual, p. 2-3](https://assets-mirion.mirion.com/prod-20220822/cms4_mirion/files/capintec/PDF/manuals/absorbed-dose-alert-software-manual.pdf#page=21).

The wave count illustrates a reduction in flux without specifying a transmission fraction or lead thickness. The blue-white flash marks light production. Its brightness gives no light yield, detector gain or pulse height. The housing and readout are omitted.

Suggested accessible description: “Fewer gamma waves emerge from a dark lead slab. A transmitted wave reaches a crystal that flashes blue-white inside. Qualitative illustration, not to scale.”

## Mössbauer transmission spectroscopy

An amber source disc oscillates back and forth along the beam axis to modulate the γ-ray energy by the Doppler shift. Incoming warm-gold wave packets meet a packed layer of metallic spheres representing iron nuclei; resonant nuclear absorption leaves fewer transmitted photons reaching the bare circular detector surface on the right. See the [MIT Junior Lab Mössbauer spectroscopy guide](https://web.mit.edu/shawest/Public/jlab/Mossbauer/labguide.pdf).

The horizontal arrows indicate axial motion, while the surrounding oval gives no trajectory or speed scale. The spheres suggest solid iron without specifying a crystal plane, lattice constant or atomic spacing. The glows at the absorber and detector mark interactions; they give no light yield, line position, line depth or transmission fraction.

Suggested accessible description: “An amber source moves back and forth along the beam. Iron nuclei absorb resonant gamma rays, so fewer reach the detector. Qualitative illustration, not to scale.”

## X-ray spectroscopy and attenuation

Cyan-white wave packets representing characteristic Mo Kα X-rays strike a thin brushed-silver aluminium foil from the left, and fewer uncollided photons continue to a bare circular silicon detector surface. For attenuation definitions and aluminium mass attenuation coefficients, see [NIST X-ray Mass Attenuation Coefficients, Section 2](https://physics.nist.gov/PhysRefData/XrayMassCoef/chap2.html) and the [NIST aluminium attenuation table](https://physics.nist.gov/PhysRefData/XrayMassCoef/ElemTab/z13.html).

Only one characteristic X-ray line is illustrated; the continuous spectrum and other lines are omitted. The wave spacing and packet counts give no calibrated photon energy or transmission fraction. Foil thickness and detector geometry are schematic, and the glints carry no spectroscopic information.

Suggested accessible description: “Mo Kα X-rays pass through thin aluminium foil, reducing the beam intensity. Transmitted X-rays reach a silicon detector. Qualitative illustration, not to scale.”

## Silver activation and half-life

The arrow connects two views of the same silver foil. At the irradiation station on the left, silver nuclei capture neutrons, shown in gold. Radioactive nuclei form and decay during irradiation. Once the foil leaves the neutron field, production stops and decay continues, including during the transfer. See the [University of Iowa silver half-life demonstration](https://instructional-resources.physics.uiowa.edu/7d1033-half-life-silver-no-longer-available) and the [NNDC evaluation of silver-108, p. 1](https://www.nndc.bnl.gov/ensnds/108/Ag/adopted.pdf).

On the right, the coral spheres represent electrons from beta-minus decay. The disc marks the sensitive region of a Geiger–Müller counter. Its glint indicates a detection. Only selected emissions are shown. The particles and their trails give no reaction yield, count rate, trajectory or half-life. Measuring the decay requires repeated counts over time.

Suggested accessible description: “Gold neutron symbols approach silver foil. An arrow shows the same foil moving to a Geiger counter, where coral spheres represent emitted electrons. Qualitative illustration, not to scale.”

## Positron annihilation lifetime spectroscopy

Two sample pieces surround one sodium-22 source. The closely spaced cyan wave crests on the left represent the higher-energy prompt gamma ray that starts the timing interval. On the right, the gold wave represents one photon from the subsequent annihilation of the positron with an electron in the sample. Its detection stops the interval. The other annihilation photon is omitted. See [Marmara University’s explanation of start and stop signals](https://positron-fzk-fen.marmara.edu.tr/en/right-menu/general-information/positron-annihilation-lifetime-spectroscopy) and [NIST’s description of a lifetime spectrometer](https://www.nist.gov/laboratories/tools-instruments/positron-annihilation-lifetime-spectrometer).

Each blue crystal represents the scintillator in one fast detector. The shared point locates the source and sample at the scale of the apparatus. It combines two emission times and leaves the positron’s microscopic travel unresolved. The V shape keeps the two arms distinct. The opening angle, wave spacing and flashes carry no calibrated geometry, energy or timing information.

Suggested accessible description: “A prompt gamma ray reaches the left scintillator. One later annihilation photon reaches the right scintillator from the same sample assembly. Qualitative illustration, not to scale.”

## Cosmic-ray muons

A cosmic-ray muon enters from the upper left, crosses both thin scintillators and continues beyond the lower one. Each crossing produces a flash. The telescope registers one coincidence when the two detector pulses fall within a short time window. See the [University of Washington muon telescope laboratory guide, pp. 1–2](https://courses.washington.edu/phys433/muon_counting/counting_telescope_F21.pdf).

The two paddles tilt together. To determine the zenith angle, look back along the telescope axis towards the sky and measure from the upward vertical. Comparing coincidence rates at different orientations probes the angular distribution of muons at ground level. See the [Particle Data Group review of cosmic rays, p. 8](https://pdg.lbl.gov/2021/reviews/rpp2021-rev-cosmic-rays.pdf#page=8).

The illustration shows one accepted direction. The drawn geometry and flashes give no calibrated angle, acceptance, rate or flux. The separate lifetime measurement uses a thick scintillator to detect a stopping muon and a later decay signal. That detector is outside this scene.

Suggested accessible description: “One cosmic-ray muon passes diagonally down through two parallel scintillator paddles. A flash in each paddle marks a coincidence. Qualitative illustration, not to scale.”

## One counter, two windows

The cutout depicts a fictional teaching instrument: one enclosure, one front panel and two equally prominent blank display windows, A at left and B at right. It does not document a commercial model, real-world dimensions, electrical wiring, input topology or implemented control functions. Its unmarked knobs are visual structure. Dynamic readings and operating controls must be supplied by a subsequent interface implementation.

The enclosure, material, corner screws, knobs, vents and shallow top/right camera view follow the project's existing [rig-counter.webp](../../nuclemu/static/rig-counter.webp). The variant is a generated edit of that project asset. The existing file is retained. Do not reuse old display or connection coordinates without checking the new geometry; display inset polygons in the JSON index are conservative artwork regions, not tested text overlays.

Suggested accessible description: “A single light-grey teaching counter with blank A and B display windows.”

## Orthographic apparatus parts

The source points right. An amber insert marks a loaded holder and a recessed grey seat marks an empty one. The outlet stays in place when the state changes. The detector receives particles at the blue-grey window on its left and connects to the cable at the graphite boot on its right. The saddle and rail feet appear only in side views. The foil holder has two clamps and a transparent opening for a material overlay.

These are generic teaching illustrations. The collar indicates occupancy only. The detector housing does not identify the sensitive material, and the frame does not determine foil thickness. The interface supplies labels, material, cables and motion.

### Positioning the parts

Keep each image at its native aspect ratio. In the tables below, names omit `part-` and `.webp`. Rectangles use left, top, right and bottom edges, with right and bottom excluded. Coordinates start at the top left of the full canvas and include transparent padding. The alpha bounds include every nonzero pixel. Body bounds use alpha greater than 180. The baseline is the bottom of that body box for views with feet.

| Part | Alpha bounds (px) | Body bounds (px) | Baseline y (px) |
|---|---|---|---|
| source-side | `4, 7, 250, 226` | `7, 10, 248, 223` | `223` |
| source-empty-side | `4, 7, 250, 226` | `7, 10, 248, 223` | `223` |
| source-top | `5, 6, 251, 152` | `8, 9, 248, 149` | — |
| source-empty-top | `5, 6, 251, 152` | `8, 9, 248, 149` | — |
| detector-side | `5, 7, 314, 128` | `8, 10, 312, 126` | `126` |
| detector-top | `5, 7, 314, 97` | `8, 10, 312, 94` | — |
| holder-side | `3, 6, 124, 316` | `6, 8, 122, 313` | `313` |

The JSON fields `beam_port`, `cable_port` and `slot_box` divide each x by the canvas width and each y by its height. The corresponding `_px` fields give exact pixel coordinates. A dash in the table corresponds to JSON `null`. The beam point is the centre of the source outlet, detector entrance or foil opening. For the empty source it is only an alignment point.

| Part | Beam (px) | Beam (normalised) | Cable (px) | Cable (normalised) |
|---|---|---|---|---|
| source-side | `248, 80` | `0.96875, 0.34482759` | — | — |
| source-empty-side | `248, 80` | `0.96875, 0.34482759` | — | — |
| source-top | `248, 80` | `0.96875, 0.5` | — | — |
| source-empty-top | `248, 80` | `0.96875, 0.5` | — | — |
| detector-side | `8, 52` | `0.025, 0.38235294` | `312, 52` | `0.975, 0.38235294` |
| detector-top | `8, 52` | `0.025, 0.5` | `312, 52` | `0.975, 0.5` |
| holder-side | `64, 156` | `0.5, 0.4875` | — | — |

Only the foil holder has a `slot_box`. Its clear rectangle is `[20, 45, 108, 267]` px, or `[0.15625, 0.140625, 0.84375, 0.834375]` normalised. Centre the material overlay on the beam point and keep it within this 88 × 222 px area.

For a common beam height above the rail, scale each side view uniformly by the desired height divided by `ground_y_px - beam_port_px[1]`. The source, holder and detector have offsets of 143, 157 and 74 px respectively. For rotating views, apply the same translation, scale and rotation to the image and its anchor points. The detector’s cable and beam points lie on opposite sides of its centreline midpoint.

### Export fingerprints

| Part | Bytes | SHA-256 |
|---|---:|---|
| source-side | 29376 | `48c3800bfca42f9fdab8fecc836d0d3645cd4a6ff7cf0033aa3b6db78329386a` |
| source-empty-side | 29270 | `d57a0868c013c2e40ce10803409cae0bff7a2aca65b1206dbfb358b73404bfab` |
| source-top | 23676 | `f9d96fdc24c36ee02719e60a8092f58d519dbe57942fe9d3944423db40e6fe3b` |
| source-empty-top | 23442 | `e4c1ad7de6de43c1490dd0ec14fc998cf3dfa3e5544034f59f9576644ee8d019` |
| detector-side | 21404 | `c1d927c454e46ddd6ffdca3dac2126f1e5935b31c5a1478b4fe0f516b8307715` |
| detector-top | 18504 | `26486fe68ebae623ef279e13d6659e76d66901c860e99e3c98a7c8245f9c940b` |
| holder-side | 14254 | `a371f8dccbe4cf3ec88c73f0c3cea24a8ebe128599de1472297891f6375ae74c` |

## Creation, sources and license scope

The alpha and beta covers and the counter were made with OpenAI's built-in ImageGen tool in November 2026 and exported as lossless WebP with Pillow. The alpha cover was generated and revised; the beta cover used the alpha cover only as a lighting, material and palette reference. The counter was generated and revised using the existing project counter as its visual input. The ten subsequent covers—five core covers and the Mössbauer and X-ray covers on 15 December 2026, followed by the silver activation, positron annihilation lifetime and cosmic-ray muon covers on 17 December 2026—were made with the built-in image generation tool (with targeted revisions to the Mössbauer source-motion indicator, the silver activation particle trails and spacing, and the cosmic-ray muon visible paddle faces) and exported as lossless WebP with Pillow. Their only visual references were existing project covers, which supplied the palette, lighting, material finish, foils, wave packets, particle tracks and detector conventions. The tool did not supply an exact public model identifier or reproducible seed, so neither is asserted here.

The apparatus parts were generated and revised in December 2026 with built-in ImageGen. The project’s source, foil holder, probe and readout cutouts guided the finishes. Each top view used its side view as a reference. Pillow exports removed faint background pixels and registered the views. Each empty source uses the generated recess from its own view with the loaded holder’s silhouette. No commercial model or physical dimensions are specified.

The scientific webpages above were consulted for facts, not used as image inputs. No image or diagram from those sources is reproduced in these assets. The counter's only visual input was the already tracked project counter image.

These additions are supplied under the repository's [GNU GPL version 3 license](../../LICENSE). This note does not claim exclusive human authorship or make a determination about the copyright status of AI-generated content. Retain the repository license and this provenance note when redistributing these files. Other repository assets keep their existing notices; these twenty files do not establish provenance for the entire asset collection.

## Checks performed

Decoded exports match the sizes above. All twelve covers are opaque (`960 × 600` RGB). All twenty WebP files use lossless encoding (`VP8L`) and match the byte counts and SHA-256 hashes in the index. None contains an EXIF, XMP or ICC chunk. The counter has alpha values from 0 to 255, all four outer image borders fully transparent, and one connected opaque-body component at alpha greater than 180/255. Four-background composites were visually checked for edge halos and background rectangles.

The alpha cover was inspected at 240 × 150, 320 × 200 and 384 × 240; the four-sphere particle remains distinguishable from the material. The beta cover was inspected at 240 × 150, 306 × 191 and 320 × 200; the aluminium sheets, single-particle symbols and sparser transmitted population remain distinguishable. The counter was inspected at 160 × 180 and 213 × 240; both windows and A/B remain distinguishable. A common-baseline comparison with the existing counter, MCA and detector was inspected for material and camera consistency. These checks validate exported artwork properties rather than live UI-integration acceptance.

All twelve covers were compared in four-column contact sheets at 240 × 150 (`996 × 474` px) and 320 × 200 (`1316 × 624` px), with each tile matching the Lanczos-resampled cover pixel-for-pixel. The ten December 2026 covers keep their principal subjects inside an 8% margin and align in lighting, palette and surface finish across the family. At the smaller 240 × 150 size, the individual arrivals, change in wave spacing, deflected four-sphere cluster, single-electron arc, crystal flash, oscillating Mössbauer source and iron spheres, attenuated cyan X-ray beam, gold neutrons with foil-transfer arrow and coral beta electrons, dual PALS scintillator crystals with shared sandwich origin and contrasting cyan/gold crest spacing, and the diagonal cosmic-ray muon track crossing two parallel tilted scintillator paddles with two coincidence flashes and an exit arrowhead all remain distinguishable. Keep the complete 16:10 frames visible. Independent visual, schematic and export review has been completed for the silver activation, positron annihilation lifetime and cosmic-ray muon covers and the twelve-cover grid (`cover-cosmic-ray-muons.webp` verified as `960 × 600` RGB lossless `VP8L`, `343920` bytes, SHA-256 `40e69615257e7a6b2b6f979791415b2e36d27707d76ee39b34e1f4e48a85be96`, with no typography, no metadata chunks, principal subject inside the 8% margin and the separate stopping/decay detector honestly scoped outside the scene); frontend wiring and desktop UI acceptance for individual courses are tracked separately by the application integration and release checks.

The seven parts have alpha values from 0 to 255, fully transparent outer borders and one connected body each at alpha greater than 180. White, light grey (`#f7f9fa`), dark grey and checkerboard composites showed no visible fringe or background rectangle. The complete slot rectangle has zero alpha. The loaded and empty source in each view have identical alpha channels and differ only at the collar.

Side and top views were compared alongside the project MCA, counter, source and silicon detector. A separate layout check aligned the three side views on a common rail and beam axis. The top detector was also inspected at 10°, 45°, 90° and 135°. These checks cover the exported artwork; live interface and desktop layout checks remain separate.
