# AQUALENS Final Audit Report

## Baseline independently verified

- Existing project inspected at `C:\Users\Armaan\AQUALENS`; it was not rebuilt.
- Pre-change backup: `C:\Users\Armaan\AQUALENS-backups\AQUALENS-pre-final-20261216-005256.zip` (checkpoint included, ZIP integrity passed).
- Application suite rerun: **27 passed**.
- EDA suite rerun: **5 passed**.
- Local Streamlit server restarted; `http://127.0.0.1:8501/_stcore/health` returned **ok**.
- GPU detected: NVIDIA GeForce RTX 4050 Laptop GPU, 6141 MiB, driver 581.86.
- GitHub CLI 2.106.1 authenticated as `Armaan019` with `repo` scope.

## Successfully completed components

- Real FathomNet YOLOv8x inference at 640 px with model caching and verified checkpoint hash.
- Exact `trash`-only waste counting and separate non-waste context.
- Image upload/validation, EXIF handling, resize, blur/dark warnings and annotation.
- GPU selection, explicit CPU inference and GPU-error CPU retry.
- Streamlit navigation, detection tables, Plotly analytics and four export formats.
- Authentic functional evidence, visual review and source attributions.
- Part-A/Part-B planning, PEAS, state space, EDA, Responsible AI, architecture/BMC, contribution plan, pitch and viva documents.
- Docker/Hugging Face preparation remains available as fallback.

## Incomplete components and deployment blockers

| Area | Finding | Required action |
|---|---|---|
| Streamlit Cloud dependencies | Root `requirements.txt` contains CUDA-specific `+cu128` wheels and is unsuitable for CPU hosting. | Move local pins to `requirements-local.txt`; make root `requirements.txt` CPU-only with explicit CPU PyTorch index. |
| Model startup | App displays an error if weights are missing; hosted startup does not retrieve them automatically. | Call the existing checksum-verifying downloader through a cached startup function. |
| CPU verification | Prior CPU inference was verified in the CUDA development environment, not a clean CPU-only dependency environment. | Create an isolated cloud venv, install CPU wheels, confirm no NVIDIA packages and run inference. |
| Detection transparency | Confidence is displayed, but low-confidence predictions are not separately flagged. | Add a fixed, documented low-confidence marker independent of the user threshold. |
| NMS review | Ultralytics NMS is used implicitly and not documented/tested in project configuration. | Set the reviewed IoU explicitly and inspect residual same-class overlaps without double-counting assumptions. |
| Image quality | Dark/blur warnings exist; overexposure/small-image warnings and optional low-light experimentation are absent. | Add conservative quality warnings; evaluate any enhancement separately rather than silently changing inference. |
| Labelled evaluation | Existing tests are functional, not accuracy measurements. | Use the available four TACO images plus COCO boxes for a small fixed-threshold evaluation with explicit limitations. |
| Public repository | Project is not yet a clean Git repository and contains caches, raw research downloads and large evidence artifacts. | Update ignore rules, inspect staged diff/secrets and create a private repository. |
| Public deployment | No Streamlit Community Cloud app exists or has been verified. | Deploy the CPU repository and test the public URL without authentication. |
| Final documentation | Final cloud/local comparison, cloud test report, deployment guide and final completion report are pending. | Complete only from actual execution results. |

## Existing bugs or risks

1. **Cloud installation would be oversized/incompatible** because the root dependency file targets CUDA. This is a deployment configuration bug, not a local runtime failure.
2. **Missing-model startup would make a fresh cloud clone unusable** until weights were manually supplied.
3. **Counts can be mistaken for ground-truth abundance** in dense, blurred or dark images. Existing visual review confirms missed debris; reports must continue to call them detector outputs only.
4. **Fish false positives are real.** Class separation prevents non-trash labels from inflating totals, but cannot prevent the model from assigning `trash` to a fish. Human verification remains necessary.
5. **Public packaging needs tighter exclusions** for raw EDA inputs, downloaded sample datasets, caches, server files and large generated outputs.

## Dependency assessment

The local pinned environment imports and passes its tests. No dependency reinstall is needed for the working GPU application. A separate cloud environment is required to prove CPU-only installation and avoid disturbing the local CUDA build. The Dockerfile already installs CPU PyTorch separately; the same principle will be applied to Streamlit Community Cloud.

## Privacy and security assessment

- Uploaded images are decoded in memory and are not sent to an external multimodal API.
- File size, pixel count, extension and decoded format are restricted; invalid/oversized inputs have tests.
- Ultralytics' optional HEIF auto-install path is bypassed during validation.
- No application secret is required for inference. GitHub authentication is held by the system keyring and must not be copied into source.
- Raw source caches, local environment folders, `.env`, secrets and model weights must remain out of Git.
- Uploaded images are not intentionally written by application code; bundled sample images and evidence are project assets, not temporary user uploads.

