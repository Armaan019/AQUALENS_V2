# Part-A: AI Solution Planning and Design

**Project:** AQUALENS — AI Marine Waste Detection and Monitoring System  
**Domain:** Environment and Sustainability / SDG-aligned AI  
**Status note:** This is the planning and design document for the implemented prototype. It does not claim faculty approval. The supplied guideline requires faculty approval of the problem statement before Part-A; that approval is **not confirmed here**.

> **Rubric numbering:** The faculty screenshot contains two items numbered **6**: “Perform EDA…” and “Select appropriate…”. Both are retained below as **6A** and **6B** solely to make cross-referencing clear. The remaining numbers are unchanged.

## 1. Identify a real-world engineering, societal, or SDG-aligned problem

Visible debris in oceans, rivers, lakes, coastal areas and underwater habitats is an environmental monitoring problem. Field teams and researchers can collect large numbers of photographs, but manually inspecting every image for possible waste is repetitive and time-consuming. A first-pass computer-vision tool can help a reviewer find candidate objects and produce consistent records.

**Target users and community:** student researchers, environmental clubs, cleanup coordinators, marine researchers and educators who need to review visible objects in field photographs.

**SDG alignment:** the project is most directly aligned with **SDG 14: Life Below Water**. It also supports environmental education and responsible monitoring. The application does not claim to measure achievement of an SDG indicator.

**Engineering opportunity:** pretrained object detection can locate candidate waste objects in images and return bounding boxes, class labels and confidence scores. The engineering problem is to integrate that model into a reliable, inspectable and safe workflow rather than to train a new network without adequate data or time.

## 2. Define the problem statement, objectives, and proposed AI-based solution

### Problem statement

How might we assist people reviewing photographs of marine and coastal environments by locating visible objects that a pretrained detector assigns to its broad `trash` class, while keeping other marine classes separate and presenting the results with clear uncertainty and exportable evidence?

### Objectives

1. Accept and validate common photographic formats.
2. Run real pretrained object-detection inference on the uploaded image.
3. Display actual bounding boxes, labels and confidence scores.
4. Count only exact `trash` detections as waste; never add animals, plants or ROV classes to waste totals.
5. Present original/annotated comparisons, individual detections and category counts.
6. Visualise category, confidence and image-region distributions from the current inference result.
7. Generate bounded environmental observations and PNG/CSV/JSON/Markdown exports.
8. Support GPU execution with CPU fallback and prepare a CPU Docker deployment.
9. Demonstrate Responsible AI through transparent limitations, privacy controls and human verification.

### Proposed AI-based solution

A Streamlit application integrates a FathomNet marine-trash checkpoint with image validation, preprocessing, detection, class filtering, annotation, deterministic report generation and exports. The learned component is supervised object detection; the surrounding agent workflow is deterministic and inspectable. No generative model is needed for the core application, and no API key is required.

### Expected demonstrable outcomes

- A working scan on a real marine-waste photograph.
- Real boxes and confidence values rather than hard-coded demonstration objects.
- A no-detection result that is not misreported as proof of a clean environment.
- Separate waste and non-waste context records.
- Repeatable functional tests and authentic screenshots.
- No accuracy claim without labelled ground-truth evaluation.

## 3. Apply PEAS Framework and define the intelligent agent

### Intelligent-agent description

AQUALENS is a **learning-based visual perception agent with goal-directed processing**. Its learned perception comes from a pretrained neural detector. Its goal is to identify visible marine-waste candidates in an uploaded photograph. Its internal processing includes validation, RGB conversion, resizing, learned feature extraction and object detection. Its actions are annotations, counts, tables, charts, observations and downloadable records.

### PEAS

