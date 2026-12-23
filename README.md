---
title: AQUALENS
emoji: 🌊
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
pinned: false
short_description: AI marine waste detection and monitoring with real FathomNet inference
---

# AQUALENS

**AI Marine Waste Detection and Monitoring System** — a working Streamlit prototype that locates visible marine-waste candidates in photographs and turns real FathomNet detections into annotations, counts, analytics, bounded observations and exports.

- **GitHub:** https://github.com/Armaan019/aqualens-ai-marine-waste-detector (private initially)
- **Streamlit Community Cloud:** see `DEPLOYMENT_GUIDE.md` for the verified deployment status and public URL
- **Local URL:** http://localhost:8501
- **Model:** https://huggingface.co/FathomNet/trash-detector

## Launch locally on the existing Windows machine

```bat
C:\Users\Armaan\AQUALENS\run.bat
```

Or:

```bat
cd /d C:\Users\Armaan\AQUALENS
.venv\Scripts\python.exe -m streamlit run app.py --server.address localhost --server.port 8501
```

The existing environment uses Python 3.11.18 and PyTorch 2.11.0+cu128. Auto mode uses the NVIDIA RTX 4050 when available; explicit CPU mode and GPU-error CPU fallback are also supported.

## Core functionality

- Drag-and-drop JPG, JPEG, PNG and WEBP uploads plus attributable sample images.
- Actual FathomNet/Ultralytics inference at **640 px**, **NMS IoU 0.70**, with real boxes and confidence scores.
- Only exact `trash` labels count as waste. Animals, plants, shells and ROV detections remain separate context.
- Predictions below 50% are visibly marked **LOW**/amber; this marker is independent of the selected inference threshold.
- EXIF/RGB processing, size limits, blur/dark/overexposure/small-image warnings, and optional clearly labelled experimental CLAHE.
- Original/annotated comparison, per-object records, category counts and image-quality warnings.
- Plotly category, confidence and image-region charts derived only from the current scan.
- PNG, CSV, JSON and Markdown exports.
- No external generative-AI key or Streamlit secret is required.

## Model and automatic download

- Repository: https://huggingface.co/FathomNet/trash-detector
- Checkpoint: `trash_mbari_09072023_640imgsz_50epochs_yolov8.pt`
- Architecture stated by the model card: Ultralytics YOLOv8x
- Model-card licence: **CC BY 4.0**
- SHA-256: `deebcced65ec08042d982522dd5326b0137b0b7935bf41ed51a10e714d54226e`
- Classes: `trash`, `eel`, `rov`, `starfish`, `fish`, `crab`, `plant`, `animal_misc`, `shells`, `bird`, `shark`, `jellyfish`, `ray`

`ensure_model_checkpoint()` runs at application startup. If the checkpoint is absent, the app downloads it from the public Hugging Face repository and verifies its SHA-256 before inference. The model is cached and is not committed to GitHub. A public repository download needs no token; no secret is stored in source.

The installed Ultralytics package declares **AGPL-3.0**, separate from the checkpoint licence. See `LICENSE.md` and `NOTICE.md`.

## Dependency profiles

### Streamlit Community Cloud / CPU

Root `requirements.txt` and `requirements-cloud.txt` pin **CPU-only** PyTorch wheels using the official CPU index. `packages.txt` supplies the two system libraries required by the selected OpenCV wheel. No local NVIDIA GPU is assumed.

```bat
py -3.11 -m venv .venv-cloud
.venv-cloud\Scripts\python.exe -m pip install -r requirements.txt
.venv-cloud\Scripts\python.exe -m streamlit run app.py --server.port 8502
```

### Local NVIDIA / CUDA development

`requirements-local.txt` preserves the CUDA 12.8 wheels and pytest.

```bat
py -3.11 -m venv .venv
.venv\Scripts\python.exe -m pip install --upgrade pip
.venv\Scripts\python.exe -m pip install -r requirements-local.txt
.venv\Scripts\python.exe download_model.py
run.bat
```

Do not replace `requirements-local.txt` with the cloud file on the GPU development machine.

## Verification commands

