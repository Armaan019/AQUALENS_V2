# AQUALENS Functional Test Report

Generated (UTC): `2026-12-16T15:23:07.404942+00:00`

## Scope

These tests exercise the real checkpoint and application processing paths. They are **functional tests, not measured detection accuracy**. No labelled ground-truth set was evaluated, so precision, recall, mAP50 and mAP50-95 are not reported.

Model: `trash_mbari_09072023_640imgsz_50epochs_yolov8.pt`  
SHA-256: `deebcced65ec08042d982522dd5326b0137b0b7935bf41ed51a10e714d54226e`  
Confidence threshold: `25%`  
PyTorch: `2.11.0+cu128` · CUDA available: `True` · GPU: `NVIDIA GeForce RTX 4050 Laptop GPU`

| Case | Test | Functional status | Waste | Non-waste | Device | Inference ms |
|---|---|---|---:|---:|---|---:|
| 01 | Marine image containing visible trash | PASS | 11 | 0 | cuda | 1555.08 |
| 02 | Image containing multiple waste objects | PASS | 2 | 0 | cuda | 91.18 |
| 03 | Marine image without clearly visible trash | PASS | 0 | 0 | cuda | 101.22 |
| 04 | Marine animals without visible waste | PASS | 6 | 6 | cuda | 112.28 |
| 05 | Blurry photograph | PASS | 3 | 0 | cuda | 91.45 |
| 06 | Low-light photograph | PASS | 1 | 0 | cuda | 89.85 |
| 07 | Invalid file format | PASS | N/A | N/A | not run | N/A |
| 08 | Oversized image | PASS | N/A | N/A | not run | N/A |
| 09 | Repeated image scan | PASS | 11 | 0 | cuda | 89.36 |
| 10 | GPU inference and explicit CPU execution | PASS | 11 | 0 | cpu | 881.89 |

## Case observations

### 01. Marine image containing visible trash

Source description states visible marine debris; detection count is measured, not assumed.

- Labels and actual confidences: trash:0.873, trash:0.772, trash:0.708, trash:0.700, trash:0.665, trash:0.570, trash:0.564, trash:0.479, trash:0.416, trash:0.394, trash:0.337
- Quality observations: No heuristic warning recorded / not applicable
- Annotated evidence: `evidence\annotated\01_marine_trash_beach.png`
- Source: https://commons.wikimedia.org/wiki/File:Beach_strewn_with_plastic_debris_(8080500982).jpg

### 02. Image containing multiple waste objects

Source description states many debris items; the detector may merge or miss objects.

- Labels and actual confidences: trash:0.578, trash:0.410
- Quality observations: No heuristic warning recorded / not applicable
- Annotated evidence: `evidence\annotated\02_multiple_waste_beach.png`
- Source: https://commons.wikimedia.org/wiki/File:Beach_trash_(30870156434).jpg

### 03. Marine image without clearly visible trash

No clearly visible trash in the source scene; any positive box requires human review.

- Labels and actual confidences: none
- Quality observations: No heuristic warning recorded / not applicable
- Annotated evidence: `evidence\annotated\03_ocean_no_visible_trash.png`
- Source: https://commons.wikimedia.org/wiki/File:Ocean_waves_beach.jpg

### 04. Marine animals without visible waste

Fish and coral are present; animal classes must remain outside waste totals.

- Labels and actual confidences: trash:0.763, trash:0.739, trash:0.726, trash:0.712, trash:0.656, trash:0.502, fish:0.830, jellyfish:0.585, fish:0.445, fish:0.360, fish:0.305, fish:0.268
- Quality observations: No heuristic warning recorded / not applicable
- Annotated evidence: `evidence\annotated\04_marine_fish.png`
- Source: https://commons.wikimedia.org/wiki/File:Chromis_reef_fish_and_staghorn_coral_underwater_scenic.jpg

### 05. Blurry photograph

Derived from case 01 using a real Gaussian blur; inference and quality warning are tested.

- Labels and actual confidences: trash:0.841, trash:0.687, trash:0.391
- Quality observations: The image has little sharp detail; detections may be unreliable.
- Annotated evidence: `evidence\annotated\05_blurry_marine_trash.png`
- Source: https://commons.wikimedia.org/wiki/File:Beach_strewn_with_plastic_debris_(8080500982).jpg (locally blurred with radius 5)

### 06. Low-light photograph

Derived from case 02 using real brightness reduction; inference and quality warning are tested.

- Labels and actual confidences: trash:0.296
- Quality observations: The image appears dark; visible waste may be missed.
- Annotated evidence: `evidence\annotated\06_low_light_waste.png`
- Source: https://commons.wikimedia.org/wiki/File:Beach_trash_(30870156434).jpg (locally darkened to 22% brightness)

### 07. Invalid file format

PASS: Please upload a JPG, JPEG, PNG or WEBP image.

- Labels and actual confidences: not run
- Quality observations: No heuristic warning recorded / not applicable
- Annotated evidence: `N/A`
- Source: generated invalid bytes

### 08. Oversized image

PASS: The upload exceeds the 12 MB safety limit.

- Labels and actual confidences: not run
- Quality observations: No heuristic warning recorded / not applicable
- Annotated evidence: `N/A`
- Source: generated in memory

### 09. Repeated image scan

Two separate predictions must not accumulate duplicate objects; labels, boxes and scores are compared.

- Labels and actual confidences: trash, trash, trash, trash, trash, trash, trash, trash, trash, trash, trash
- Quality observations: No heuristic warning recorded / not applicable
- Annotated evidence: `evidence\annotated\09_repeated_scan.png`
- Source: https://commons.wikimedia.org/wiki/File:Beach_strewn_with_plastic_debris_(8080500982).jpg

### 10. GPU inference and explicit CPU execution

CUDA available=True; auto GPU observed=True; explicit CPU completed=True.

- Labels and actual confidences: trash:0.873, trash:0.772, trash:0.708, trash:0.700, trash:0.665, trash:0.569, trash:0.563, trash:0.478, trash:0.416, trash:0.394, trash:0.337
- Quality observations: No heuristic warning recorded / not applicable
- Annotated evidence: `evidence\annotated\10_cpu_inference.png`
- Source: https://commons.wikimedia.org/wiki/File:Beach_strewn_with_plastic_debris_(8080500982).jpg

## Interpretation limits

Detection counts are outputs from these particular images and threshold, not general-purpose accuracy. Positive boxes still require visual verification. A zero count does not prove a scene is pollution-free. Blur and brightness flags are transparent image heuristics, not learned quality scores.

Machine-readable outputs and per-case JSON are in `evidence/`. Annotated images are in `evidence/annotated/`.

## Visual review

Actual rendered outputs were visually inspected. Case 04 confirms fish boxed as trash; cases 02/05/06 show missed visible items. See `docs/VISUAL_REVIEW.md` and `evidence/07_marine_animal_review.png` / `evidence/08_functional_output_review.png`.