| Element | AQUALENS definition |
|---|---|
| **Performance measure** | Correct localisation and labelling of visible waste when judged against suitable labelled ground truth; separation of non-waste classes; valid coordinates and exports; successful completion across supported/invalid inputs; runtime reliability. Model confidence alone is not a performance measure. |
| **Environment** | Uploaded photographs of oceans, rivers, lakes, beaches and underwater habitats; variable lighting, blur, turbidity, occlusion, cameras, geography and object appearance; local Windows runtime and optional CPU Docker host. |
| **Actuators** | Annotated image renderer, waste/context counters, tables, Plotly charts, deterministic environmental report, PNG/CSV/JSON/Markdown download generators, warnings and settings display. |
| **Sensors** | Uploaded JPG/JPEG/PNG/WEBP bytes, bundled test-image bytes, image metadata, confidence threshold and device selection. The model’s internal representation is not an additional physical sensor. |

### Agent boundaries

The agent does not navigate a physical environment, control a cleanup robot, certify water quality or make unsupervised environmental decisions. Human review is a required downstream step.

## 4. Represent the problem using state-space representation and appropriate search strategies

### State space

| State | Meaning | Main transition |
|---|---|---|
| **S0 — Waiting for image** | No input selected. | Image selected → S1. |
| **S1 — Image uploaded** | Bytes and filename are available. | Validation succeeds → S2; failure → controlled error and S0/S1 with message. |
| **S2 — Image validated** | Size, extension and decoded format are accepted. | EXIF/RGB conversion, resize and quality checks → S3. |
| **S3 — Image preprocessed** | RGB image is ready for the detector. | Inference succeeds → S4; GPU failure → retry on CPU; other failure → controlled error. |
| **S4 — Inference completed** | Actual model labels, scores and boxes exist. | Exact `trash` detections → S5a; none → S5b. Other labels remain context in either branch. |
| **S5a — Waste detected** | One or more threshold-passing trash boxes. | Annotation, counts, locations and report → S6. |
| **S5b — No waste detected** | No threshold-passing trash box. | No-detection caution, context and report → S6. |
| **S6 — Results analysed** | Images, tables and charts are available for review. | Export action → S7. Settings/new image can return to S3 or S1. |
| **S7 — Report generated** | PNG/CSV/JSON/Markdown is generated from the same scan. | New upload → S1; threshold/device change → S3 for a new scan. |

### Decision and search strategy

The appropriate strategy is a **deterministic finite workflow with local decisions**, not pathfinding:

1. Reject invalid input early to avoid unnecessary inference.
2. Select CUDA when available, otherwise CPU; retry CPU after a GPU inference failure.
3. Apply the selected confidence threshold during model inference.
4. Partition results into exact `trash` and non-trash context.
5. Generate all downstream values from that partition.

**Why A* is not appropriate:** there is no geographic grid, route, path cost or sequence of locations to optimise. Forcing A* into object detection would misrepresent the problem. YOLO performs learned visual inference; the agent then follows explicit state transitions.

The architecture artifact `ARCHITECTURE.html` includes the state-space diagram.

## 5. Identify suitable data types, modalities, sources, and datasets

| Data | Type / modality | Role in AQUALENS |
|---|---|---|
| Uploaded photographs | Unstructured RGB raster images; JPEG/PNG/WEBP | Direct inference input |
| Bounding boxes | Numeric `x1,y1,x2,y2` pixel coordinates | Localisation, annotation, exports and image-region descriptions |
| Class IDs and labels | Categorical detector output | Waste/context partition and category counts |
| Confidence | Continuous model score in `[0,1]` | Thresholding, display and confidence chart |
| Image metadata | Width, height, format, byte size, brightness/detail heuristics | Validation, preprocessing and quality warnings |
| Test results | Structured JSON/CSV and rendered PNG | Functional evidence, not ground truth |

### Candidate datasets for research and future evaluation

- **TrashCan:** underwater images with instance annotations; useful for marine debris and non-trash context. Source: https://conservancy.umn.edu/handle/11299/214865
- **SeaClear:** shallow-water marine debris detection/segmentation data; useful for domain-specific evaluation. Project: https://seaclear-project.eu/
- **FathomNet:** marine imagery and expert-labelled concepts; source of the selected model ecosystem. Sources: https://fathomnet.org/ and https://huggingface.co/FathomNet/trash-detector
- **TACO:** waste-in-the-wild images with segmentation annotations; useful for broader litter categories and imbalance study, but not exclusively marine. Sources: https://tacodataset.org/ and https://github.com/pedropro/TACO

