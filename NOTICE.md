# Attribution and provenance

AQUALENS — AI Marine Waste Detection and Monitoring System.

## Model

FathomNet Marine Trash Detector, trained by researchers at the Monterey Bay Aquarium Research Institute (MBARI).

- Repository: https://huggingface.co/FathomNet/trash-detector
- Checkpoint: `trash_mbari_09072023_640imgsz_50epochs_yolov8.pt`
- Model-card licence: CC BY 4.0
- SHA-256: `deebcced65ec08042d982522dd5326b0137b0b7935bf41ed51a10e714d54226e`

The checkpoint is downloaded at startup when absent and is not committed to GitHub.

## Test images and datasets

Bundled photograph creators, original source pages, licences and local transformations are documented in `samples/SOURCES.md`. Annotated images are model-derived adaptations; retain the original image attribution and licence when sharing them.

Dataset/model research citations are listed in `docs/DATASETS_AND_EDA.md`. TACO evaluation images and raw annotation caches are not redistributed in the Git repository because individual image terms vary. `eda_taco.py` and `evaluate_taco_samples.py` document reproducible processing.

## No unsupported endorsements

Attribution does not imply that MBARI, FathomNet, Wikimedia contributors, dataset creators or package maintainers endorse AQUALENS. Faculty approval, student names, partnerships and individual contributions are not invented.
