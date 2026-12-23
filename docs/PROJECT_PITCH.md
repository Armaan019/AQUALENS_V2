# AQUALENS — Four-Member Project Pitch

**Suggested duration:** 8–10 minutes plus demonstration/viva  
**Names:** replace the placeholders with the actual team members.  
**Status:** script prepared; the team has not been recorded as having presented it.

## Opening — [Member 1 name] — Problem and users (60–75 seconds)

“Every photograph of a polluted coastline or underwater habitat contains evidence, but reviewing large numbers of photographs manually is repetitive. AQUALENS is our response to that focused problem. It is an AI marine-waste detection and monitoring aid for students, researchers, educators and cleanup groups.

Our goal is not to declare an ocean polluted from one image. Our goal is narrower and more useful: locate visible objects that a pretrained marine detector calls `trash`, show the evidence, keep marine-life classes separate, and export the result for human review.

The project is aligned with SDG 14, Life Below Water. Faculty approval of the problem statement is a required step in the mini-project process, and our team will confirm that approval in the academic workflow.”

## Agent and data — [Member 1 name] (45–60 seconds)

“As an intelligent agent, AQUALENS has a clear PEAS model. Its sensor is an uploaded photograph and its settings. Its environment is variable marine, coastal and underwater imagery. Its actuators are annotations, counts, charts and reports. Performance must ultimately be measured against suitable labelled ground truth, not guessed from confidence.

We investigated TrashCan, SeaClear, FathomNet and TACO. They differ in environment, annotation structure, classes and licences. Our small EDA and dataset notes explain these differences and why domain shift and class imbalance matter.”

## AI solution — [Member 2 name] — Model and inference (75–90 seconds)

“We use the official FathomNet Marine Trash Detector, described by its model card as an Ultralytics YOLOv8x object detector. The checkpoint’s SHA-256 and 13 class names were verified.

Object detection is the correct technique because we need locations as well as labels. The model returns real bounding boxes and confidence scores. AQUALENS then applies a simple but important rule: only the exact `trash` class enters waste totals. Fish, crabs, plants, shells, birds and every other class remain non-waste context.

The app uses CUDA when available and can fall back to CPU. It does not need a generative-AI key. The broad trash label is preserved honestly; we do not claim bottle, bag or material classification.”

## Live demonstration — [Member 3 name] — Application (2–3 minutes)

“Here is the working Streamlit prototype. I will upload our attributable beach-debris test photograph. The preflight step checks format, size and image-quality heuristics.

Now I run the real detector. At the recorded 25% threshold, this exact test returned 11 trash-class detections on our RTX 4050. Here are the original and annotated images, actual scores, individual rows and locations.

The analytics page has three charts derived from the same result: category count, confidence distribution and image-region distribution. There is one broad waste category, so we do not invent subclasses.

Finally, I open Reports and Exports. The annotated PNG, CSV, JSON and Markdown summary were all downloaded and validated during testing.”

### Demonstrate limitation (30–45 seconds)

“On the clean-ocean input, the recorded run returned no detections; that is not proof of clean water. On the reef-fish input, the model returned both animal/context and trash-class boxes. Visual review confirmed fish boxed as trash, so we retain this case to discuss actual false positives and human verification rather than hiding an inconvenient result.”

## Engineering and testing — [Member 3 or Member 4 name] (45–60 seconds)

“The code is modular: `detector.py` handles model inference and devices; `image_processing.py` handles validation, resizing and annotation; `reporting.py` handles observations and exports; `app.py` integrates the interface.

We have 27 passing application tests, five passing EDA tests and ten real functional cases. Testing includes visible waste, multiple objects, no visible trash, marine animals, blur, low light, invalid and oversized files, repeated inference and CUDA/CPU execution. These are functional tests, not precision, recall or mAP, because we have not evaluated a labelled ground-truth test set.”

## Responsible AI and business design — [Member 4 name] (60–75 seconds)

“Our Responsible AI controls address false positives and negatives, threshold limitations, blur and darkness, dataset bias, privacy, malicious files and over-claiming. Images are processed locally in memory. Validation blocks oversized or unsupported files, and we fixed an integration issue that could otherwise trigger optional package installation during bad-file handling.

The Business Model Canvas identifies environmental clubs, educators and small research teams as possible users. The value is faster inspectable first-pass review, local inference and simple exports. This is an academic design, not a claim of revenue or partnerships. Any commercial future would require local validation and a separate review of Ultralytics, model, dataset and photograph licences.”

## Close — [Member 4 name] (30–45 seconds)

“AQUALENS demonstrates a complete, working AI pipeline: real perception, goal-directed filtering, visual explanations, exports, testing and responsible limits. The local application is running and evidenced. CPU Docker deployment is prepared, but we do not claim a public Space because authentication and public-URL verification are still pending.

Our next step is representative labelled evaluation and reviewer corrections. AQUALENS is a monitoring aid—not a water-quality certificate—and every important result remains open to human verification.”

## Panel pitch support

### One-sentence pitch

**AQUALENS turns marine photographs into inspectable visible-waste evidence using real object detection, while keeping marine-life context, uncertainty and human review at the centre.**

### Three strongest demonstration points

1. Real model boxes and confidence values on a real beach photograph.
2. One integrated flow from upload to charts and four validated exports.
3. Honest limitations demonstrated with no-detection and marine-animal cases.

### Claims to avoid

- “The app measures ocean pollution.”
- “It detects plastic bottles and bags as separate verified classes.”
- “Zero detections means clean water.”
- “The model is X% accurate” without a labelled evaluation.
- “All coral/animal boxes are correct.”
- “The project is publicly deployed” without a verified URL.
- “Faculty approved the problem” without actual approval.
- “Each member completed X” without a truthful contribution record.

## Business Model Canvas quick reference

| Block | Pitch point |
|---|---|
| Customers | Environmental clubs, educators, cleanup groups and small research teams |
| Value | Faster first-pass review, inspectable evidence, local inference and exports |
| Channels | College demo, source repository, workshops and optional HF Space |
| Relationships | Self-service plus guided review and feedback |
| Revenue | None claimed; future institutional support/hosting only after validation |
| Resources | Model, data, code, compute, reviewers and documentation |
| Activities | Detection, annotation, evaluation, integration and maintenance |
| Partners | Potential faculty/research/community collaborators; none claimed as secured |
| Costs | Annotation, development, compute, hosting, testing, support and licensing review |