The selected model card lists multiple training-data sources, including MBARI/FathomNet, TrashCan, DeepPlastic, TACO and others. The application does not pretend that these datasets form a new labelled evaluation set. See `DATASETS_AND_EDA.md` for the executed small-scale EDA and source-specific licence/format details.

## 6A. Perform EDA, visualization, and feature engineering

### Feasible EDA strategy

The initial build avoids downloading multi-gigabyte datasets. The EDA therefore separates three questions:

1. **Dataset documentation:** source, modality, annotation structure, classes, licence and limitations.
2. **Small reproducible metadata analysis:** where an official annotation file is accessible, compute class frequencies, image-resolution summaries and imbalance from that file.
3. **Prototype input inspection:** examine actual functional-test images, formats, dimensions, brightness/detail and model outputs without treating them as accuracy-labelled data.

### Relevant visualisations

- Annotation-category frequency bar chart.
- Image width/height or resolution distribution.
- Representative images with source annotations where available.
- Application-only category, confidence and image-region charts derived from a real scan.

### Feature engineering

For a pretrained detector, extensive hand-crafted feature engineering is unnecessary and potentially harmful. The implemented preparation is:

- decode and verify a real supported image;
- apply EXIF orientation and convert to RGB;
- bound file size/pixel count and downsize very large images while preserving aspect ratio;
- let Ultralytics perform model-specific letterboxing, scaling and tensor conversion at 640 px;
- compute transparent brightness and Laplacian-detail warnings, kept separate from model features;
- transform model outputs into pixel boxes, confidence percentages and 3×3 image-region labels.

Learned convolutional features are extracted by the neural network. No manual colour/shape rule is presented as a trained waste classifier.

## 6B. Select appropriate supervised/unsupervised ML or Generative AI techniques

**Selected technique: supervised deep-learning object detection using a pretrained FathomNet Ultralytics YOLOv8x checkpoint.**

Why it fits:

- The output required is object location plus class and confidence, not a single image-level label.
- A marine-specific pretrained model is more feasible than training from scratch within the project’s time and data constraints.
- The checkpoint provides a broad `trash` class and 12 other context classes.
- It can run locally through PyTorch and Ultralytics on GPU or CPU.

Unsupervised learning is not selected because the prototype has labelled detector outputs and no clustering objective. Generative AI is not required for the core workflow. Deterministic report generation is preferred for the prototype because it cannot introduce unsupported detections or environmental claims.

The broad class is preserved. No plastic-bottle, plastic-bag or material subclass is claimed without a separately verified component.

## 7. Identify AI risks and Responsible AI practices

Key risks are false positives, false negatives, threshold misuse, blur/darkness, dataset bias, environmental domain shift, class-semantic overreach, privacy, malicious files, automation bias and licensing/attribution mistakes.

Implemented practices include:

- explicit waste/context partition;
- actual model coordinates and confidence only;
- no fabricated severity, accuracy or water-quality scores;
- no-detection caution and human-verification instructions;
- local in-memory processing, format/size/pixel limits and controlled errors;
- broad `trash` semantics and no invisible-contamination claims;
- real functional and visual evidence, including confirmed fish false positives and missed items in dense/blurred/dark scenes;
- model, software, dataset and photograph attribution.

Full risk/control register: `RESPONSIBLE_AI.md`.

## 8. Prepare system architecture and Business Model Canvas

### System architecture

`Uploaded image → validation → RGB/resize/quality checks → FathomNet inference → confidence/class partition → annotation/counts/locations → report/charts/exports → human review`

Supporting components are Streamlit session state, cached model loading, GPU/CPU runtime selection and a CPU Docker deployment path. See `ARCHITECTURE.html`, `evidence/05_architecture.png` and `evidence/06_state_space.png`.

