# Datasets and Executed EDA — AQUALENS

## Scope

The initial application uses a pretrained model and does not require a multi-gigabyte training-set download. This document separates:

1. dataset/model facts from official sources;
2. a real, small EDA computed from an official 2.99 MB annotation JSON;
3. visual inspection of four representative images;
4. AQUALENS functional-test photographs, which are **not** labelled accuracy data.

No precision, recall or mAP is inferred from this EDA.

## 1. Dataset and model review

| Resource | Source and modality | Annotation / classes | Licence | Relevance and limitations |
|---|---|---|---|---|
| **FathomNet Marine Trash Detector** | Official model card and MBARI/FathomNet ecosystem.[1][9] | Ultralytics YOLOv8x object detector with 13 classes: `trash`, `eel`, `rov`, `starfish`, `fish`, `crab`, `plant`, `animal_misc`, `shells`, `bird`, `shark`, `jellyfish`, `ray`. The card lists multiple training-data sources rather than one homogeneous dataset.[1] | Model card declares **CC BY 4.0**.[1] | Directly supplies the prototype checkpoint. Domain shifts related to camera platform, parameters, illumination and deployment environment are expected; the card has no published metrics section completed.[1] |
| **TrashCan 1.0** | 7,212 annotated underwater images sourced from JAMSTEC J-EDI ROV video imagery, largely from the sea of Japan.[2] | Instance-segmentation bitmap masks. TrashCan-Material and TrashCan-Instance provide different class configurations, with trash, ROV, biological and unknown distinctions plus material/instance tags.[2] | Official repository states free academic teaching/research use; commercial use requires JAMSTEC permission. Attribution is required.[2] | Marine-specific and useful for future labelled evaluation. It is not a drop-in accuracy set for this application without an explicit class mapping and evaluation protocol. The full image archive was not downloaded. |
| **SeaClear Marine Debris Detection & Segmentation Dataset** | 8,610 shallow-water images captured by ROVs at sites in Croatia and France; all resized to 1920×1080.[3] | COCO JSON annotations for detection and instance segmentation, with 40 categories covering litter, animals, plants and robot parts. Images are grouped by site-camera pair.[3] | **CC BY 4.0** in official metadata and repository citation.[3][4] | Strong candidate for future marine-domain evaluation and class-mapping work. Site/camera variation and different category semantics must be handled; no full dataset was downloaded for the initial build. |
| **TACO — Trash Annotations in Context** | Waste-in-the-wild photographs from diverse environments including woods, roads and beaches; not exclusively marine.[5][6] | Manually segmented objects using a hierarchical taxonomy and COCO-style annotations, with scene/background metadata.[5][6] | TACO states annotations are **CC BY 4.0**. Individual images can have different public licences; a missing image-licence entry defaults to CC BY 4.0 under its terms.[5] The repository’s software LICENSE is **MIT**, which does not replace image/annotation licences.[8] | Useful for broad litter taxonomy, class imbalance and scene-context study. Material categories in TACO must not be mapped silently onto FathomNet’s single broad `trash` output. |

### Dataset-format implications

- COCO bounding boxes can support object-detection evaluation after class mapping; segmentation masks/polygons require the appropriate conversion and evaluation choices.
- Source image modality is ordinary visible RGB photography in the reviewed resources; AQUALENS does not claim sonar, hyperspectral, chemical or microplastic perception.
- Dataset licences are resource-specific. Model, software, annotation and individual-image terms must be tracked separately.

## 2. Executed TACO EDA

### Input actually retrieved

The official file `data/annotations.json` was downloaded from the TACO repository.[7]

- **Downloaded size:** 2,988,946 bytes
- **SHA-256:** `812c2e3f0d336b437f276597715de2abb08bb8a641599c45f593d233ec66457b`
- **Official repository tree SHA recorded:** `70479ad9adc3da971a8ae75ac97eb1026910eec7`
- **Local source:** `docs/sources/taco_annotations.json`
- **Full image archive downloaded:** no
- **Representative images downloaded:** four, selected deterministically by resolution quantiles

### Reproduction

From the project root:

```bat
.venv\Scripts\python.exe eda_taco.py --download-samples 4
.venv\Scripts\python.exe assets\eda\test_eda_taco.py
```

The EDA script completed with `PASS`; all five EDA tests passed. Machine-readable results are in `assets/eda/taco/`, and `verification.json` confirms reference integrity, class-count reconciliation, image-count reconciliation and positive dimensions. Duplicate annotation IDs are audited rather than silently removed.

### Dataset totals computed from the JSON

| Measure | Computed value |
|---|---:|
| Images | **1,500** |
| Object annotations | **4,784** |
| Categories | **60** |
| Images without object annotations | **0** |
| Scene categories declared | **7** |
| Scene-annotation records | **4,296** |
| Unique image resolutions | **54** |

These values describe the downloaded official JSON version, not every current or unofficial TACO version.

## 3. Class distribution and imbalance

The script counts every annotation row and includes zero-annotation categories.

| Rank | Category | Annotations | Share of all annotations |
|---:|---|---:|---:|
| 1 | Cigarette | 667 | 13.94% |
| 2 | Unlabeled litter | 517 | 10.81% |
| 3 | Plastic film | 451 | 9.43% |
| 4 | Clear plastic bottle | 285 | 5.96% |
| 5 | Other plastic | 273 | 5.71% |
| 6 | Other plastic wrapper | 260 | 5.43% |
| 7 | Drink can | 229 | 4.79% |
| 8 | Plastic bottle cap | 209 | 4.37% |
| 9 | Plastic straw | 157 | 3.28% |
| 10 | Broken glass | 138 | 2.88% |

- **Positive categories:** 59; **zero-annotation categories:** 1 (`Plastified paper bag`).
- **Largest positive class:** 667 annotations; **smallest positive class:** 1.
- **Largest/smallest positive ratio:** **667:1**.
- The most frequent supercategory is `Plastic bag & wrapper` with 850 annotations (17.77%), followed by `Cigarette` with 667 (13.94%).

This is substantial imbalance. A future training/evaluation pipeline should report per-class results and consider class mapping, grouping, weighting or resampling rather than relying on an overall count. The EDA does not claim that any particular balancing method will improve the selected pretrained model.

**Chart:** `assets/eda/taco/class_annotations.svg` and rendered `class_annotations.png`.  
**Data:** `class_counts.csv` and `supercategory_counts.csv`.

## 4. Resolution and image-metadata EDA

| Measure | Width | Height |
|---|---:|---:|
| Minimum | 842 | 474 |
| Median | 2,448 | 3,264 |
| Mean | 2,824.88 | 3,222.83 |
| Maximum | 6,000 | 5,312 |

- Resolution range: **0.39911–24.0 megapixels**.
- Median image area: **7.99027 megapixels**.
- The distribution is not one fixed camera size, even though other reviewed datasets may standardise resolution.

**Chart:** `assets/eda/taco/resolution_scatter.svg` and rendered `resolution_scatter.png`.  
**Data:** `image_resolutions.csv` and `annotation_metrics.csv`.

## 5. Scene and licence distributions

### Scene/background references

The most frequent scene references were Vegetation (2,123), Sand/Dirt/Pebbles (1,809), Pavement (1,260), Water (390), Indoor/Man-made (223), Clean (37) and Trash (29). These are scene-annotation references, not necessarily mutually exclusive image counts.

The file also contains **114 references to background ID 7**, while the declared mapping contains IDs 0–6. The EDA preserves the unresolved label as `7` and records it as a metadata-quality limitation.

### Literal image-licence entries

| Entry / rule applied by the EDA | Images |
|---|---:|
| Missing licence → `CC BY 4.0 (TACO default)` | 715 |
| `ODBL (c) OpenLitterMap & Contributors` | 466 |
| Literal `CC` | 319 |

This confirms why per-image licence review matters. In particular, the literal `CC` entry is not expanded into an invented licence name. TACO’s official terms, original URL and per-image entry must be reviewed before redistributing a particular image.[5]

**Data:** `scene_counts.csv` and `image_license_counts.csv`.

## 6. Data-quality findings

Two annotation IDs occur twice with conflicting content:

| ID | Image IDs | Category IDs | Identical rows? |
|---:|---|---|---|
| 309 | 93, 101 | 59, 5 | No |
| 4040 | 1281, 1300 | 59, 58 | No |

There are therefore **4,784 annotation rows but 4,782 unique IDs**. All rows are retained in class counts. The IDs are flagged for future cleaning rather than silently deduplicated, which would change the data without a documented rule.

**Data:** `duplicate_annotation_ids.csv` and `summary.json`.

## 7. Representative-image inspection

Four resolution-quantile samples were downloaded and their JPEG headers validated. `representative_samples.html` presents them together; `representative_samples.png` is the authentic rendered contact sheet.

| Image | Visual inspection | Relevance |
|---|---|---|
| **71 — batch_1/000093.JPG** | A small cup/container on an indoor wooden floor, with substantial empty background. | Indoor context and small-object scale differ from underwater scenes. |
| **948 — batch_4/000082.JPG** | A sandy beach with small, low-contrast debris among footprints and texture. | Relevant to coastal imagery, camouflage and small-object difficulty. |
| **1285 — batch_7/000127.JPG** | Dense natural wood/leaf debris with small coloured objects and heavy visual clutter. | Natural backgrounds can resemble waste and complicate separation. |
| **568 — batch_14/000067.jpg** | A crushed bottle-like object in dry vegetation. | Shows another background and object appearance; EXIF orientation must be handled correctly. |

For image 568, Pillow reported a 4032×3024 raw image with **EXIF orientation 6**; the browser displayed a 3024×4032 natural orientation. This is a concrete reason for AQUALENS’s EXIF transpose step. See `orientation_check.csv` and `sample_sources.csv` for the actual values and original URLs.

These observations are qualitative inspection, not newly assigned ground-truth labels.

## 8. Feature-engineering implications for YOLO

1. **Preserve orientation:** apply EXIF transpose before inference so boxes align with the displayed image.
2. **Use RGB consistently:** avoid channel/order mistakes between Pillow, OpenCV and the detector.
3. **Resize deliberately:** model-specific 640 px letterboxing is handled by Ultralytics; very large uploads are bounded before inference to control memory.
4. **Do not hand-invent visual features:** learned convolutional features come from the pretrained network. Brightness/detail values in AQUALENS are quality warnings, not substitute waste features.
5. **Map classes explicitly:** detailed TACO categories and other dataset taxonomies cannot be assumed equivalent to FathomNet’s broad `trash` class.
6. **Account for imbalance and domain shift:** report per-class behaviour in future evaluation and include marine animals, plants, ROV parts and cluttered natural backgrounds.
7. **Clean data transparently:** duplicate/conflicting IDs and unresolved scene references need documented decisions, not silent removal.

## 9. Separation from application test images

AQUALENS functional tests use attributable Wikimedia Commons beach/ocean/reef photographs and two local transformations (Gaussian blur and brightness reduction). Their sources and licences are in `samples/SOURCES.md`. They are used to test the real application path and inspect outputs, **not** to calculate dataset accuracy.

The application charts in `app.py` are generated from the current model inference only. The EDA charts in `assets/eda/taco/` are generated from the TACO annotation JSON only. The two are intentionally separate.

## Sources

[1] https://huggingface.co/FathomNet/trash-detector — FathomNet Marine Trash Detector model card
[2] https://conservancy.umn.edu/handle/11299/214865 — TrashCan 1.0 — University of Minnesota DRUM
[3] https://data.4tu.nl/v3/datasets/4f1dff25-e157-4399-a5d4-478055461689/versions/1/ro-crate-metadata.json — SeaClear dataset RO-Crate metadata
[4] https://github.com/adjuras/seaclear-dataset — Official SeaClear dataset repository
[5] http://tacodataset.org — TACO official dataset site and licensing terms
[6] https://github.com/pedropro/TACO — TACO official GitHub repository
[7] https://raw.githubusercontent.com/pedropro/TACO/master/data/annotations.json — TACO official COCO annotations used in this EDA
[8] https://github.com/pedropro/TACO/blob/master/LICENSE — TACO repository MIT software licence
[9] https://fathomnet.org — FathomNet official website
