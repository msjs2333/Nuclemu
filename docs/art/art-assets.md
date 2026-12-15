# Scientific artwork assets

This collection supplies seven physical-theme course covers and a transparent equipment variant. They are review-ready assets. Application bindings are delivered and checked separately from the artwork change.

| File | Role | Dimensions | Transparency |
|---|---|---|---|
| [cover-alpha-energy-loss.webp](../../nuclemu/static/cover-alpha-energy-loss.webp) | α energy-loss course cover | 960 × 600 | Opaque |
| [cover-beta-absorption.webp](../../nuclemu/static/cover-beta-absorption.webp) | β transmission/absorption course cover | 960 × 600 | Opaque |
| [cover-counting-statistics.webp](../../nuclemu/static/cover-counting-statistics.webp) | Radioactive counting statistics | 960 × 600 | Opaque |
| [cover-compton-scattering.webp](../../nuclemu/static/cover-compton-scattering.webp) | Compton scattering | 960 × 600 | Opaque |
| [cover-rutherford-scattering.webp](../../nuclemu/static/cover-rutherford-scattering.webp) | Rutherford scattering in gold | 960 × 600 | Opaque |
| [cover-relativistic-electrons.webp](../../nuclemu/static/cover-relativistic-electrons.webp) | Magnetic deflection of a relativistic electron | 960 × 600 | Opaque |
| [cover-gamma-scintillation.webp](../../nuclemu/static/cover-gamma-scintillation.webp) | Gamma attenuation and scintillation | 960 × 600 | Opaque |
| [rig-counter-dual.webp](../../nuclemu/static/rig-counter-dual.webp) | One counter with A/B windows | 426 × 480 | RGBA |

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

The uneven gaps suggest the unpredictable timing of individual arrivals. With independent events, a constant rate and negligible dead time, counts in equal exposure windows follow a Poisson distribution. See the [Caltech counting statistics lab](https://www.cco.caltech.edu/~derose/labs/exp2.html).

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

## One counter, two windows

The cutout depicts a fictional teaching instrument: one enclosure, one front panel and two equally prominent blank display windows, A at left and B at right. It does not document a commercial model, real-world dimensions, electrical wiring, input topology or implemented control functions. Its unmarked knobs are visual structure. Dynamic readings and operating controls must be supplied by a subsequent interface implementation.

The enclosure, material, corner screws, knobs, vents and shallow top/right camera view follow the project's existing [rig-counter.webp](../../nuclemu/static/rig-counter.webp). The variant is a generated edit of that project asset. The existing file is retained. Do not reuse old display or connection coordinates without checking the new geometry; display inset polygons in the JSON index are conservative artwork regions, not tested text overlays.

Suggested accessible description: “A single light-grey teaching counter with blank A and B display windows.”

## Creation, sources and license scope

The alpha and beta covers and the counter were made with OpenAI's built-in ImageGen tool in November 2026 and exported as lossless WebP with Pillow. The alpha cover was generated and revised; the beta cover used the alpha cover only as a lighting, material and palette reference. The counter was generated and revised using the existing project counter as its visual input. The five additional covers were made in December 2026 with the same built-in tool and exported with Pillow. Their only visual references were the two project covers, which supplied the palette, lighting, material finish and particle conventions. The tool did not supply an exact public model identifier or reproducible seed, so neither is asserted here.

The scientific webpages above were consulted for facts, not used as image inputs. No image or diagram from those sources is reproduced in these assets. The counter's only visual input was the already tracked project counter image.

These additions are supplied under the repository's [GNU GPL version 3 license](../../LICENSE). This note does not claim exclusive human authorship or make a determination about the copyright status of AI-generated content. Retain the repository license and this provenance note when redistributing these files. Other repository assets keep their existing notices; these eight files do not establish provenance for the entire asset collection.

## Checks performed

Decoded exports match the sizes above. All seven covers are opaque. The eight WebP files use lossless encoding and match the byte counts and SHA-256 hashes in the index. None contains an EXIF, XMP or ICC chunk. The counter has alpha values from 0 to 255, all four outer image borders fully transparent, and one connected opaque-body component at alpha greater than 180/255. Four-background composites were visually checked for edge halos and background rectangles.

The alpha cover was inspected at 240 × 150, 320 × 200 and 384 × 240; the four-sphere particle remains distinguishable from the material. The beta cover was inspected at 240 × 150, 306 × 191 and 320 × 200; the aluminium sheets, single-particle symbols and sparser transmitted population remain distinguishable. The counter was inspected at 160 × 180 and 213 × 240; both windows and A/B remain distinguishable. A common-baseline comparison with the existing counter, MCA and detector was inspected for material and camera consistency. These are asset checks, not UI-integration acceptance or an independent scientific approval.

All seven covers were compared in four-column contact sheets at 240 × 150 and 320 × 200. The five new covers keep their principal subjects inside an 8% margin. At the smaller size, the individual arrivals, change in wave spacing, deflected four-sphere cluster, single-electron arc and flash inside the crystal remain distinguishable. Keep the complete 16:10 frames visible. Independent review and desktop integration checks remain open for these additions.
