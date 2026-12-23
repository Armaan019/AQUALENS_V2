# Responsible AI — AQUALENS

## Deployment status and intended role

AQUALENS is a **prototype monitoring aid** for visible-object screening in photographs. It is not a water-quality certification system, autonomous cleanup controller, material classifier, or substitute for field surveys and human judgement. Faculty problem-statement approval is a prerequisite in the supplied guideline and is **not claimed as obtained** by this document.

## Risks and controls

| Risk | Practical consequence | Implemented control | Remaining limitation / required practice |
|---|---|---|---|
| False positives | Coral, rocks, equipment or animals may be boxed as trash. | Real boxes and confidence scores remain inspectable; non-trash classes are separated; no severity score is generated. | A person must review every relevant box. Case 04 visually confirmed fish boxed as trash; it is retained as false-positive evidence, not hidden as a success. |
| False negatives | Small, occluded or unfamiliar debris may be missed. | No-detection wording explicitly rejects a clean-environment conclusion. Threshold can be adjusted for the next scan. | Use close, sharp, repeated images and field verification. |
| Confidence-threshold misunderstanding | Lower thresholds may add false positives; higher thresholds may remove real objects. | Sidebar threshold is functional and each result stores its own threshold. | Model confidence is not accuracy, probability of pollution or severity. |
| Image quality | Blur, darkness, turbidity and colour shifts may degrade detection. | Brightness and Laplacian-detail heuristics produce warnings; blurry/dark derived tests are included. | These heuristics are not learned quality or accuracy estimates. |
| Dataset bias and domain shift | New cameras, geographies, waste types and species may be poorly represented. | Model source, training-data list and intended-use limitations are documented. | Evaluate on locally labelled data before operational use; do not generalise from the functional tests. |
| Class semantics | Users may assume “trash” means bottle, bag or another material. | UI and exports preserve only the broad `trash` label. No unverified subcategory component is used. | Material-specific claims require a separately verified model and evaluation. |
| Non-waste marine life | Fish or other classes could inflate waste counts. | Only exact `trash` labels enter waste totals. Other model labels have `counted_as_waste=false`. | A false-positive trash box on an animal still requires human rejection; class separation alone does not guarantee correctness. |
| Privacy | Photographs can contain people, locations or sensitive metadata. | Files are processed locally in memory; no chat/multimodal API is called. EXIF orientation is applied and exports are generated on demand. | Public cloud users must avoid sensitive images. Streamlit session memory is not a long-term retention system; no promise of secure multi-tenant storage is made. |
| Malicious or accidental files | Corrupt files, decompression bombs and oversized inputs can exhaust resources. | 12 MB limit, 50-megapixel Pillow limit, extension + decoded-format allowlist, image resize, controlled decode errors. Ultralytics’ HEIF auto-install path is bypassed during validation. | Docker/container resource limits and request authentication are still deployment responsibilities. |
| Automation bias | Users may over-trust polished charts or natural language. | Charts use only the current scan. Reports are deterministic from detections and include scope cautions. | Demonstrate both successful detections and limitations, including the marine-animal case. |
| Environmental overreach | A single image could be misused to describe an entire water body. | No whole-water-body, chemical, microplastic, toxic or invisible-contamination claims. | Monitoring needs documented locations, repeated sampling and appropriate scientific methods. |
| Licensing and attribution | Model, software and photographs have distinct terms. | FathomNet model card CC BY 4.0, installed Ultralytics AGPL-3.0, and sample-image sources are documented. | Review all terms before redistribution/commercial use and retain required attribution/share-alike notices. |

## Human verification workflow

1. Compare original and annotated images.
2. Reject boxes that are not waste; investigate missed visible objects.
3. Treat confidence as a ranking signal from the model, not calibrated field accuracy.
4. Record reviewer corrections separately if creating a labelled local evaluation set.
5. Compute precision, recall and mAP only with suitable labelled ground truth; the included functional suite does not provide those metrics.
6. Use confirmed observations to support—not replace—safe cleanup and monitoring decisions.

## Evaluation and escalation

Before real-world operational use, assemble representative local images, document annotation rules, measure object-detection performance, evaluate animal/coral false positives, test threshold choices, and establish a correction/escalation process. Any public deployment should also include access control appropriate to its users, resource limits, monitoring and an incident-contact process.
