# Visual Review of Actual Annotated Outputs

## Scope and method

The rendered PNGs produced by `run_functional_tests.py` were opened and visually inspected. The beach UI result was inspected in `evidence/02_detection_results.png`; the marine-animal case is captured in `evidence/07_marine_animal_review.png`; cases 02/03/05/06 are shown in `evidence/08_functional_output_review.png`.

This is qualitative review, not exhaustive ground-truth annotation. It does not produce precision, recall or mAP. “Missed visible items” below refers to objects a reviewer can see in these photographs but which are not boxed; it is not a complete count of all waste in each scene.

## Observations

| Case | Visual evidence | Responsible interpretation |
|---|---|---|
| **01 — beach with visible debris** | Multiple coral-coloured boxes and confidence labels are visible around debris-like objects. The browser screenshot confirms original/annotated comparison and edge-safe labels. | Real detections are present, but the 11 boxes are not asserted to be the total number of waste items in the photograph. |
| **02 — dense multiple-debris beach** | Two boxes are visible, while the source image visibly contains many additional unboxed debris items. | The model undercounts visible debris in this dense scene. The value 2 is a detector output, not ground-truth abundance. |
| **03 — ocean/coastal scene** | No boxes are drawn on the coastal water/cliff image. | This is consistent with the test’s no-clearly-visible-trash intention, but it is not proof of clean water or absence of small/submerged waste. |
| **04 — reef fish and coral** | Several `TRASH` boxes visibly surround fish. Non-waste labels are also imperfect: for example, a fish is labelled `JELLYFISH`, although it remains outside the waste count. | **Actual false positives are confirmed.** Keeping non-trash classes separate is necessary but insufficient; a `trash` box still needs human verification. Other-class labels are not guaranteed species classifications either. |
| **05 — Gaussian-blurred beach** | Three boxes remain visible around candidate debris; other blurred coloured objects are unboxed. | Blur reduces the returned detections and makes visual verification harder. The quality warning is appropriate, but it is not an accuracy score. |
| **06 — low-light beach** | One approximately 30%-confidence box is shown, while many dark but visible debris items remain unboxed. | Low light substantially limits perception. One detection is not a meaningful measure of the total debris visible in the image. |
| **09 / 10 — repeat and CPU** | Repeat output remains at 11 detections; the explicit CPU output also shows 11. Numerical signatures are recorded in the functional logs. | This verifies repeat/cache behaviour and hardware execution paths, not general accuracy. |

## Annotation usability

- Bounding boxes and confidence labels are visible in the reviewed images.
- Right-edge labels were initially clipped in the UI screenshot. A regression test was added and the placement logic now shifts labels inside the image; regenerated evidence uses the corrected layout.
- Marine-life context labels explicitly include `NOT WASTE` when context display is enabled.
- No synthetic boxes were added to improve the appearance of results.

## Consequence for demonstration and future evaluation

The panel demonstration should show both a useful beach detection and case 04. It should not hide dense-scene undercounting or low-light misses. A future evaluation needs reviewer-verified boxes, a documented class mapping and an appropriate labelled test set before reporting precision, recall, mAP50 or mAP50-95. Reviewer corrections can then support threshold selection and possible fine-tuning.
