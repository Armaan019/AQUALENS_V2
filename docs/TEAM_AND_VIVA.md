# Four-Member Contribution Plan and Viva Preparation

**Important:** Names and completed individual contributions were not supplied. The tables below are a **work assignment and preparation plan**, not claims about what a named student has already done. Replace placeholders and record only contributions each member actually performs and can explain.

## Team coordination

- **Group Coordinator:** [Name to be assigned by the team]
- **Members:** [Member 1 name], [Member 2 name], [Member 3 name], [Member 4 name]
- Every member should understand the full pipeline, model limitations, demonstration and evidence, not only their primary work package.
- Faculty approval of the problem statement is a prerequisite in the supplied guideline and is not claimed here.

## Contribution plan

| Member | Primary planned responsibility | Concrete tasks and reviewable outputs | Shared responsibilities |
|---|---|---|---|
| **[Member 1 name] — Problem, datasets and EDA** | Research and data understanding | Confirm the problem with faculty; identify users and SDG alignment; review TrashCan, SeaClear, FathomNet and TACO; verify licences/formats; run and explain the small EDA; document imbalance and domain variation. | Problem selection, design review, testing, documentation and pitch |
| **[Member 2 name] — Computer vision and model** | Model and inference | Verify checkpoint hash/classes; explain YOLO object detection; implement/test confidence filtering, real boxes, trash-only partition and device fallback; inspect candidate false positives. | Same shared responsibilities |
| **[Member 3 name] — Application and integration** | Streamlit and system integration | Integrate upload/validation/inference; implement navigation, annotation comparison, Plotly charts, session state and downloads; test every visible control. | Same shared responsibilities |
| **[Member 4 name] — Testing, Responsible AI and presentation** | Verification and communication | Execute functional/unit/browser tests; preserve authentic evidence; maintain risk register and attributions; check architecture/BMC; coordinate rehearsal and viva evidence. | Same shared responsibilities |

### Contribution record to complete after actual work

| Name | Files/tests personally worked on | Evidence (commit, test, document or demonstration) | Member initials/date |
|---|---|---|---|
| [Member 1 name] | [Fill truthfully] | [Fill truthfully] | [ ] |
| [Member 2 name] | [Fill truthfully] | [Fill truthfully] | [ ] |
| [Member 3 name] | [Fill truthfully] | [Fill truthfully] | [ ] |
| [Member 4 name] | [Fill truthfully] | [Fill truthfully] | [ ] |

## Individual explanation points

### Member 1

- Explain why manual photo review is the target bottleneck, not all marine pollution.
- Compare image modalities and annotation formats across the candidate datasets.
- Explain class imbalance, environmental variation and why a small EDA is not a full dataset audit.
- Distinguish source descriptions, model outputs and labelled ground truth.
- Explain why faculty approval and licence attribution matter.

### Member 2

- Explain object detection versus image classification and segmentation.
- Show where the checkpoint names are inspected and why only exact `trash` enters waste totals.
- Explain bounding-box coordinates, confidence threshold, CUDA selection and CPU fallback.
- Explain why the model is pretrained and why no training accuracy is claimed.
- Discuss false positives on unfamiliar scenes and the need for locally labelled evaluation.

### Member 3

- Trace one uploaded image through `app.py`, `image_processing.py`, `detector.py` and `reporting.py`.
- Explain model caching versus storing only the current scan in session state.
- Show how original/annotated images, tables, charts and downloads come from the same scan.
- Explain navigation regression testing and drag-and-drop browser verification.
- Show that the application works without an external generative-AI key.

### Member 4

- Explain the difference between functional testing and precision/recall/mAP evaluation.
- Describe invalid, oversized, blurred, dark, repeated and CPU/GPU test cases.
- Explain privacy controls, file limits, decode validation and Ultralytics HEIF auto-install bypass.
- Present the risk register and why the marine-animal case must not be hidden.
- Explain the architecture, BMC and deployment status honestly.

## Viva questions and answers

### 1. What is AQUALENS?

It is a prototype visual-perception agent that runs pretrained object detection on marine or coastal photographs, displays real boxes and confidence scores, counts only the broad `trash` class as waste, and produces charts, observations and exports for human review.

### 2. What real-world problem does it address?

It assists the time-consuming first-pass review of photographs for visible marine-debris candidates. It does not measure all pollution or replace scientific field monitoring.

### 3. Why is this an intelligent agent?

It has a goal, perceives uploaded images, processes them through a learned detector and deterministic decisions, and acts by producing annotations, counts, charts and reports. PEAS makes those elements explicit.

### 4. What type of agent is it?

A learning-based visual perception agent with goal-directed processing. The neural detector is learned; the workflow and safety rules are deterministic.

### 5. What does PEAS stand for here?

Performance measure, Environment, Actuators and Sensors. Examples respectively are labelled-detection performance and reliability; variable marine photographs and runtime environments; annotations/charts/exports; and image bytes plus user settings.

### 6. Why is A* not used?

A* solves path-search problems with states, actions and path costs. AQUALENS performs image inference and deterministic state transitions, not route planning. Using A* would be artificial and misleading.

