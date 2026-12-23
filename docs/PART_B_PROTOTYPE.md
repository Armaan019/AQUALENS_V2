# Part-B: AI Prototype Development and Demonstration

This document maps the implemented prototype to the eight faculty items. “Prepared” is not used as a synonym for “presented” or “publicly deployed.”

| Faculty item | Implementation and authentic evidence | Status |
|---|---|---|
| **1. Develop the proposed AI solution using appropriate tools.** | Python 3.11, PyTorch 2.11.0+cu128, Ultralytics, OpenCV, Pillow, Streamlit and Plotly. Main files: `app.py`, `detector.py`, `image_processing.py`, `reporting.py`. | **Implemented and locally executed** |
| **2. Implement the selected ML/Generative AI components.** | Supervised object detection with the official FathomNet checkpoint; actual coordinates, labels and confidence; exact trash-only waste partition; CUDA/CPU execution. No unnecessary generative component. | **Implemented and real inference verified** |
| **3. Develop a working prototype using LCNC/Vibe Coding/AI-assisted tools.** | AI-assisted, modular Streamlit prototype with branded UI and working controls. Model caching and current-scan session state are implemented. | **Working local prototype** |
| **4. Integrate data, AI models, and other required components.** | Upload/sample → validation → preprocessing → inference → confidence/class filtering → annotation/counts → report/charts/exports. | **Integrated and browser-tested** |
| **5. Incorporate identified Responsible AI practices.** | Broad-label honesty, no-detection caution, no severity/accuracy invention, human review, local memory processing, file/pixel limits, safe decode handling and attributions. See `RESPONSIBLE_AI.md`. | **Implemented; limitations remain** |
| **6. Test the prototype using suitable test cases.** | 27 passing application tests, five passing EDA tests and ten real functional cases. Real annotations and JSON/CSV logs are in `evidence/`; `TEST_REPORT.md` separates functional success from accuracy. | **Executed; no unmeasured metrics claimed** |
| **7. Demonstrate the working prototype.** | Actual browser upload → CUDA scan → three Plotly charts → four downloads. Home/results/analytics/reports screenshots are saved. Use `DEMONSTRATION_GUIDE.md`. | **Local demonstration flow executed; team panel demo remains** |
| **8. Present the project pitch before the evaluation panel.** | Four-member timed script and BMC quick reference in `PROJECT_PITCH.md`; viva preparation in `TEAM_AND_VIVA.md`. | **Materials prepared; presentation not claimed** |

## Verified development evidence

- Checkpoint loaded as a detection model with the expected 13 names.
- CUDA available on NVIDIA GeForce RTX 4050 Laptop GPU; explicit CPU inference also completed.
- Recorded beach scans returned 11 and 2 trash-class detections at 25% confidence.
- Recorded clean-ocean scan returned 0; this is not a clean-water conclusion.
- Recorded reef-fish scan returned 6 trash-class and 6 non-trash context detections; candidates require human review.
- Four browser downloads were validated: 1280×849 PNG, 11-row CSV, matching JSON and Markdown summary.
- Architecture and state-space HTML were rendered and captured.

## Demonstration boundaries

AQUALENS does not identify microplastics, chemical/toxic contamination or invisible pollutants. It does not classify individual plastic materials, establish water-body-wide pollution, or replace human review. Model confidence is not accuracy or severity. No public Hugging Face URL is claimed because authentication and public verification are pending.
