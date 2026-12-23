# AQUALENS Completion Report

## Project and launch

- **Project folder:** `C:\Users\Armaan\AQUALENS`
- **Windows launcher:** `C:\Users\Armaan\AQUALENS\run.bat`
- **Direct command:** `cd /d C:\Users\Armaan\AQUALENS && .venv\Scripts\python.exe -m streamlit run app.py --server.address localhost --server.port 8501`
- **Local URL:** http://localhost:8501
- **Health endpoint:** http://127.0.0.1:8501/_stcore/health returned `ok` during verification.

## Model and attribution

- **Name:** FathomNet Marine Trash Detector
- **Checkpoint:** `trash_mbari_09072023_640imgsz_50epochs_yolov8.pt`
- **Architecture stated by model card:** Ultralytics YOLOv8x object detector
- **Source:** https://huggingface.co/FathomNet/trash-detector
- **Model-card licence:** CC BY 4.0
- **Size:** 136,708,926 bytes
- **SHA-256:** `deebcced65ec08042d982522dd5326b0137b0b7935bf41ed51a10e714d54226e`
- **Installed Ultralytics licence metadata:** AGPL-3.0; separate from the model licence.

## Runtime

- Windows 11 64-bit
- Python 3.11.18 in `AQUALENS\.venv`
- PyTorch 2.11.0+cu128; CUDA 12.8 runtime
- NVIDIA GeForce RTX 4050 Laptop GPU, 6 GB reported by PyTorch; driver 581.86
- RAM: 16,092 MB total; 6,573 MB available during final environment check
- Disk: 270 GB available on C: during final environment check
- `torch.cuda.is_available()` returned `True`
- Actual functional tests used `cuda`; explicit `cpu` inference also completed successfully.

## Working detection evidence at 25% confidence

| Case | Actual result | Evidence |
|---|---|---|
| Beach with visible debris | 11 trash; 0 non-trash | `evidence/annotated/01_marine_trash_beach.png` |
| Beach with multiple debris items | 2 trash; 0 non-trash | `evidence/annotated/02_multiple_waste_beach.png` |
| Ocean without clearly visible trash | 0 detections | `evidence/annotated/03_ocean_no_visible_trash.png` |
| Reef fish/coral | 6 trash + 6 non-trash context; visual review confirms fish boxed as trash | `evidence/annotated/04_marine_fish.png`; `evidence/07_marine_animal_review.png` |
| Gaussian-blurred beach image | 3 trash | `evidence/annotated/05_blurry_marine_trash.png` |
| Darkened beach image | 1 trash | `evidence/annotated/06_low_light_waste.png` |
| Repeated first scan | Same 11-object signature; no accumulation | `evidence/annotated/09_repeated_scan.png` |
| Explicit CPU first scan | 11 trash; completed on CPU | `evidence/annotated/10_cpu_inference.png` |

The UI screenshot `evidence/02_detection_results.png` records a real uploaded-image scan. `evidence/03_analytics.png` records three actual Plotly charts. `evidence/downloads/` contains the four downloaded and validated export files.

## Test results

- **Application automated suite:** 27 passed (`pytest tests -q`).
- **EDA reproducibility suite:** 5 passed (`python assets/eda/test_eda_taco.py`).
- **Real functional suite:** 10/10 execution checks passed (`python run_functional_tests.py`).
- Covered: visible waste, multiple waste objects, no visible waste, marine animals, blur, low light, invalid format, oversized input, repeated scan and CUDA/CPU execution.
- **Accuracy metrics:** not measured. No suitable labelled ground-truth evaluation set was used; precision, recall, mAP50 and mAP50-95 are not claimed.
- Functional detection counts are outputs on particular images, not general model-accuracy estimates.

## Online deployment

Docker SDK metadata, CPU Dockerfile, cloud requirements and model-download configuration are prepared. Cloud dependency resolution succeeded. Hugging Face `whoami()` returned `LocalTokenNotFoundError`, and Docker is not installed locally. **No public Space was created or verified; no online URL is claimed.** See `DEPLOYMENT.md`.

## Remaining limitations and next work

- The broad `trash` class is not material-specific.
- False positives/negatives remain possible; visual review confirmed fish boxed as trash and dense/blurred/dark scenes showed missed visible items. See `VISUAL_REVIEW.md`.
- Blur, darkness, occlusion, turbidity, geography and camera/domain shift affect performance.
- No microplastic, chemical, toxic, invisible-contaminant or whole-water-body claims are supported.
- A representative labelled evaluation set is needed for precision/recall/mAP and threshold selection.
- Faculty approval and actual team contributions/presentation must be completed by the team, not inferred from the documents.
- Authenticated Docker build/public CPU scan remains pending.

## How to demonstrate

Run `run.bat`, open **Scan & Analyze**, load the first bundled beach image and scan at 25%. Compare original/annotated outputs, open detections, Analytics and Reports & Exports, and download all four formats. Then show the clean-ocean and reef-fish cases to explain no-detection caution, visually confirmed false positives and human verification. Full script: `DEMONSTRATION_GUIDE.md`; panel pitch: `PROJECT_PITCH.md`; viva: `TEAM_AND_VIVA.md`.