### 7. Explain the state space.

The states are waiting, uploaded, validated, preprocessed, inference completed, waste/no-waste branch, results analysed and report generated. Invalid input and inference failures have controlled error transitions.

### 8. Which model is used and from where?

The FathomNet Marine Trash Detector checkpoint `trash_mbari_09072023_640imgsz_50epochs_yolov8.pt` from `https://huggingface.co/FathomNet/trash-detector`. The model card describes Ultralytics YOLOv8x and declares CC BY 4.0.

### 9. How was the checkpoint verified?

Its downloaded size is 136,708,926 bytes and its SHA-256 is `deebcced65ec08042d982522dd5326b0137b0b7935bf41ed51a10e714d54226e`. The checkpoint was loaded and its 13 class names inspected.

### 10. Why object detection instead of image classification?

Classification would give only an image-level label. Object detection supplies the locations, labels and confidence scores needed for boxes and object counts.

### 11. Is AQUALENS trained from scratch?

No. It uses a pretrained model to make the prototype feasible and avoid unsupported training claims. A future local-labelled evaluation or fine-tuning exercise would be a separate experiment.

### 12. What is a confidence threshold?

It is the minimum model score retained by the detector. Lowering it can add both correct and spurious boxes; raising it can remove weak detections. It does not guarantee correctness.

### 13. Does 90% confidence mean 90% pollution severity or 90% accuracy?

No. It is the model’s confidence for that detection. It is not a pollution score, calibrated field accuracy or measure of an entire water body.

### 14. Can it detect plastic bottles and bags as separate classes?

Not with the selected checkpoint. Its supported waste label is the broad `trash` class, so AQUALENS does not claim material-specific subclasses.

### 15. How are marine animals handled?

Only exact `trash` labels enter waste totals. Fish, crab, eel, bird, shark, jellyfish, ray and every other non-trash label are kept as context with `counted_as_waste=false`. A model can still make a false-positive trash box, so human review remains necessary.

### 16. What happens when no waste is detected?

The UI states that no trash-class detection crossed the threshold and warns that this does not prove the environment is free of waste. Missed, small, dark, blurry or unfamiliar objects remain possible.

### 17. What is GPU fallback?

Auto mode selects CUDA when available. If GPU inference raises an error, the same inference is retried on CPU and the fallback reason is displayed. Explicit CPU execution was also tested.

### 18. Why use Streamlit and Plotly?

Streamlit provides a practical Python interface for the prototype; Plotly renders interactive category, confidence and image-region charts. All chart values come from the current scan.

### 19. How does model caching help?

The heavyweight checkpoint is loaded once per model path in the process instead of being reloaded for every scan. Uploaded images are not used as the cache key for the model.

### 20. What exports are available?

Annotated PNG, detection CSV, scan JSON and Markdown summary. Browser testing downloaded all four; CSV/JSON counts and PNG dimensions were then validated.

### 21. How was the prototype tested?

The suite includes unit, integration, regression and Streamlit AppTest checks, plus ten real functional cases with real images and saved annotated evidence. The current suites have 27 passing application tests and five passing EDA tests; see `docs/TEST_REPORT.md` for functional results.

### 22. Why are precision, recall and mAP not reported?

Those metrics require suitable labelled ground truth and a defined evaluation procedure. The included functional images and source descriptions are not such an evaluation set, so reporting accuracy would be unsupported.

### 23. What did the real beach tests return?

At 25% confidence, the recorded first beach image returned 11 trash-class detections and the second returned 2. The clean-ocean test returned 0. These are outputs on specific images, not general accuracy.

### 24. What is notable about the marine-animal test?

At 25% confidence it returned both trash-class and non-trash context detections. Visual review confirmed that several trash boxes surround fish. The case demonstrates actual false positives/domain shift and must not be hidden or counted as confirmed waste.

### 25. What privacy controls exist?

Images are processed in memory on the local runtime and are not sent to an external multimodal/chat API. The app has size, pixel and decoded-format checks. Users should still avoid sensitive images on a public deployment.

### 26. What security issue appeared during testing?

Ultralytics monkey-patches Pillow and can try to auto-install HEIF support for unrecognised files. AQUALENS now bypasses that optional plugin path during untrusted-input validation, and a regression test confirms controlled corrupted-file handling.

### 27. What are the main dataset risks?

Class imbalance, limited representation of cameras/geographies/waste types, marine-domain shifts and differing licences. These affect generalisation and require local evaluation before operational use.

### 28. What cannot ordinary photographs establish?

Microplastics, dissolved chemicals, toxicity, invisible contaminants and the condition of an entire water body cannot be established by this application from ordinary photographs.

### 29. Is the project publicly deployed?

The Docker Space files are prepared and cloud dependencies resolve, but no Hugging Face token is configured. No public Space was created or verified, so no public URL is claimed.

### 30. What are the next improvements?

Collect representative locally labelled images, define annotation rules, measure detection metrics, review animal/coral errors, calibrate threshold choices, add reviewer corrections, and perform an authenticated CPU cloud build/test.