## Model limitations to preserve in documentation

- The model returns a broad `trash` class, not verified material subclasses.
- Fish can be false positives; dense scenes can be undercounted; blur/darkness can reduce detections.
- Zero detections does not prove clean water.
- Ordinary photographs do not establish microplastic, chemical, toxic or invisible contamination.
- Confidence is not accuracy, severity or ground-truth probability.

## Academic documentation assessment

The supplied Part-A and Part-B deliverables are present, including authentic screenshots and visual limitations. No missing core rubric section was found. New labelled-evaluation and cloud evidence will be added without rewriting approved terminology or inventing student/faculty claims.

## Audit conclusion

The local project is functional and worth preserving. The final phase should focus on CPU packaging, automatic verified model retrieval, transparent detection diagnostics, a small genuine labelled evaluation, clean private GitHub publication, and verified Streamlit Community Cloud execution—not rebuilding the application.

## Independent re-audit — 2026-12-16 02:38 IST onward

A second audit confirmed that several earlier action items had already been implemented and should not be duplicated:

- Application suite now reports **35 passed**, up from the earlier 27; all five EDA tests still pass.
- Automatic startup model retrieval, explicit NMS IoU 0.70, low-confidence markers, quality warnings, optional CLAHE and CPU thread limits are present.
- Root cloud requirements pin `torch==2.11.0+cpu` and `torchvision==0.26.0+cpu`; `requirements-local.txt` separately preserves CUDA 12.8.
- A clean `.venv-cloud` reports `torch 2.11.0+cpu` and `torch.cuda.is_available() == False`.
- Fresh download to an empty directory verified the expected checkpoint hash. Only Ultralytics' `nvidia-ml-py` helper is present; no CUDA runtime packages were found.
- Latest uncontended repeat CPU runs averaged **7082.43 ms**, with consistent detections and **878.12 MiB** RSS after inference on this machine.
- Ten real functional cases passed again with the original counts; GPU and explicit CPU execution both completed.
- Four labelled TACO samples reproduced TP=4, FP=1, FN=5, micro precision 0.8000 and micro recall 0.4444. These samples are tiny, non-representative and may overlap model training data because FathomNet lists TACO as a training source. They are not independent generalisation or mAP measurements.
- Post-NMS maximum same-class pairwise IoU on the beach output was **0.01476**, so no high-overlap duplicate pair was found at the 0.70 review threshold.
- GitHub CLI is authenticated as `Armaan019`; private repository `Armaan019/aqualens-ai-marine-waste-detector` was created and its visibility verified.

### Backup and remaining work

A new rollback backup was created before modifications: `C:\Users\Armaan\AQUALENS-backup-20261216-0238.zip` (144 files including checkpoint, 180,486,113 bytes, integrity passed).

Remaining work is limited to clean staging/secrets review, initial commit/push, Streamlit Community Cloud deployment, unauthenticated hosted inference/export verification, final local/cloud comparison, backup demonstration package and final completion report. No model replacement or application rebuild is justified by the current audit.

## Deployment re-audit — 2026-12-16 20:37–21:08 IST

- Current source suite independently rerun: **35 application tests passed** and **5 EDA tests passed**.
- Rollback backup: `C:\Users\Armaan\AQUALENS-backups\AQUALENS-pre-deploy-20261216-210853.zip`; 266 files, checkpoint and Git index included, ZIP integrity passed.
- Current private remote `Armaan019/aqualens-ai-marine-waste-detector` was re-fetched: visibility **PRIVATE**, no branches/commits before the initial push.
- Ignored generated annotation/evaluation images were removed from the Git index only; local evidence remains intact.
- Staged secret scan found no token/private-key patterns. No application secret is required.
- CPU-only fresh model download and checksum verification passed again; latest mean inference **7082.43 ms**, repeat signatures consistent, NMS residual maximum same-class pairwise IoU **0.01476**, RSS **878.12 MiB**.
- Four-image labelled evaluation reproduced TP=4, FP=1, FN=5, micro precision **0.8000**, micro recall **0.4444**. This remains a tiny, non-representative sample with potential training overlap, not mAP or independent generalisation.
- Local GPU application restarted successfully; health endpoint returned **ok**.
- Official Community Cloud documentation was rechecked: repository/branch/entrypoint are configurable, Python defaults to 3.12 but Advanced Settings supports another released version, custom subdomain is optional, and build logs require repository write access.
- Remaining blockers are the initial commit/push and actual Community Cloud account integration/build; no model or dependency replacement is indicated.