```bat
.venv\Scripts\python.exe -m pytest tests -q
.venv\Scripts\python.exe assets\eda\test_eda_taco.py
.venv\Scripts\python.exe run_functional_tests.py
.venv-cloud\Scripts\python.exe evaluate_taco_samples.py
.venv-cloud\Scripts\python.exe cloud_benchmark.py
```

Current independently rerun results:

- **35 application tests passed**
- **5 EDA reproducibility tests passed**
- **10/10 real functional cases passed**
- Fresh CPU-only model download and checksum verification passed
- Latest uncontended CPU-only repeat inference averaged **7082.43 ms** over three measured runs on this machine; hosted timing will differ
- Small four-image labelled evaluation: micro precision **0.8000**, micro recall **0.4444**, at fixed 25% confidence and IoU 0.50 matching

The labelled sample is tiny and non-representative. The model card lists TACO among its training sources, so these samples may overlap training data and cannot establish independent generalisation. They are not mAP or whole-model/marine-domain accuracy. See `docs/LABELLED_EVALUATION.md`.

## Streamlit Community Cloud deployment

1. Use repository `Armaan019/aqualens-ai-marine-waste-detector`, branch `main`, entry point `app.py`.
2. Select Python **3.11** in the deployment settings if a version choice is offered.
3. Keep root `requirements.txt` and `packages.txt` in the repository.
4. No Streamlit secrets are needed.
5. Use the desired available `.streamlit.app` subdomain; do not infer it before the platform confirms it.
6. Wait for the actual build, then test a real upload, inference, analytics and every export without signing in.

Exact operational steps, current status and hosted evidence are in `DEPLOYMENT_GUIDE.md` and `CLOUD_TEST_REPORT.md`. Docker is **not** required for Community Cloud.

## Hugging Face Docker fallback

The existing Docker configuration remains available:

- Docker SDK metadata is preserved above with `app_port: 7860`.
- The Dockerfile installs CPU dependencies and verifies/downloads the checkpoint during build.
- No paid plan or subscription should be activated without user approval.
- A working Streamlit Community Cloud deployment takes priority over this fallback.

## Privacy and security

Uploads are processed in memory by application code and are not intentionally written to disk or sent to an external multimodal/chat API. Validation enforces a 12 MB file limit, 50-megapixel Pillow limit, extension and decoded-format allowlists, and controlled errors. Ultralytics' optional HEIF auto-install path is bypassed for untrusted input. Do not upload sensitive images to a public deployment.

Model weights are downloaded from FathomNet; this is a model retrieval request, not transmission of the uploaded photograph. Local environments, raw research caches, model binaries, `.env`, secrets, temporary uploads and unnecessary outputs are excluded from Git.

## Project map

| Path | Purpose |
|---|---|
| `app.py` | Streamlit UI, startup model retrieval, scan state, analytics and downloads |
| `detector.py` | Cached model loading, explicit NMS, device/fallback and waste separation |
| `image_processing.py` | Secure validation, quality warnings, optional CLAHE and annotation |
| `reporting.py` | Inference-grounded observations and exports |
| `download_model.py` | Hugging Face download plus SHA-256 verification |
| `evaluation.py` | IoU matching and precision/recall primitives |
| `evaluate_taco_samples.py` | Small real labelled evaluation with limitations |
| `cloud_benchmark.py` | CPU-only dependency/download/inference benchmark |
| `tests/` | Unit, integration, regression and Streamlit AppTest tests |
| `docs/` | Rubric, EDA, Responsible AI, architecture, test and presentation documents |
| `evidence/` | Authentic application/test outputs retained for demonstration |
| `samples/` | Attributable functional-test images |
| `DEMO_BACKUP/` | Local-only backup demonstration package |

## Academic and demonstration material

`docs/README.md` indexes Part-A, Part-B, PEAS, state space, EDA, Responsible AI, architecture/BMC, contribution plan, pitch and viva notes. `DEMONSTRATION_GUIDE.md` documents the live demo. No student names, faculty approval, partnerships or individual contributions are invented.

## Limitations

The broad `trash` label is not a verified bottle/bag/material subclass. Confidence is not accuracy or severity. Fish can be false positives; dense scenes, blur and darkness can produce misses. Zero detections does not prove clean water. Ordinary photographs cannot establish microplastics, chemical/toxic contamination, invisible pollutants or water-body-wide condition. Human verification is required.