### Business Model Canvas — educational prototype, not evidence of a commercial business

| Block | Proposed concept |
|---|---|
| **1. Customer Segments** | Environmental clubs, college research teams, cleanup coordinators, marine educators and small research groups. Future operational users would require local validation. |
| **2. Value Propositions** | Faster first-pass photo review; inspectable boxes and counts; offline/local inference; simple exports; transparent limitations; no mandatory external AI key. |
| **3. Channels** | College demonstration, GitHub/source package, Hugging Face Space demonstration, environmental-club workshops and research-group pilots. |
| **4. Customer Relationships** | Self-service demonstration, guided onboarding, human-review workflow, documented limitations, feedback/correction collection and community support. |
| **5. Revenue Streams** | No revenue assumed for the academic prototype. A future validated service could consider institutional pilots, training/integration support or hosted monitoring subscriptions; pricing is not researched or claimed. |
| **6. Key Resources** | Pretrained model, annotated evaluation data, Python/Streamlit code, GPU/CPU runtime, documentation, domain reviewers and responsible-deployment practices. |
| **7. Key Activities** | Image processing, inference, annotation, reporting, testing, local evaluation, model/data attribution, user feedback and maintenance. |
| **8. Key Partnerships** | Faculty mentors, environmental clubs, marine researchers, dataset/model providers, cleanup organisations and cloud/open-source communities. No partnership is claimed as already formed. |
| **9. Cost Structure** | Development/review time, annotation effort, compute, hosting, testing, maintenance and potential commercial licensing/support. No fabricated financial estimate is included. |

The BMC is a design exercise. It does not imply that model/dataset licences permit every commercial model; Ultralytics AGPL/commercial terms and image/data licences need review.

## 9. Prepare an integrated AI solution plan

| Work package | Integrated output | Verification / evidence |
|---|---|---|
| Problem and agent design | Problem, objectives, PEAS, state space and Responsible AI scope | This document; faculty approval still required |
| Data and model | Official FathomNet checkpoint and class inspection | SHA-256 verified; 13 checkpoint names inspected |
| Detection engine | Cached model, real inference, exact trash partition, device fallback | `detector.py`; detector tests and real CUDA/CPU runs |
| Image workflow | Validation, resizing, quality warnings and annotation | Unit/regression tests and annotated outputs |
| Application | Navigation, upload/samples, results, analytics, reports and settings | Streamlit AppTest plus real browser flow |
| Exports | PNG, CSV, JSON and Markdown from the same scan | Downloaded and parsed during browser verification |
| Testing | 27 application tests, five EDA tests and ten functional cases | `docs/TEST_REPORT.md`; `evidence/`; `assets/eda/taco/verification.json` |
| Documentation and presentation | EDA, Responsible AI, architecture, demo guide, pitch and viva | `docs/` and authentic screenshots |
| Deployment | Local launcher and CPU Docker preparation | Local health/browser verified; public Space not deployed because authentication is absent |

### Part-B implementation mapping

1. **Develop the proposed AI solution using appropriate tools:** implemented with Python, PyTorch, Ultralytics and Streamlit.
2. **Implement the selected ML/Generative AI components:** real supervised object detection integrated; no unnecessary generative component.
3. **Develop a working prototype using LCNC/Vibe Coding/AI-assisted tools:** working AI-assisted Streamlit prototype in the project directory.
4. **Integrate data, AI models and required components:** upload → inference → filtering → annotation → reports/charts/exports is integrated.
5. **Incorporate identified Responsible AI practices:** controls and limitations are visible in the app and documents.
6. **Test using suitable test cases:** 27 automated tests and ten real functional cases are recorded; these are not accuracy metrics.
7. **Demonstrate the working prototype:** local browser scan, charts and four downloads were executed; use `DEMONSTRATION_GUIDE.md` for the panel demonstration.
8. **Present the project pitch before the evaluation panel:** pitch materials are prepared in `PROJECT_PITCH.md`; actual presentation remains for the team to perform.
