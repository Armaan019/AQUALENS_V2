# Limited Labelled Evaluation — TACO Samples

## Protocol

Four official TACO images with COCO ground-truth boxes were evaluated on CPU at fixed **25% confidence**. Ultralytics NMS IoU is **0.70**. A prediction is matched to a ground-truth box at **IoU ≥ 0.50** using one-to-one greedy best-IoU matching.

All non-crowd TACO litter categories are mapped to ground-truth waste. Only FathomNet's exact `trash` predictions are evaluated as waste. This mapping does not create material-specific predictions.

**Limitations:** four deterministic resolution-quantile samples are a tiny, non-representative dataset. The FathomNet model card lists TACO among its training sources, so these samples may overlap model training data and cannot measure independent generalisation. They do not support a general accuracy claim, marine-animal evaluation, or robust threshold tuning. mAP50 and mAP50-95 are not reported.

| Image | Ground truth | Predictions | TP | FP | FN | Precision | Recall |
|---|---:|---:|---:|---:|---:|---:|---:|
| 71 | 1 | 1 | 1 | 0 | 0 | 1.0000 | 1.0000 |
| 948 | 2 | 2 | 1 | 1 | 1 | 0.5000 | 0.5000 |
| 1285 | 3 | 1 | 1 | 0 | 2 | 1.0000 | 0.3333 |
| 568 | 3 | 1 | 1 | 0 | 2 | 1.0000 | 0.3333 |

## Micro totals (not mAP)

- TP: **4**; FP: **1**; FN: **5**
- Micro precision: **0.8000**
- Micro recall: **0.4444**

Micro precision/recall aggregate TP/FP/FN across these four images only. They are not mAP and must not be presented as whole-model or marine-domain accuracy.

Side-by-side ground-truth/prediction images are in `assets/evaluation/`. Machine-readable values are in `labelled_evaluation.json` and `per_image_metrics.csv`.