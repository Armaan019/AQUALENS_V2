# AQUALENS Demonstration Guide

## 1. Preflight checklist

- [ ] Faculty problem-statement approval has been addressed honestly; do not claim it if pending.
- [ ] Model file exists at `models/trash_mbari_09072023_640imgsz_50epochs_yolov8.pt`.
- [ ] The app starts without a traceback.
- [ ] Browser opens `http://localhost:8501`.
- [ ] Sidebar shows the intended confidence threshold and device.
- [ ] Bundled sample images are present.
- [ ] `docs/TEST_REPORT.md` and `evidence/` are available for questions.
- [ ] Team members use their real names and can explain their actual contributions.

Optional verification immediately before the panel:

```bat
cd /d C:\Users\Armaan\AQUALENS
.venv\Scripts\python.exe -m pytest tests -q
```

Current recorded results: **27 application tests passed** and **5 EDA tests passed** (`python assets/eda/test_eda_taco.py`). The ten-case real-image functional suite also passed; its individual detection outputs are documented separately.

## 2. Launch

Double-click:

```bat
C:\Users\Armaan\AQUALENS\run.bat
```

Or use:

```bat
cd /d C:\Users\Armaan\AQUALENS
.venv\Scripts\python.exe -m streamlit run app.py --server.address localhost --server.port 8501
```

Open **http://localhost:8501**. Keep the terminal open while demonstrating.

## 3. Recommended live sequence (8–10 minutes)

### A. Overview — 45 seconds

1. Show AQUALENS branding and the four-step workflow.
2. State the focused problem: first-pass review of visible marine-waste candidates.
3. State the boundary: prototype monitoring aid, not water-quality certification.

### B. Real image scan — 2 minutes

1. Select **Start an image scan**.
2. Either drag a JPG/JPEG/PNG/WEBP file into the uploader or choose **Beach strewn with plastic debris** from the bundled samples and select **Load selected sample**.
3. Show the preflight format, dimensions, file size and quality heuristics.
4. Keep confidence at **0.25** for comparability with the recorded evidence.
5. Select **Scan image** and wait for the real inference-complete message.
6. Point out the execution device and inference time; these are measured for that run.

Recorded local reference at 25%: **11 waste detections** on `marine_trash_beach.jpg`. Small timing/score differences across runs or devices do not justify hard-coding the display.

### C. Results and explanation — 90 seconds

1. Compare original and annotated images.
2. Open **Individual detections and category counts**.
3. Show actual coordinates, confidence percentages and `counted_as_waste`.
4. Explain that non-trash detections are context only.
5. Read the bounded environmental observation: locations and scores come from the boxes; no material subclass or severity is inferred.

### D. Analytics — 45 seconds

1. Select **Analytics**.
2. Show category-wise count, confidence histogram and region distribution.
3. Explain that all three charts describe only the current image.
4. Explain why one broad `trash` category is more honest than invented bottle/bag categories.

### E. Exports — 45 seconds

1. Select **Reports & Exports**.
2. Download the annotated PNG, detection CSV, scan JSON and Markdown summary.
3. Open CSV/JSON to show the same actual count and coordinates.
4. State that all four download formats were tested in the browser and parsed/validated.

### F. Limitations and settings — 90 seconds

1. Scan `ocean_no_visible_trash.jpg`; the recorded run returned 0 detections. Emphasise: **not proof of clean water**.
2. Scan `marine_fish.jpg` with **Show non-waste detections as context** enabled. The recorded run returned 6 trash-class and 6 non-trash context detections. Do not call the trash boxes confirmed waste; visual review confirmed fish boxed as trash, so use the case to discuss actual false positives, domain shift and human review.
3. Open **Settings & Ethics** and show model source, licence, device and Responsible AI controls.
4. Optionally change device to **CPU only** and run a fresh scan. Explicit CPU execution was verified; inference is slower than GPU.

## 4. Backup evidence if live inference is interrupted

Use these only with an explicit statement that they are recorded evidence, not a live scan:

- `evidence/01_home_dashboard.png` — live home dashboard
- `evidence/02_detection_results.png` — real uploaded-image result
- `evidence/03_analytics.png` — three real Plotly charts
- `evidence/04_reports_exports.png` — report/download interface
- `evidence/05_architecture.png` — system architecture
- `evidence/06_state_space.png` — state-space representation
- `evidence/annotated/` — ten-case model outputs
- `evidence/downloads/` — four validated files downloaded from the app
- `docs/TEST_REPORT.md` — actual case counts, scores, devices and limitations

## 5. Suggested explanation while showing the code

- `detector.py`: cached checkpoint, threshold, CUDA/CPU selection and exact trash partition.
- `image_processing.py`: decoded-format allowlist, 12 MB/50 MP controls, resize, quality warnings and edge-safe labels.
- `reporting.py`: confidence/location descriptions and structured exports; no invented severity.
- `app.py`: Streamlit navigation, preflight, current-scan session state, charts and downloads.
- `run_functional_tests.py`: reproducible real-image cases and evidence generation.

## 6. Questions the panel may ask

- **Why not A*?** There is no route or path cost; this is object detection plus deterministic state transitions.
- **Why no accuracy number?** A labelled evaluation set and protocol are required. Functional success is not model accuracy.
- **Why one waste category?** That is what the selected checkpoint supports. Material subclasses would need separate verification.
- **Why did an animal scene produce trash candidates?** The model can produce false positives under domain shift. Human inspection and local evaluation are necessary.
- **Can it find microplastics or chemicals?** No. Ordinary visible-object detection cannot support those claims.
- **Is it online?** Docker deployment is prepared, but no authenticated public Space/verified URL is claimed.
- **What did each student do?** Answer from the truthful completed contribution record, not the assignment plan alone.

## 7. After the demonstration

- Record questions and corrections.
- Complete the actual four-member contribution table.
- Preserve any newly generated evidence separately from the recorded baseline.
- If faculty requires changes, update the approved problem/design documents before expanding scope.
- For public deployment, authenticate, build the Docker Space and verify its public URL and a real CPU scan before reporting success.
